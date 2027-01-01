import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  Play,
  ShieldCheck,
} from 'lucide-react';
import {
  chunkArray,
  extractIndonesiaFromGeoNamesFiles,
} from '../lib/geonamesImport';
import { supabase as configuredSupabase } from '../lib/supabase';
import { JivLawLogo } from './JivLawLogo';

const BATCH_SIZE = 100;

const RPC_SETUP_SQL = `CREATE OR REPLACE FUNCTION public.import_indonesia_geonames(
  p_countries JSONB DEFAULT '[]'::jsonb,
  p_admin1 JSONB DEFAULT '[]'::jsonb,
  p_admin2 JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_countries_rows INTEGER := 0;
  v_admin1_rows INTEGER := 0;
  v_admin2_rows INTEGER := 0;
BEGIN
  IF jsonb_typeof(p_countries) = 'array' AND jsonb_array_length(p_countries) > 0 THEN
    INSERT INTO public.countries (
      geoname_id, country_code, country_name, ascii_name, iso_alpha3, continent_code, population
    )
    SELECT
      (c->>'geoname_id')::BIGINT,
      'ID',
      TRIM(c->>'country_name'),
      NULLIF(TRIM(c->>'ascii_name'), ''),
      COALESCE(NULLIF(TRIM(c->>'iso_alpha3'), ''), 'IDN'),
      COALESCE(NULLIF(TRIM(c->>'continent_code'), ''), 'AS'),
      COALESCE(NULLIF(c->>'population', '')::BIGINT, 0)
    FROM jsonb_array_elements(p_countries) AS c
    WHERE UPPER(COALESCE(c->>'country_code', '')) = 'ID'
      AND COALESCE(c->>'geoname_id', '') ~ '^[0-9]+$'
      AND NULLIF(TRIM(c->>'country_name'), '') IS NOT NULL
    ON CONFLICT (geoname_id) DO UPDATE SET
      country_name = EXCLUDED.country_name,
      ascii_name = EXCLUDED.ascii_name,
      iso_alpha3 = COALESCE(EXCLUDED.iso_alpha3, public.countries.iso_alpha3),
      continent_code = COALESCE(EXCLUDED.continent_code, public.countries.continent_code),
      population = EXCLUDED.population;
    GET DIAGNOSTICS v_countries_rows = ROW_COUNT;
  END IF;

  IF jsonb_typeof(p_admin1) = 'array' AND jsonb_array_length(p_admin1) > 0 THEN
    INSERT INTO public.admin1 (
      geoname_id, full_code, country_code, admin1_code, admin1_name, ascii_name
    )
    SELECT
      (a1->>'geoname_id')::BIGINT,
      'ID.' || TRIM(a1->>'admin1_code'),
      'ID',
      TRIM(a1->>'admin1_code'),
      TRIM(a1->>'admin1_name'),
      NULLIF(TRIM(a1->>'ascii_name'), '')
    FROM jsonb_array_elements(p_admin1) AS a1
    WHERE UPPER(COALESCE(a1->>'country_code', '')) = 'ID'
      AND COALESCE(a1->>'geoname_id', '') ~ '^[0-9]+$'
      AND NULLIF(TRIM(a1->>'admin1_code'), '') IS NOT NULL
      AND NULLIF(TRIM(a1->>'admin1_name'), '') IS NOT NULL
    ON CONFLICT (geoname_id) DO UPDATE SET
      full_code = EXCLUDED.full_code,
      admin1_code = EXCLUDED.admin1_code,
      admin1_name = EXCLUDED.admin1_name,
      ascii_name = EXCLUDED.ascii_name;
    GET DIAGNOSTICS v_admin1_rows = ROW_COUNT;
  END IF;

  IF jsonb_typeof(p_admin2) = 'array' AND jsonb_array_length(p_admin2) > 0 THEN
    INSERT INTO public.admin2 (
      geoname_id, full_code, country_code, admin1_code, admin2_code, admin2_name, ascii_name, admin1_geoname_id
    )
    SELECT
      (a2->>'geoname_id')::BIGINT,
      'ID.' || TRIM(a2->>'admin1_code') || '.' || TRIM(a2->>'admin2_code'),
      'ID',
      TRIM(a2->>'admin1_code'),
      TRIM(a2->>'admin2_code'),
      TRIM(a2->>'admin2_name'),
      NULLIF(TRIM(a2->>'ascii_name'), ''),
      COALESCE(
        CASE
          WHEN COALESCE(a2->>'admin1_geoname_id', '') ~ '^[0-9]+$'
            THEN (a2->>'admin1_geoname_id')::BIGINT
          ELSE NULL
        END,
        a1_ref.geoname_id
      )
    FROM jsonb_array_elements(p_admin2) AS a2
    LEFT JOIN public.admin1 a1_ref
      ON a1_ref.country_code = 'ID'
     AND a1_ref.admin1_code = TRIM(a2->>'admin1_code')
    WHERE UPPER(COALESCE(a2->>'country_code', '')) = 'ID'
      AND COALESCE(a2->>'geoname_id', '') ~ '^[0-9]+$'
      AND NULLIF(TRIM(a2->>'admin1_code'), '') IS NOT NULL
      AND NULLIF(TRIM(a2->>'admin2_code'), '') IS NOT NULL
      AND NULLIF(TRIM(a2->>'admin2_name'), '') IS NOT NULL
    ON CONFLICT (geoname_id) DO UPDATE SET
      full_code = EXCLUDED.full_code,
      admin1_code = EXCLUDED.admin1_code,
      admin2_code = EXCLUDED.admin2_code,
      admin2_name = EXCLUDED.admin2_name,
      ascii_name = EXCLUDED.ascii_name,
      admin1_geoname_id = COALESCE(EXCLUDED.admin1_geoname_id, public.admin2.admin1_geoname_id);
    GET DIAGNOSTICS v_admin2_rows = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object(
    'countries_processed', v_countries_rows,
    'admin1_processed', v_admin1_rows,
    'admin2_processed', v_admin2_rows,
    'db_countries_id', (SELECT COUNT(*) FROM public.countries WHERE country_code = 'ID'),
    'db_admin1_id', (SELECT COUNT(*) FROM public.admin1 WHERE country_code = 'ID'),
    'db_admin2_id', (SELECT COUNT(*) FROM public.admin2 WHERE country_code = 'ID')
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.import_indonesia_geonames(JSONB, JSONB, JSONB) TO anon, authenticated;`;

