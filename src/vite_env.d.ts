/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** GitHub Pages 정적 빌드(--mode pages)일 때 'true' */
  readonly VITE_STATIC?: string
}
