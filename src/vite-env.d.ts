/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_LIVE_RTMP_INGEST_URL?: string;
  readonly VITE_FONNTE_TOKEN?: string;
  readonly VITE_DEEPL_API_KEY?: string;
  readonly VITE_TRANSLATOR_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
