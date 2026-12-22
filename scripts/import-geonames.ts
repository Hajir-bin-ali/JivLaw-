/**
 * Script Streaming GeoNames -> Supabase (Tahap 4)
 * Memproses ID.txt, allCountries.zip, admin1CodesASCII.txt, dan admin2Codes.txt secara lokal
 * dengan deduplikasi ketat berbasis geoname_id, lalu menghasilkan batch CSV & SQL idempotent
 * (ON CONFLICT (geoname_id) DO UPDATE) tanpa memerlukan Service Role Key.
 *
 * Pemakaian:
 *   npx tsx scripts/import-geonames.ts --dir "/path/ke/folder-geonames" --out "./supabase/geonames-batches"
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  buildAdmin1Csv,
  buildAdmin1UpsertSqlBatch,
  buildAdmin2Csv,
  buildAdmin2UpsertSqlBatch,
  buildCountriesCsv,
  buildCountriesUpsertSql,
  chunkArray,
  type GeoAdmin1Row,
  type GeoAdmin2Row,
  type GeoCountryRow,
} from '../src/lib/geonamesImport.ts';

const execFileAsync = promisify(execFile);

const COUNTRY_FEATURE_PRIORITY: Record<string, number> = {
  PCLI: 7,
  PCLF: 6,
  PCLS: 5,
  PCLD: 4,
  PCLIX: 3,
  PCL: 2,
  TERR: 1,
};

function parseArg(name: string, fallback: string): string {
  const idx = process.argv.indexOf(name);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return fallback;
}

function normalizeOptText(value: string | undefined): string | null {
  const trimmed = (value || '').trim();
  return trimmed ? trimmed : null;
}

function parseSafeInt(value: string | undefined, fallback = 0): number {
  if (!value) return fallback;
  const n = Number.parseInt(value.trim(), 10);
  return Number.isFinite(n) ? n : fallback;
}

async function readTsvLinesFromFile(
  filePath: string,
  onLine: (line: string) => void
): Promise<number> {
  const stream = fs.createReadStream(filePath, { encoding: 'utf8', highWaterMark: 1024 * 1024 });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  let count = 0;
  for await (const line of rl) {
    if (line) {
      count++;
      onLine(line);
    }
  }
  return count;
}

async function readTsvLinesFromZipOrTxt(
  filePath: string,
  onLine: (line: string) => void
): Promise<number> {
  if (!filePath.toLowerCase().endsWith('.zip')) {
    return readTsvLinesFromFile(filePath, onLine);
  }

  // Extract single .txt entry to temporary stream via python3 zipfile or unzip if available
  const { spawn } = await import('node:child_process');
  return new Promise<number>((resolve, reject) => {
    const child = spawn('unzip', ['-p', filePath, '*.txt'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });
    const rl = readline.createInterface({ input: child.stdout, crlfDelay: Infinity });
    let count = 0;
    rl.on('line', (line) => {
      if (line) {
        count++;
        onLine(line);
      }
    });
    child.on('error', (err) => reject(err));
    child.on('close', (code) => {
      if (code === 0) {
        resolve(count);
      } else {
        reject(new Error(`unzip gagal (code ${code}): ${stderr}`));
      }
    });
  });
}

async function main() {
  const inputDir = path.resolve(parseArg('--dir', './geonames-data'));
  const outputDir = path.resolve(parseArg('--out', './supabase/geonames-batches'));
  const sqlBatchSize = Math.max(200, Number(parseArg('--sql-batch', '2000')) || 2000);
  const csvBatchSize = Math.max(1000, Number(parseArg('--csv-batch', '15000')) || 15000);

  const idPath = path.join(inputDir, 'ID.txt');
  const allZipPath = fs.existsSync(path.join(inputDir, 'allCountries.zip'))
    ? path.join(inputDir, 'allCountries.zip')
    : path.join(inputDir, 'allCountries.txt');
  const admin1Path = path.join(inputDir, 'admin1CodesASCII.txt');
  const admin2Path = path.join(inputDir, 'admin2Codes.txt');

  if (!fs.existsSync(admin1Path) || !fs.existsSync(admin2Path)) {
    throw new Error(
      `File admin1CodesASCII.txt / admin2Codes.txt tidak ditemukan di folder: ${inputDir}`
    );
  }

  const countriesByGeonameId = new Map<number, GeoCountryRow & { _priority: number }>();
  const countryCodeToGeonameId = new Map<string, number>();
  const admin1ByGeonameId = new Map<number, GeoAdmin1Row>();
  const admin1KeyToGeonameId = new Map<string, number>();
  const admin2ByGeonameId = new Map<number, GeoAdmin2Row>();
  const admin2KeyToGeonameId = new Map<string, number>();

  let duplicateSkipped = 0;

  const upsertCountry = (
    geonameId: number,
    countryCode: string,
    countryName: string,
    asciiName: string | null,
    population: number,
    featureCode: string
  ) => {
    if (!geonameId || countryCode.length !== 2 || !countryName) return;
    const priority = COUNTRY_FEATURE_PRIORITY[featureCode] || 0;
    if (priority === 0) return;

    const existingIdRow = countriesByGeonameId.get(geonameId);
    if (existingIdRow) {
      duplicateSkipped++;
      if (priority > existingIdRow._priority || population > existingIdRow.population) {
        existingIdRow.country_name = countryName;
        existingIdRow.ascii_name = asciiName;
        existingIdRow.population = Math.max(existingIdRow.population, population);
        existingIdRow._priority = Math.max(existingIdRow._priority, priority);
      }
      return;
    }

    const existingCodeId = countryCodeToGeonameId.get(countryCode);
    if (existingCodeId !== undefined) {
      const existing = countriesByGeonameId.get(existingCodeId);
      if (existing) {
        const replace =
          priority > existing._priority ||
          (priority === existing._priority && population > existing.population);
        if (!replace) {
          duplicateSkipped++;
          return;
        }
        countriesByGeonameId.delete(existingCodeId);
      }
    }

    countriesByGeonameId.set(geonameId, {
      geoname_id: geonameId,
      country_code: countryCode,
      country_name: countryName,
      ascii_name: asciiName,
      iso_alpha3: null,
      continent_code: null,
      population,
      _priority: priority,
    });
    countryCodeToGeonameId.set(countryCode, geonameId);
  };

  const upsertAdmin1 = (row: GeoAdmin1Row, preferReplace: boolean) => {
    if (!row.geoname_id || !row.country_code || !row.admin1_code || !row.admin1_name) return;
    if (admin1ByGeonameId.has(row.geoname_id)) {
      duplicateSkipped++;
      if (preferReplace) {
        admin1ByGeonameId.set(row.geoname_id, row);
        admin1KeyToGeonameId.set(row.full_code, row.geoname_id);
      }
      return;
    }
    const prevKey = admin1KeyToGeonameId.get(row.full_code);
    if (prevKey !== undefined) {
      if (!preferReplace) {
        duplicateSkipped++;
        return;
      }
      admin1ByGeonameId.delete(prevKey);
    }
    admin1ByGeonameId.set(row.geoname_id, row);
    admin1KeyToGeonameId.set(row.full_code, row.geoname_id);
  };

  const upsertAdmin2 = (row: GeoAdmin2Row, preferReplace: boolean) => {
    if (!row.geoname_id || !row.country_code || !row.admin1_code || !row.admin2_code || !row.admin2_name) {
      return;
    }
    if (admin2ByGeonameId.has(row.geoname_id)) {
      duplicateSkipped++;
      if (preferReplace) {
        admin2ByGeonameId.set(row.geoname_id, row);
        admin2KeyToGeonameId.set(row.full_code, row.geoname_id);
      }
      return;
    }
    const prevKey = admin2KeyToGeonameId.get(row.full_code);
    if (prevKey !== undefined) {
      if (!preferReplace) {
        duplicateSkipped++;
        return;
      }
      admin2ByGeonameId.delete(prevKey);
    }
    admin2ByGeonameId.set(row.geoname_id, row);
    admin2KeyToGeonameId.set(row.full_code, row.geoname_id);
  };

  const ingest19Col = (line: string) => {
    const cols = line.split('\t');
    if (cols.length < 15 || cols[6] !== 'A') return;
    const featureCode = cols[7];
    const geonameId = parseSafeInt(cols[0], 0);
    const name = (cols[1] || '').trim();
    const asciiName = normalizeOptText(cols[2]);
    const countryCode = (cols[8] || '').trim().toUpperCase();
    const admin1Code = (cols[10] || '').trim();
    const admin2Code = (cols[11] || '').trim();
    const population = parseSafeInt(cols[14], 0);

    if (COUNTRY_FEATURE_PRIORITY[featureCode]) {
      upsertCountry(geonameId, countryCode, name, asciiName, population, featureCode);
    } else if (featureCode === 'ADM1' && countryCode.length === 2 && admin1Code) {
      upsertAdmin1(
        {
          geoname_id: geonameId,
          full_code: `${countryCode}.${admin1Code}`,
          country_code: countryCode,
          admin1_code: admin1Code,
          admin1_name: name,
          ascii_name: asciiName,
        },
        false
      );
    } else if (featureCode === 'ADM2' && countryCode.length === 2 && admin1Code && admin2Code) {
      upsertAdmin2(
        {
          geoname_id: geonameId,
          full_code: `${countryCode}.${admin1Code}.${admin2Code}`,
          country_code: countryCode,
          admin1_code: admin1Code,
          admin2_code: admin2Code,
          admin2_name: name,
          ascii_name: asciiName,
          admin1_geoname_id: null,
        },
        false
      );
    }
  };

  console.log('1/4 Membaca admin1CodesASCII.txt...');
  await readTsvLinesFromFile(admin1Path, (line) => {
    if (line.startsWith('#')) return;
    const cols = line.split('\t');
    if (cols.length < 4) return;
    const fullCode = (cols[0] || '').trim();
    if (fullCode.indexOf('.') !== 2) return;
    const countryCode = fullCode.slice(0, 2).toUpperCase();
    const admin1Code = fullCode.slice(3).trim();
    const admin1Name = (cols[1] || '').trim();
    const asciiName = normalizeOptText(cols[2]);
    const geonameId = parseSafeInt(cols[3], 0);
    upsertAdmin1(
      {
        geoname_id: geonameId,
        full_code: `${countryCode}.${admin1Code}`,
        country_code: countryCode,
        admin1_code: admin1Code,
        admin1_name: admin1Name,
        ascii_name: asciiName,
      },
      true
    );
  });

  console.log('2/4 Membaca admin2Codes.txt...');
  await readTsvLinesFromFile(admin2Path, (line) => {
    if (line.startsWith('#')) return;
    const cols = line.split('\t');
    if (cols.length < 4) return;
    const parts = (cols[0] || '').trim().split('.');
    if (parts.length < 3 || parts[0].length !== 2) return;
    const countryCode = parts[0].toUpperCase();
    const admin1Code = parts[1].trim();
    const admin2Code = parts.slice(2).join('.').trim();
    const admin2Name = (cols[1] || '').trim();
    const asciiName = normalizeOptText(cols[2]);
    const geonameId = parseSafeInt(cols[3], 0);
    upsertAdmin2(
      {
        geoname_id: geonameId,
        full_code: `${countryCode}.${admin1Code}.${admin2Code}`,
        country_code: countryCode,
        admin1_code: admin1Code,
        admin2_code: admin2Code,
        admin2_name: admin2Name,
        ascii_name: asciiName,
        admin1_geoname_id: null,
      },
      true
    );
  });

  if (fs.existsSync(idPath)) {
    console.log('3/4 Membaca ID.txt (dedup dengan geoname_id)...');
    await readTsvLinesFromFile(idPath, ingest19Col);
  }

  if (fs.existsSync(allZipPath)) {
    console.log(`4/4 Streaming ${path.basename(allZipPath)}...`);
    await execFileAsync('which', ['unzip']).catch(() => {
      throw new Error('Perintah unzip tidak ditemukan di sistem untuk membuka allCountries.zip.');
    });
    await readTsvLinesFromZipOrTxt(allZipPath, ingest19Col);
  }

  const validCountryCodes = new Set(countryCodeToGeonameId.keys());
  const countries: GeoCountryRow[] = Array.from(countriesByGeonameId.values())
    .map(({ _priority: _ignored, ...rest }) => rest)
    .sort((a, b) => a.country_name.localeCompare(b.country_name));

  const admin1 = Array.from(admin1ByGeonameId.values())
    .filter((r) => validCountryCodes.has(r.country_code))
    .sort((a, b) => a.full_code.localeCompare(b.full_code));

  const admin1Lookup = new Map(admin1.map((r) => [r.full_code, r.geoname_id]));
  const admin2: GeoAdmin2Row[] = Array.from(admin2ByGeonameId.values())
    .filter((r) => validCountryCodes.has(r.country_code))
    .map((r) => ({
      ...r,
      admin1_geoname_id: admin1Lookup.get(`${r.country_code}.${r.admin1_code}`) ?? null,
    }))
    .sort((a, b) => a.full_code.localeCompare(b.full_code));

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, '01_countries.csv'), buildCountriesCsv(countries), 'utf8');
  fs.writeFileSync(path.join(outputDir, '02_admin1.csv'), buildAdmin1Csv(admin1), 'utf8');
  chunkArray(admin2, csvBatchSize).forEach((chunk, idx) => {
    fs.writeFileSync(
      path.join(outputDir, `03_admin2_part_${idx + 1}.csv`),
      buildAdmin2Csv(chunk),
      'utf8'
    );
  });

  fs.writeFileSync(
    path.join(outputDir, '01_countries_upsert.sql'),
    buildCountriesUpsertSql(countries),
    'utf8'
  );
  chunkArray(admin1, sqlBatchSize).forEach((chunk, idx, arr) => {
    fs.writeFileSync(
      path.join(outputDir, `02_admin1_part_${idx + 1}.sql`),
      buildAdmin1UpsertSqlBatch(chunk, `Batch ${idx + 1}/${arr.length}`),
      'utf8'
    );
  });
  chunkArray(admin2, sqlBatchSize).forEach((chunk, idx, arr) => {
    fs.writeFileSync(
      path.join(outputDir, `03_admin2_part_${String(idx + 1).padStart(2, '0')}.sql`),
      buildAdmin2UpsertSqlBatch(chunk, `Batch ${idx + 1}/${arr.length}`),
      'utf8'
    );
  });

  console.log('SELESAI:', {
    countries: countries.length,
    admin1: admin1.length,
    admin2: admin2.length,
    duplicateGeonameIdsSkipped: duplicateSkipped,
    outputDir,
  });
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
