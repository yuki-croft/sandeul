import { defineConfig } from 'vite'

/**
 * GitHub Pages 정적 사이트의 서비스 워커(browser/service-worker.js)를 한 파일(sw.js)로 묶는다.
 * #platform은 브라우저 조건으로 browser/platform.js가 되고, SQL · 사전 파일은 ?raw로 문자열이 되어 함께 들어간다.
 */
export default defineConfig({
  publicDir: false,
  resolve: { conditions: ['browser', 'module', 'production'] },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: process.env.PAGES_OUT ?? 'dist-pages',
    emptyOutDir: false,
    target: 'es2022',
    lib: { entry: 'browser/service-worker.js', formats: ['iife'], name: 'SandeulServiceWorker', fileName: () => 'sw.js' },
  },
})
