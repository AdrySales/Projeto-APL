/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Endereço do site público (links "Ver site"). */
  readonly VITE_PUBLIC_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