interface ImportSummary {
  countriesSuccess: number;
  admin1Success: number;
  admin2Success: number;
  duplicatesSkipped: number;
  dbCountriesTotal: number;
  dbAdmin1Total: number;
  dbAdmin2Total: number;
}

export default function GeoNamesImportPage() {
  const envUrl = (import.meta.env?.VITE_SUPABASE_URL as string | undefined) || '';
  const envAnonKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined) || '';

  const [supabaseUrl, setSupabaseUrl] = useState(envUrl);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(envAnonKey);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const [running, setRunning] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsRpcSetup, setNeedsRpcSetup] = useState(false);
  const [copiedRpcSql, setCopiedRpcSql] = useState(false);
  const [summary, setSummary] = useState<ImportSummary | null>(null);

  const hasSupabaseCreds = Boolean(supabaseUrl.trim() && supabaseAnonKey.trim());

  const handleFilesChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    setSelectedFiles(list);
    setErrorMsg(null);
    setNeedsRpcSetup(false);
    setSummary(null);
  };

  const handleImportIndonesia = async () => {
    setErrorMsg(null);
    setNeedsRpcSetup(false);
    setSummary(null);

    if (selectedFiles.length === 0) {
      setErrorMsg('Pilih file ID.txt terlebih dahulu.');
      return;
    }

    const cleanUrl = supabaseUrl.trim();
    const cleanAnon = supabaseAnonKey.trim();
    if (!cleanUrl || !cleanAnon) {
      setErrorMsg('Masukkan Supabase Project URL dan Anon Public Key terlebih dahulu.');
      return;
    }

    const client =
      configuredSupabase && cleanUrl === envUrl.trim() && cleanAnon === envAnonKey.trim()
        ? configuredSupabase
        : createClient(cleanUrl, cleanAnon, {
            auth: { persistSession: false, autoRefreshToken: false },
          });

    setRunning(true);
    setProgressPercent(2);
    setProgressMessage('Membaca file Indonesia & menghapus duplikat geoname_id...');

    try {
      const dataset = await extractIndonesiaFromGeoNamesFiles(selectedFiles, (msg, pct) => {
        setProgressMessage(msg);
        setProgressPercent(Math.min(25, Math.max(5, pct)));
      });

      if (dataset.countries.length === 0 && dataset.admin1.length === 0 && dataset.admin2.length === 0) {
        throw new Error(
          'Tidak ditemukan data wilayah Indonesia (country_code = ID) pada file yang dipilih. Pastikan Anda memilih ID.txt.'
        );
      }

      const admin1Chunks = chunkArray(dataset.admin1, BATCH_SIZE);
      const admin2Chunks = chunkArray(dataset.admin2, BATCH_SIZE);
      const totalSteps = 1 + admin1Chunks.length + admin2Chunks.length;
      let doneSteps = 0;

      let countriesImported = 0;
      let admin1Imported = 0;
      let admin2Imported = 0;
      let lastDbSnapshot = {
        db_countries_id: 0,
        db_admin1_id: 0,
        db_admin2_id: 0,
      };

      const callImportRpc = async (
        pCountries: unknown[],
        pAdmin1: unknown[],
        pAdmin2: unknown[]
      ) => {
        const { data, error } = await client.rpc('import_indonesia_geonames', {
          p_countries: pCountries,
          p_admin1: pAdmin1,
          p_admin2: pAdmin2,
        });

        if (error) {
          const msg = error.message || '';
          if (
            /could not find the function|does not exist|PGRST202|42883/i.test(
              `${error.code || ''} ${msg}`
            )
          ) {
            setNeedsRpcSetup(true);
            throw new Error(
              'Fungsi izin import_indonesia_geonames belum terpasang di Supabase. Jalankan SQL setup 1x di Supabase SQL Editor lalu klik Import Indonesia lagi.'
            );
          }
          throw new Error(msg || 'Gagal menyimpan data ke Supabase.');
        }

        const res = (data || {}) as {
          countries_processed?: number;
          admin1_processed?: number;
          admin2_processed?: number;
          db_countries_id?: number;
          db_admin1_id?: number;
          db_admin2_id?: number;
        };
        countriesImported += Number(res.countries_processed || 0);
        admin1Imported += Number(res.admin1_processed || 0);
        admin2Imported += Number(res.admin2_processed || 0);
        lastDbSnapshot = {
          db_countries_id: Number(res.db_countries_id ?? lastDbSnapshot.db_countries_id),
          db_admin1_id: Number(res.db_admin1_id ?? lastDbSnapshot.db_admin1_id),
          db_admin2_id: Number(res.db_admin2_id ?? lastDbSnapshot.db_admin2_id),
        };
      };

      // Step 1: Countries (Indonesia)
      setProgressMessage(`Mengirim negara Indonesia ke tabel countries...`);
      await callImportRpc(dataset.countries, [], []);
      doneSteps++;
      setProgressPercent(25 + Math.round((doneSteps / totalSteps) * 75));

      // Step 2: Admin1 (Provinsi Indonesia)
      for (let i = 0; i < admin1Chunks.length; i++) {
        setProgressMessage(
          `Mengimpor provinsi Indonesia (${Math.min((i + 1) * BATCH_SIZE, dataset.admin1.length)}/${dataset.admin1.length})...`
        );
        await callImportRpc([], admin1Chunks[i], []);
        doneSteps++;
        setProgressPercent(25 + Math.round((doneSteps / totalSteps) * 75));
      }

      // Step 3: Admin2 (Kabupaten/Kota Indonesia)
      for (let i = 0; i < admin2Chunks.length; i++) {
        setProgressMessage(
          `Mengimpor kabupaten/kota Indonesia (${Math.min((i + 1) * BATCH_SIZE, dataset.admin2.length)}/${dataset.admin2.length})...`
        );
        await callImportRpc([], [], admin2Chunks[i]);
        doneSteps++;
        setProgressPercent(25 + Math.round((doneSteps / totalSteps) * 75));
      }

      setProgressPercent(100);
      setProgressMessage('Import Indonesia selesai!');
      setSummary({
        countriesSuccess: countriesImported,
        admin1Success: admin1Imported,
        admin2Success: admin2Imported,
        duplicatesSkipped: dataset.stats.duplicateGeonameIdsSkipped,
        dbCountriesTotal: lastDbSnapshot.db_countries_id,
        dbAdmin1Total: lastDbSnapshot.db_admin1_id,
        dbAdmin2Total: lastDbSnapshot.db_admin2_id,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal menjalankan import wilayah Indonesia.'
      );
    } finally {
      setRunning(false);
    }
  };

  const handleCopyRpcSql = async () => {
    try {
      await navigator.clipboard.writeText(RPC_SETUP_SQL);
      setCopiedRpcSql(true);
      window.setTimeout(() => setCopiedRpcSql(false), 2500);
    } catch {
      setCopiedRpcSql(false);
    }
  };

  return (
    <div className="min-h-screen aurora-canvas-dark text-slate-100 pb-14">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-transparent jivlaw-transparent-bar px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <a
            href="/"
            className="min-h-[40px] px-3 rounded-xl border border-white/15 bg-slate-900/70 text-xs font-semibold text-cyan-200 flex items-center gap-1.5 hover:border-cyan-400/50 transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </a>
          <div className="flex items-center gap-2 min-w-0">
            <JivLawLogo className="w-7 h-7 shrink-0" />
            <h1 className="font-display text-sm sm:text-base font-bold text-white truncate">
              Import GeoNames Indonesia
            </h1>
          </div>
          <div className="w-16 shrink-0" />
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-6">
        <section className="rounded-3xl border border-white/15 holo-glass p-5 sm:p-6 space-y-5 shadow-2xl">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Isi Otomatis Wilayah Indonesia ke Supabase
              </h2>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Pilih file <strong>ID.txt</strong> dari komputer Anda lalu klik{' '}
                <strong>Import Indonesia</strong>. Tabel <code>countries</code>,{' '}
                <code>admin1</code>, dan <code>admin2</code> otomatis terisi dengan dedup{' '}
                <code>geoname_id</code> tanpa Service Role Key.
              </p>
            </div>
          </div>

          {/* Supabase Connection (only needs URL & Anon Public Key when not in env) */}
          {(!envUrl || !envAnonKey) && (
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                Koneksi Supabase (Anon Public Key)
              </p>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Supabase Project URL
                </label>
                <input
                  type="url"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://xxxxx.supabase.co"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-950/80 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Supabase Anon Public Key
                </label>
                <input
                  type="password"
                  value={supabaseAnonKey}
                  onChange={(e) => setSupabaseAnonKey(e.target.value)}
                  placeholder="eyJhbGciOi..."
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-950/80 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {/* Single File Selector */}
          <label className="block rounded-2xl border-2 border-dashed border-cyan-400/45 bg-slate-900/65 p-4 cursor-pointer hover:border-cyan-300 transition text-center">
            <input
              type="file"
              accept=".txt,.zip"
              multiple
              onChange={handleFilesChanged}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-2">
              {selectedFiles.length > 0 ? (
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
              ) : (
                <FileText className="w-7 h-7 text-cyan-300" />
              )}
              <span className="text-xs sm:text-sm font-bold text-white">
                {selectedFiles.length > 0
                  ? selectedFiles.map((f) => f.name).join(', ')
                  : 'Klik untuk memilih file ID.txt'}
              </span>
              <span className="text-[11px] text-slate-400">
                Bisa pilih ID.txt saja (atau sekaligus pilih admin1CodesASCII.txt &amp; admin2Codes.txt)
              </span>
            </div>
          </label>

          {/* Progress Bar */}
          {(running || progressPercent > 0) && (
            <div className="rounded-2xl border border-cyan-400/30 bg-slate-950/75 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-cyan-200 flex items-center gap-2 truncate">
                  {running ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  <span className="truncate">{progressMessage}</span>
                </span>
                <span className="font-mono font-bold text-cyan-300 shrink-0">
                  {progressPercent}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Banner + 1-click RPC SQL copy if missing */}
          {errorMsg && (
            <div className="rounded-2xl border border-rose-400/40 bg-rose-500/15 p-3.5 space-y-2.5 text-xs text-rose-100">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              {needsRpcSetup && (
                <button
                  type="button"
                  onClick={() => void handleCopyRpcSql()}
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-bold text-white flex items-center justify-center gap-1.5"
                >
                  {copiedRpcSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>
                    {copiedRpcSql
                      ? 'SQL Tersalin! Tempel & Run di Supabase SQL Editor'
                      : 'Salin SQL Izin Import (Jalankan 1x di Supabase SQL Editor)'}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Primary Single Button */}
          <button
            type="button"
            disabled={running || selectedFiles.length === 0 || !hasSupabaseCreds}
            onClick={() => void handleImportIndonesia()}
            className="w-full min-h-[50px] rounded-2xl crystal-btn text-sm font-extrabold text-slate-950 flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.99] transition"
          >
            {running ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengimpor Wilayah Indonesia...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Import Indonesia</span>
              </>
            )}
          </button>

          {/* Verified Result Counts */}
          {summary && (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Import Indonesia ke Supabase Berhasil</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-950/60 border border-white/10 p-2.5">
                  <p className="text-[10px] text-slate-400">Countries</p>
                  <p className="text-base font-extrabold text-cyan-300">
                    {summary.dbCountriesTotal.toLocaleString('id-ID')}
                  </p>
                  <p className="text-[10px] text-emerald-300">+{summary.countriesSuccess}</p>
                </div>
                <div className="rounded-xl bg-slate-950/60 border border-white/10 p-2.5">
                  <p className="text-[10px] text-slate-400">Provinsi (Admin1)</p>
                  <p className="text-base font-extrabold text-sky-300">
                    {summary.dbAdmin1Total.toLocaleString('id-ID')}
                  </p>
                  <p className="text-[10px] text-emerald-300">+{summary.admin1Success}</p>
                </div>
                <div className="rounded-xl bg-slate-950/60 border border-white/10 p-2.5">
                  <p className="text-[10px] text-slate-400">Kab/Kota (Admin2)</p>
                  <p className="text-base font-extrabold text-purple-300">
                    {summary.dbAdmin2Total.toLocaleString('id-ID')}
                  </p>
                  <p className="text-[10px] text-emerald-300">+{summary.admin2Success}</p>
                </div>
              </div>

              {summary.duplicatesSkipped > 0 && (
                <p className="text-[11px] text-slate-300 text-center">
                  {summary.duplicatesSkipped.toLocaleString('id-ID')} baris duplikat{' '}
                  <code>geoname_id</code> otomatis dilewati.
                </p>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
