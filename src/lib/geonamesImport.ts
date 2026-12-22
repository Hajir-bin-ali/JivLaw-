export interface GeoCountryRow {
  geoname_id: number;
  country_code: string;
  country_name: string;
  ascii_name: string | null;
  iso_alpha3: string | null;
  continent_code: string | null;
  population: number;
}

export interface GeoAdmin1Row {
  geoname_id: number;
  full_code: string;
  country_code: string;
  admin1_code: string;
  admin1_name: string;
  ascii_name: string | null;
}

export interface GeoAdmin2Row {
  geoname_id: number;
  full_code: string;
  country_code: string;
  admin1_code: string;
  admin2_code: string;
  admin2_name: string;
  ascii_name: string | null;
  admin1_geoname_id: number | null;
}

export interface GeoNamesParseStats {
  idFileLines: number;
  allCountriesLines: number;
  admin1FileLines: number;
  admin2FileLines: number;
  duplicateGeonameIdsSkipped: number;
  orphanAdmin1Skipped: number;
  orphanAdmin2Skipped: number;
  unlinkedAdmin2Count: number;
  countriesCount: number;
  admin1Count: number;
  admin2Count: number;
  indonesiaAdmin1Count: number;
  indonesiaAdmin2Count: number;
}

export interface GeoNamesProcessedDataset {
  countries: GeoCountryRow[];
  admin1: GeoAdmin1Row[];
  admin2: GeoAdmin2Row[];
  stats: GeoNamesParseStats;
}

export interface GeoNamesProgressEvent {
  phase: 'id' | 'allCountries' | 'admin1' | 'admin2' | 'linking' | 'done';
  message: string;
  percent: number;
}

const COUNTRY_FEATURE_PRIORITY: Record<string, number> = {
  PCLI: 7,
  PCLF: 6,
  PCLS: 5,
  PCLD: 4,
  PCLIX: 3,
  PCL: 2,
  TERR: 1,
};

function normalizeOptText(value: string | undefined): string | null {
  const trimmed = (value || '').trim();
  return trimmed ? trimmed : null;
}

function parseSafeInt(value: string | undefined, fallback = 0): number {
  if (!value) return fallback;
  const n = Number.parseInt(value.trim(), 10);
  return Number.isFinite(n) ? n : fallback;
}

