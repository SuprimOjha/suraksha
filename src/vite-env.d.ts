/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  /** Preferred current key name. */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  /** Backward-compatible name for the legacy Supabase anon key. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