function readUint16LE(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUint32LE(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

function readUint64LEAsNumber(view: DataView, offset: number): number {
  const low = view.getUint32(offset, true);
  const high = view.getUint32(offset + 4, true);
  return high * 4294967296 + low;
}

interface ZipEntryMeta {
  fileName: string;
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  localHeaderOffset: number;
}

async function locateZipTextEntry(file: File): Promise<ZipEntryMeta> {
  const tailLen = Math.min(file.size, 65557);
  const tailStart = file.size - tailLen;
  const tailBytes = new Uint8Array(await file.slice(tailStart, file.size).arrayBuffer());
  const tailView = new DataView(tailBytes.buffer);

  // Scan backward for End of Central Directory (PK\x05\x06)
  let eocdOffset = -1;
  for (let i = tailBytes.length - 22; i >= 0; i--) {
    if (
      tailBytes[i] === 0x50 &&
      tailBytes[i + 1] === 0x4b &&
      tailBytes[i + 2] === 0x05 &&
      tailBytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('File ZIP tidak valid: End of Central Directory tidak ditemukan.');
  }

  let cdSize = readUint32LE(tailView, eocdOffset + 12);
  let cdOffset = readUint32LE(tailView, eocdOffset + 16);

  // Handle Zip64 EOCD Locator (PK\x06\x07) right before EOCD
  if (cdSize === 0xffffffff || cdOffset === 0xffffffff) {
    const locPos = eocdOffset - 20;
    if (
      locPos >= 0 &&
      tailBytes[locPos] === 0x50 &&
      tailBytes[locPos + 1] === 0x4b &&
      tailBytes[locPos + 2] === 0x06 &&
      tailBytes[locPos + 3] === 0x07
    ) {
      const z64EocdOffset = readUint64LEAsNumber(tailView, locPos + 8);
      const z64Bytes = new Uint8Array(await file.slice(z64EocdOffset, z64EocdOffset + 56).arrayBuffer());
      const z64View = new DataView(z64Bytes.buffer);
      if (readUint32LE(z64View, 0) === 0x06064b50) {
        cdSize = readUint64LEAsNumber(z64View, 40);
        cdOffset = readUint64LEAsNumber(z64View, 48);
      }
    }
  }

  const cdBytes = new Uint8Array(await file.slice(cdOffset, cdOffset + cdSize).arrayBuffer());
  const cdView = new DataView(cdBytes.buffer);
  const decoder = new TextDecoder('utf-8');

  const candidates: ZipEntryMeta[] = [];
  let cursor = 0;
  while (cursor + 46 <= cdBytes.length) {
    const sig = readUint32LE(cdView, cursor);
    if (sig !== 0x02014b50) break;

    const compressionMethod = readUint16LE(cdView, cursor + 10);
    let compressedSize = readUint32LE(cdView, cursor + 20);
    let uncompressedSize = readUint32LE(cdView, cursor + 24);
    const nameLen = readUint16LE(cdView, cursor + 28);
    const extraLen = readUint16LE(cdView, cursor + 30);
    const commentLen = readUint16LE(cdView, cursor + 32);
    let localHeaderOffset = readUint32LE(cdView, cursor + 42);

    const nameBytes = cdBytes.subarray(cursor + 46, cursor + 46 + nameLen);
    const fileName = decoder.decode(nameBytes);

    // Parse Zip64 Extra Field (0x0001) if needed
    if (
      compressedSize === 0xffffffff ||
      uncompressedSize === 0xffffffff ||
      localHeaderOffset === 0xffffffff
    ) {
      let exPos = cursor + 46 + nameLen;
      const exEnd = exPos + extraLen;
      while (exPos + 4 <= exEnd) {
        const headerId = readUint16LE(cdView, exPos);
        const dataSize = readUint16LE(cdView, exPos + 2);
        if (headerId === 0x0001) {
          let fieldOffset = exPos + 4;
          if (uncompressedSize === 0xffffffff && fieldOffset + 8 <= exPos + 4 + dataSize) {
            uncompressedSize = readUint64LEAsNumber(cdView, fieldOffset);
            fieldOffset += 8;
          }
          if (compressedSize === 0xffffffff && fieldOffset + 8 <= exPos + 4 + dataSize) {
            compressedSize = readUint64LEAsNumber(cdView, fieldOffset);
            fieldOffset += 8;
          }
          if (localHeaderOffset === 0xffffffff && fieldOffset + 8 <= exPos + 4 + dataSize) {
            localHeaderOffset = readUint64LEAsNumber(cdView, fieldOffset);
          }
          break;
        }
        exPos += 4 + dataSize;
      }
    }

    if (!fileName.endsWith('/')) {
      candidates.push({
        fileName,
        compressionMethod,
        compressedSize,
        uncompressedSize,
        localHeaderOffset,
      });
    }

    cursor += 46 + nameLen + extraLen + commentLen;
  }

  const preferred =
    candidates.find((c) => c.fileName.toLowerCase().endsWith('allcountries.txt')) ||
    candidates.find((c) => c.fileName.toLowerCase().endsWith('.txt')) ||
    candidates[0];

  if (!preferred) {
    throw new Error('Tidak ditemukan file .txt di dalam arsip ZIP GeoNames.');
  }
  return preferred;
}

async function openGeoNamesTextStream(
  file: File,
  onByteProgress?: (readBytes: number, totalBytes: number) => void
): Promise<ReadableStream<string>> {
  const lower = file.name.toLowerCase();
  let rawByteStream: ReadableStream<Uint8Array>;
  let totalBytes = file.size;

  if (lower.endsWith('.zip')) {
    const entry = await locateZipTextEntry(file);
    const localHeaderBytes = new Uint8Array(
      await file.slice(entry.localHeaderOffset, entry.localHeaderOffset + 30).arrayBuffer()
    );
    const lfhView = new DataView(localHeaderBytes.buffer);
    if (readUint32LE(lfhView, 0) !== 0x04034b50) {
      throw new Error('Header file lokal di dalam arsip ZIP tidak valid.');
    }
    const lfhNameLen = readUint16LE(lfhView, 26);
    const lfhExtraLen = readUint16LE(lfhView, 28);
    const dataStart = entry.localHeaderOffset + 30 + lfhNameLen + lfhExtraLen;
    const dataEnd = dataStart + entry.compressedSize;
    totalBytes = Math.max(1, entry.compressedSize);

    const slicedStream = file.slice(dataStart, dataEnd).stream();
    let loaded = 0;
    const meteredStream = slicedStream.pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          loaded += chunk.byteLength;
          onByteProgress?.(loaded, totalBytes);
          controller.enqueue(chunk);
        },
      })
    );

    if (entry.compressionMethod === 0) {
      rawByteStream = meteredStream;
    } else if (entry.compressionMethod === 8) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error(
          'Browser Anda belum mendukung DecompressionStream untuk membaca allCountries.zip secara streaming.'
        );
      }
      rawByteStream = meteredStream.pipeThrough(
        new DecompressionStream('deflate-raw') as unknown as TransformStream<Uint8Array, Uint8Array>
      );
    } else {
      throw new Error(
        `Metode kompresi ZIP (${entry.compressionMethod}) tidak didukung. Gunakan file .zip standar (Deflate) atau ekstrak ke .txt.`
      );
    }
  } else {
    let loaded = 0;
    totalBytes = Math.max(1, file.size);
    rawByteStream = file.stream().pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          loaded += chunk.byteLength;
          onByteProgress?.(loaded, totalBytes);
          controller.enqueue(chunk);
        },
      })
    );
  }

  return rawByteStream.pipeThrough(new TextDecoderStream('utf-8') as unknown as TransformStream<Uint8Array, string>);
}

async function streamLines(
  textStream: ReadableStream<string>,
  onLine: (line: string) => void
): Promise<number> {
  const reader = textStream.getReader();
  let leftover = '';
  let lineCount = 0;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const combined = leftover + value;
      const lines = combined.split('\n');
      leftover = lines.pop() ?? '';
      for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        const clean = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
        if (clean) {
          lineCount++;
          onLine(clean);
        }
      }
    }
    if (leftover) {
      const clean = leftover.endsWith('\r') ? leftover.slice(0, -1) : leftover;
      if (clean) {
        lineCount++;
        onLine(clean);
      }
    }
  } finally {
    reader.releaseLock();
  }

  return lineCount;
}

export async function processGeoNamesFilesInBrowser(
  files: {
    idFile?: File | null;
    allCountriesFile?: File | null;
    admin1File: File;
    admin2File: File;
  },
  onProgress?: (event: GeoNamesProgressEvent) => void
): Promise<GeoNamesProcessedDataset> {
  const countriesByGeonameId = new Map<
    number,
    GeoCountryRow & { _priority: number }
  >();
  const countryCodeToGeonameId = new Map<string, number>();

  const admin1ByGeonameId = new Map<number, GeoAdmin1Row>();
  const admin1KeyToGeonameId = new Map<string, number>();

  const admin2ByGeonameId = new Map<number, GeoAdmin2Row>();
  const admin2KeyToGeonameId = new Map<string, number>();

  let duplicateGeonameIdsSkipped = 0;
  let idFileLines = 0;
  let allCountriesLines = 0;
  let admin1FileLines = 0;
  let admin2FileLines = 0;

  const upsertCountryCandidate = (
    geonameId: number,
    countryCode: string,
    countryName: string,
    asciiName: string | null,
    population: number,
    featureCode: string
  ) => {
    if (!geonameId || !countryCode || countryCode.length !== 2 || !countryName) return;
    const priority = COUNTRY_FEATURE_PRIORITY[featureCode] || 0;
    if (priority === 0) return;

    const existingIdRow = countriesByGeonameId.get(geonameId);
    if (existingIdRow) {
      duplicateGeonameIdsSkipped++;
      if (priority > existingIdRow._priority || population > existingIdRow.population) {
        existingIdRow.country_name = countryName;
        existingIdRow.ascii_name = asciiName;
        existingIdRow.population = Math.max(existingIdRow.population, population);
        existingIdRow._priority = Math.max(existingIdRow._priority, priority);
      }
      return;
    }

    const existingCodeGeonameId = countryCodeToGeonameId.get(countryCode);
    if (existingCodeGeonameId !== undefined) {
      const existingByCode = countriesByGeonameId.get(existingCodeGeonameId);
      if (existingByCode) {
        const shouldReplace =
          priority > existingByCode._priority ||
          (priority === existingByCode._priority && population > existingByCode.population);
        if (!shouldReplace) {
          duplicateGeonameIdsSkipped++;
          return;
        }
        countriesByGeonameId.delete(existingCodeGeonameId);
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

  const upsertAdmin1Candidate = (row: GeoAdmin1Row, preferReplace: boolean) => {
    if (!row.geoname_id || !row.country_code || !row.admin1_code || !row.admin1_name) return;

    if (admin1ByGeonameId.has(row.geoname_id)) {
      duplicateGeonameIdsSkipped++;
      if (preferReplace) {
        admin1ByGeonameId.set(row.geoname_id, row);
        admin1KeyToGeonameId.set(row.full_code, row.geoname_id);
      }
      return;
    }

    const existingKeyId = admin1KeyToGeonameId.get(row.full_code);
    if (existingKeyId !== undefined) {
      if (!preferReplace) {
        duplicateGeonameIdsSkipped++;
        return;
      }
      admin1ByGeonameId.delete(existingKeyId);
    }

    admin1ByGeonameId.set(row.geoname_id, row);
    admin1KeyToGeonameId.set(row.full_code, row.geoname_id);
  };

  const upsertAdmin2Candidate = (row: GeoAdmin2Row, preferReplace: boolean) => {
    if (
      !row.geoname_id ||
      !row.country_code ||
      !row.admin1_code ||
      !row.admin2_code ||
      !row.admin2_name
    ) {
      return;
    }

    if (admin2ByGeonameId.has(row.geoname_id)) {
      duplicateGeonameIdsSkipped++;
      if (preferReplace) {
        admin2ByGeonameId.set(row.geoname_id, row);
        admin2KeyToGeonameId.set(row.full_code, row.geoname_id);
      }
      return;
    }

    const existingKeyId = admin2KeyToGeonameId.get(row.full_code);
    if (existingKeyId !== undefined) {
      if (!preferReplace) {
        duplicateGeonameIdsSkipped++;
        return;
      }
      admin2ByGeonameId.delete(existingKeyId);
    }

    admin2ByGeonameId.set(row.geoname_id, row);
    admin2KeyToGeonameId.set(row.full_code, row.geoname_id);
  };

  const ingest19ColLine = (line: string) => {
    const cols = line.split('\t');
    if (cols.length < 15) return;
    const featureClass = cols[6];
    if (featureClass !== 'A') return;
    const featureCode = cols[7];
    const geonameId = parseSafeInt(cols[0], 0);
    const name = (cols[1] || '').trim();
    const asciiName = normalizeOptText(cols[2]);
    const countryCode = (cols[8] || '').trim().toUpperCase();
    const admin1Code = (cols[10] || '').trim();
    const admin2Code = (cols[11] || '').trim();
    const population = parseSafeInt(cols[14], 0);

    if (COUNTRY_FEATURE_PRIORITY[featureCode]) {
      upsertCountryCandidate(geonameId, countryCode, name, asciiName, population, featureCode);
      return;
    }

    if (featureCode === 'ADM1' && countryCode.length === 2 && admin1Code) {
      upsertAdmin1Candidate(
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
      return;
    }

    if (featureCode === 'ADM2' && countryCode.length === 2 && admin1Code && admin2Code) {
      upsertAdmin2Candidate(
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

  // 1. Parse admin1CodesASCII.txt (canonical global level-1 codes)
  onProgress?.({
    phase: 'admin1',
    message: 'Membaca & mendedup admin1CodesASCII.txt...',
    percent: 5,
  });
  const admin1Stream = await openGeoNamesTextStream(files.admin1File);
  admin1FileLines = await streamLines(admin1Stream, (line) => {
    if (line.startsWith('#')) return;
    const cols = line.split('\t');
    if (cols.length < 4) return;
    const fullCode = (cols[0] || '').trim();
    const dotIdx = fullCode.indexOf('.');
    if (dotIdx !== 2) return;
    const countryCode = fullCode.slice(0, 2).toUpperCase();
    const admin1Code = fullCode.slice(3).trim();
    const admin1Name = (cols[1] || '').trim();
    const asciiName = normalizeOptText(cols[2]);
    const geonameId = parseSafeInt(cols[3], 0);
    if (!geonameId || !admin1Code || !admin1Name) return;

    upsertAdmin1Candidate(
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

  // 2. Parse admin2Codes.txt (canonical global level-2 codes)
  onProgress?.({
    phase: 'admin2',
    message: 'Membaca & mendedup admin2Codes.txt...',
    percent: 15,
  });
  const admin2Stream = await openGeoNamesTextStream(files.admin2File);
  admin2FileLines = await streamLines(admin2Stream, (line) => {
    if (line.startsWith('#')) return;
    const cols = line.split('\t');
    if (cols.length < 4) return;
    const fullCode = (cols[0] || '').trim();
    const parts = fullCode.split('.');
    if (parts.length < 3 || parts[0].length !== 2) return;
    const countryCode = parts[0].toUpperCase();
    const admin1Code = parts[1].trim();
    const admin2Code = parts.slice(2).join('.').trim();
    const admin2Name = (cols[1] || '').trim();
    const asciiName = normalizeOptText(cols[2]);
    const geonameId = parseSafeInt(cols[3], 0);
    if (!geonameId || !admin1Code || !admin2Code || !admin2Name) return;

    upsertAdmin2Candidate(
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

  // 3. Parse ID.txt if provided (Indonesia enrichment + dedup by geoname_id)
  if (files.idFile) {
    let lastEmit = 0;
    onProgress?.({
      phase: 'id',
      message: 'Memproses ID.txt & menggabungkan wilayah Indonesia (dedup geoname_id)...',
      percent: 25,
    });
    const idStream = await openGeoNamesTextStream(files.idFile, (loaded, total) => {
      const now = Date.now();
      if (now - lastEmit > 250) {
        lastEmit = now;
        const pct = 25 + Math.round((loaded / total) * 15);
        onProgress?.({
          phase: 'id',
          message: `Memproses ID.txt (${Math.round((loaded / total) * 100)}%)...`,
          percent: pct,
        });
      }
    });
    idFileLines = await streamLines(idStream, ingest19ColLine);
  }

  // 4. Parse allCountries.zip / allCountries.txt streaming
  if (files.allCountriesFile) {
    let lastEmit = 0;
    onProgress?.({
      phase: 'allCountries',
      message: `Membuka & streaming ${files.allCountriesFile.name}...`,
      percent: 42,
    });
    const allStream = await openGeoNamesTextStream(files.allCountriesFile, (loaded, total) => {
      const now = Date.now();
      if (now - lastEmit > 250) {
        lastEmit = now;
        const pct = 42 + Math.round((loaded / total) * 50);
        onProgress?.({
          phase: 'allCountries',
          message: `Streaming ${files.allCountriesFile?.name} (${Math.round((loaded / total) * 100)}%) — menyaring negara & dedup geoname_id...`,
          percent: Math.min(92, pct),
        });
      }
    });
    allCountriesLines = await streamLines(allStream, ingest19ColLine);
  }

  // 5. Link FK safety & admin1_geoname_id relation
  onProgress?.({
    phase: 'linking',
    message: 'Menyelaraskan relasi antarwilayah & validasi Foreign Key...',
    percent: 95,
  });

  const validCountryCodes = new Set<string>(countryCodeToGeonameId.keys());

  const countries: GeoCountryRow[] = Array.from(countriesByGeonameId.values())
    .map(({ _priority: _ignored, ...rest }) => rest)
    .sort((a, b) => a.country_name.localeCompare(b.country_name));

  let orphanAdmin1Skipped = 0;
  const admin1: GeoAdmin1Row[] = [];
  for (const row of admin1ByGeonameId.values()) {
    if (!validCountryCodes.has(row.country_code)) {
      orphanAdmin1Skipped++;
      continue;
    }
    admin1.push(row);
  }
  admin1.sort((a, b) =>
    a.country_code === b.country_code
      ? a.admin1_name.localeCompare(b.admin1_name)
      : a.country_code.localeCompare(b.country_code)
  );

  const validAdmin1Lookup = new Map<string, number>();
  for (const row of admin1) {
    validAdmin1Lookup.set(row.full_code, row.geoname_id);
  }

  let orphanAdmin2Skipped = 0;
  let unlinkedAdmin2Count = 0;
  const admin2: GeoAdmin2Row[] = [];
  for (const row of admin2ByGeonameId.values()) {
    if (!validCountryCodes.has(row.country_code)) {
      orphanAdmin2Skipped++;
      continue;
    }
    const parentId = validAdmin1Lookup.get(`${row.country_code}.${row.admin1_code}`) ?? null;
    if (parentId === null) {
      unlinkedAdmin2Count++;
    }
    admin2.push({
      ...row,
      admin1_geoname_id: parentId,
    });
  }
  admin2.sort((a, b) => {
    if (a.country_code !== b.country_code) return a.country_code.localeCompare(b.country_code);
    if (a.admin1_code !== b.admin1_code) return a.admin1_code.localeCompare(b.admin1_code);
    return a.admin2_name.localeCompare(b.admin2_name);
  });

  const stats: GeoNamesParseStats = {
    idFileLines,
    allCountriesLines,
    admin1FileLines,
    admin2FileLines,
    duplicateGeonameIdsSkipped,
    orphanAdmin1Skipped,
    orphanAdmin2Skipped,
    unlinkedAdmin2Count,
    countriesCount: countries.length,
    admin1Count: admin1.length,
    admin2Count: admin2.length,
    indonesiaAdmin1Count: admin1.filter((r) => r.country_code === 'ID').length,
    indonesiaAdmin2Count: admin2.filter((r) => r.country_code === 'ID').length,
  };

  onProgress?.({
    phase: 'done',
    message: 'Pemrosesan & deduplikasi selesai.',
    percent: 100,
  });

  return { countries, admin1, admin2, stats };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeSqlText(value: string | null | undefined): string {
  if (value === null || value === undefined || value === '') return 'NULL';
  return `'${value.replace(/'/g, "''")}'`;
}

export function buildCountriesCsv(rows: GeoCountryRow[]): string {
  const header = 'geoname_id,country_code,country_name,ascii_name,iso_alpha3,continent_code,population';
  const lines = rows.map((r) =>
    [
      r.geoname_id,
      escapeCsvCell(r.country_code),
      escapeCsvCell(r.country_name),
      escapeCsvCell(r.ascii_name),
      escapeCsvCell(r.iso_alpha3),
      escapeCsvCell(r.continent_code),
      r.population,
    ].join(',')
  );
  return [header, ...lines].join('\n');
}

export function buildAdmin1Csv(rows: GeoAdmin1Row[]): string {
  const header = 'geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name';
  const lines = rows.map((r) =>
    [
      r.geoname_id,
      escapeCsvCell(r.full_code),
      escapeCsvCell(r.country_code),
      escapeCsvCell(r.admin1_code),
      escapeCsvCell(r.admin1_name),
      escapeCsvCell(r.ascii_name),
    ].join(',')
  );
  return [header, ...lines].join('\n');
}

export function buildAdmin2Csv(rows: GeoAdmin2Row[]): string {
  const header =
    'geoname_id,full_code,country_code,admin1_code,admin2_code,admin2_name,ascii_name,admin1_geoname_id';
  const lines = rows.map((r) =>
    [
      r.geoname_id,
      escapeCsvCell(r.full_code),
      escapeCsvCell(r.country_code),
      escapeCsvCell(r.admin1_code),
      escapeCsvCell(r.admin2_code),
      escapeCsvCell(r.admin2_name),
      escapeCsvCell(r.ascii_name),
      r.admin1_geoname_id === null ? '' : r.admin1_geoname_id,
    ].join(',')
  );
  return [header, ...lines].join('\n');
}

export function buildCountriesUpsertSql(rows: GeoCountryRow[]): string {
  if (rows.length === 0) return '-- Tidak ada baris countries.\n';
  const values = rows
    .map(
      (r) =>
        `(${r.geoname_id}, ${escapeSqlText(r.country_code)}, ${escapeSqlText(r.country_name)}, ${escapeSqlText(r.ascii_name)}, ${escapeSqlText(r.iso_alpha3)}, ${escapeSqlText(r.continent_code)}, ${r.population})`
    )
    .join(',\n');

  return [
    '-- Tahap 4A: Import & Dedup public.countries (ON CONFLICT geoname_id)',
    'INSERT INTO public.countries (geoname_id, country_code, country_name, ascii_name, iso_alpha3, continent_code, population)',
    'VALUES',
    `${values}`,
    'ON CONFLICT (geoname_id) DO UPDATE SET',
    '  country_code = EXCLUDED.country_code,',
    '  country_name = EXCLUDED.country_name,',
    '  ascii_name = EXCLUDED.ascii_name,',
    '  population = EXCLUDED.population;',
    '',
  ].join('\n');
}

export function buildAdmin1UpsertSqlBatch(rows: GeoAdmin1Row[], batchLabel: string): string {
  if (rows.length === 0) return '-- Tidak ada baris admin1.\n';
  const values = rows
    .map(
      (r) =>
        `(${r.geoname_id}, ${escapeSqlText(r.full_code)}, ${escapeSqlText(r.country_code)}, ${escapeSqlText(r.admin1_code)}, ${escapeSqlText(r.admin1_name)}, ${escapeSqlText(r.ascii_name)})`
    )
    .join(',\n');

  return [
    `-- Tahap 4B (${batchLabel}): Import & Dedup public.admin1 (${rows.length} baris)`,
    'INSERT INTO public.admin1 (geoname_id, full_code, country_code, admin1_code, admin1_name, ascii_name)',
    'VALUES',
    `${values}`,
    'ON CONFLICT (geoname_id) DO UPDATE SET',
    '  full_code = EXCLUDED.full_code,',
    '  country_code = EXCLUDED.country_code,',
    '  admin1_code = EXCLUDED.admin1_code,',
    '  admin1_name = EXCLUDED.admin1_name,',
    '  ascii_name = EXCLUDED.ascii_name;',
    '',
  ].join('\n');
}

export function buildAdmin2UpsertSqlBatch(rows: GeoAdmin2Row[], batchLabel: string): string {
  if (rows.length === 0) return '-- Tidak ada baris admin2.\n';
  const values = rows
    .map(
      (r) =>
        `(${r.geoname_id}, ${escapeSqlText(r.full_code)}, ${escapeSqlText(r.country_code)}, ${escapeSqlText(r.admin1_code)}, ${escapeSqlText(r.admin2_code)}, ${escapeSqlText(r.admin2_name)}, ${escapeSqlText(r.ascii_name)}, ${r.admin1_geoname_id === null ? 'NULL' : r.admin1_geoname_id})`
    )
    .join(',\n');

  return [
    `-- Tahap 4C (${batchLabel}): Import & Dedup public.admin2 (${rows.length} baris)`,
    'INSERT INTO public.admin2 (geoname_id, full_code, country_code, admin1_code, admin2_code, admin2_name, ascii_name, admin1_geoname_id)',
    'VALUES',
    `${values}`,
    'ON CONFLICT (geoname_id) DO UPDATE SET',
    '  full_code = EXCLUDED.full_code,',
    '  country_code = EXCLUDED.country_code,',
    '  admin1_code = EXCLUDED.admin1_code,',
    '  admin2_code = EXCLUDED.admin2_code,',
    '  admin2_name = EXCLUDED.admin2_name,',
    '  ascii_name = EXCLUDED.ascii_name,',
    '  admin1_geoname_id = EXCLUDED.admin1_geoname_id;',
    '',
  ].join('\n');
}

export function chunkArray<T>(items: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
}

export async function extractIndonesiaFromGeoNamesFiles(
  selectedFiles: File[],
  onProgress?: (message: string, percent: number) => void
): Promise<GeoNamesProcessedDataset> {
  if (!selectedFiles || selectedFiles.length === 0) {
    throw new Error('Pilih file ID.txt terlebih dahulu.');
  }

  const countriesById = new Map<number, GeoCountryRow>();
  let bestCountryPriority = -1;
  let bestCountryGeonameId: number | null = null;
  const admin1ById = new Map<number, GeoAdmin1Row>();
  const admin1KeyToId = new Map<string, number>();
  const admin2ById = new Map<number, GeoAdmin2Row>();
  const admin2KeyToId = new Map<string, number>();

  let duplicateGeonameIdsSkipped = 0;
  let idFileLines = 0;
  let allCountriesLines = 0;
  let admin1FileLines = 0;
  let admin2FileLines = 0;

  const upsertAdmin1Id = (row: GeoAdmin1Row, preferReplace: boolean) => {
    if (row.country_code !== 'ID' || !row.geoname_id || !row.admin1_code || !row.admin1_name) return;
    if (admin1ById.has(row.geoname_id)) {
      duplicateGeonameIdsSkipped++;
      if (preferReplace) {
        admin1ById.set(row.geoname_id, row);
        admin1KeyToId.set(row.full_code, row.geoname_id);
      }
      return;
    }
    const existingByCode = admin1KeyToId.get(row.full_code);
    if (existingByCode !== undefined) {
      if (!preferReplace) {
        duplicateGeonameIdsSkipped++;
        return;
      }
      admin1ById.delete(existingByCode);
    }
    admin1ById.set(row.geoname_id, row);
    admin1KeyToId.set(row.full_code, row.geoname_id);
  };

  const upsertAdmin2Id = (row: GeoAdmin2Row, preferReplace: boolean) => {
    if (
      row.country_code !== 'ID' ||
      !row.geoname_id ||
      !row.admin1_code ||
      !row.admin2_code ||
      !row.admin2_name
    ) {
      return;
    }
    if (admin2ById.has(row.geoname_id)) {
      duplicateGeonameIdsSkipped++;
      if (preferReplace) {
        admin2ById.set(row.geoname_id, row);
        admin2KeyToId.set(row.full_code, row.geoname_id);
      }
      return;
    }
    const existingByCode = admin2KeyToId.get(row.full_code);
    if (existingByCode !== undefined) {
      if (!preferReplace) {
        duplicateGeonameIdsSkipped++;
        return;
      }
      admin2ById.delete(existingByCode);
    }
    admin2ById.set(row.geoname_id, row);
    admin2KeyToId.set(row.full_code, row.geoname_id);
  };

  // Sort so admin1CodesASCII & admin2Codes are ingested first, then ID.txt, then allCountries
  const ordered = [...selectedFiles].sort((a, b) => {
    const rank = (name: string) => {
      const lower = name.toLowerCase();
      if (lower.includes('admin1')) return 1;
      if (lower.includes('admin2')) return 2;
      if (lower === 'id.txt' || lower.endsWith('/id.txt')) return 3;
      return 4;
    };
    return rank(a.name) - rank(b.name);
  });

  for (let i = 0; i < ordered.length; i++) {
    const file = ordered[i];
    const lower = file.name.toLowerCase();
    const basePct = Math.round((i / ordered.length) * 20);
    onProgress?.(`Membaca ${file.name} (khusus Indonesia)...`, basePct);

    const stream = await openGeoNamesTextStream(file);

    if (lower.includes('admin1')) {
      admin1FileLines += await streamLines(stream, (line) => {
        if (!line.startsWith('ID.')) return;
        const cols = line.split('\t');
        if (cols.length < 4) return;
        const fullCode = cols[0].trim();
        const admin1Code = fullCode.slice(3).trim();
        const admin1Name = (cols[1] || '').trim();
        const asciiName = normalizeOptText(cols[2]);
        const geonameId = parseSafeInt(cols[3], 0);
        upsertAdmin1Id(
          {
            geoname_id: geonameId,
            full_code: `ID.${admin1Code}`,
            country_code: 'ID',
            admin1_code: admin1Code,
            admin1_name: admin1Name,
            ascii_name: asciiName,
          },
          true
        );
      });
    } else if (lower.includes('admin2')) {
      admin2FileLines += await streamLines(stream, (line) => {
        if (!line.startsWith('ID.')) return;
        const cols = line.split('\t');
        if (cols.length < 4) return;
        const parts = cols[0].trim().split('.');
        if (parts.length < 3 || parts[0].toUpperCase() !== 'ID') return;
        const admin1Code = parts[1].trim();
        const admin2Code = parts.slice(2).join('.').trim();
        const admin2Name = (cols[1] || '').trim();
        const asciiName = normalizeOptText(cols[2]);
        const geonameId = parseSafeInt(cols[3], 0);
        upsertAdmin2Id(
          {
            geoname_id: geonameId,
            full_code: `ID.${admin1Code}.${admin2Code}`,
            country_code: 'ID',
            admin1_code: admin1Code,
            admin2_code: admin2Code,
            admin2_name: admin2Name,
            ascii_name: asciiName,
            admin1_geoname_id: null,
          },
          true
        );
      });
    } else {
      const count = await streamLines(stream, (line) => {
        const cols = line.split('\t');
        if (cols.length < 15) return;
        if (cols[6] !== 'A') return;
        const countryCode = (cols[8] || '').trim().toUpperCase();
        if (countryCode !== 'ID') return;

        const featureCode = cols[7];
        const geonameId = parseSafeInt(cols[0], 0);
        const name = (cols[1] || '').trim();
        const asciiName = normalizeOptText(cols[2]);
        const admin1Code = (cols[10] || '').trim();
        const admin2Code = (cols[11] || '').trim();
        const population = parseSafeInt(cols[14], 0);

        if (COUNTRY_FEATURE_PRIORITY[featureCode] && geonameId > 0) {
          const prio = COUNTRY_FEATURE_PRIORITY[featureCode];
          if (bestCountryGeonameId === null || prio > bestCountryPriority) {
            if (bestCountryGeonameId !== null && bestCountryGeonameId !== geonameId) {
              countriesById.delete(bestCountryGeonameId);
              duplicateGeonameIdsSkipped++;
            }
            bestCountryPriority = prio;
            bestCountryGeonameId = geonameId;
            countriesById.set(geonameId, {
              geoname_id: geonameId,
              country_code: 'ID',
              country_name: name || 'Indonesia',
              ascii_name: asciiName || 'Indonesia',
              iso_alpha3: 'IDN',
              continent_code: 'AS',
              population,
            });
          } else {
            duplicateGeonameIdsSkipped++;
          }
        } else if (featureCode === 'ADM1' && admin1Code) {
          upsertAdmin1Id(
            {
              geoname_id: geonameId,
              full_code: `ID.${admin1Code}`,
              country_code: 'ID',
              admin1_code: admin1Code,
              admin1_name: name,
              ascii_name: asciiName,
            },
            false
          );
        } else if (featureCode === 'ADM2' && admin1Code && admin2Code) {
          upsertAdmin2Id(
            {
              geoname_id: geonameId,
              full_code: `ID.${admin1Code}.${admin2Code}`,
              country_code: 'ID',
              admin1_code: admin1Code,
              admin2_code: admin2Code,
              admin2_name: name,
              ascii_name: asciiName,
              admin1_geoname_id: null,
            },
            false
          );
        }
      });
      if (lower === 'id.txt') idFileLines += count;
      else allCountriesLines += count;
    }
  }

  // Ensure Indonesia country record exists if only admin1/admin2 were selected
  if (countriesById.size === 0 && (admin1ById.size > 0 || admin2ById.size > 0)) {
    countriesById.set(1643084, {
      geoname_id: 1643084,
      country_code: 'ID',
      country_name: 'Indonesia',
      ascii_name: 'Indonesia',
      iso_alpha3: 'IDN',
      continent_code: 'AS',
      population: 273523615,
    });
  }

  const countries = Array.from(countriesById.values());
  const admin1 = Array.from(admin1ById.values()).sort((a, b) =>
    a.admin1_name.localeCompare(b.admin1_name)
  );
  const admin1Lookup = new Map(admin1.map((r) => [r.full_code, r.geoname_id]));

  let unlinkedAdmin2Count = 0;
  const admin2 = Array.from(admin2ById.values())
    .map((r) => {
      const parentId = admin1Lookup.get(`ID.${r.admin1_code}`) ?? null;
      if (parentId === null) unlinkedAdmin2Count++;
      return {
        ...r,
        admin1_geoname_id: parentId,
      };
    })
    .sort((a, b) => a.admin2_name.localeCompare(b.admin2_name));

  return {
    countries,
    admin1,
    admin2,
    stats: {
      idFileLines,
      allCountriesLines,
      admin1FileLines,
      admin2FileLines,
      duplicateGeonameIdsSkipped,
      orphanAdmin1Skipped: 0,
      orphanAdmin2Skipped: 0,
      unlinkedAdmin2Count,
      countriesCount: countries.length,
      admin1Count: admin1.length,
      admin2Count: admin2.length,
      indonesiaAdmin1Count: admin1.length,
      indonesiaAdmin2Count: admin2.length,
    },
  };
}

