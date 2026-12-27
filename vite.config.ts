import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** 개발 서버 안에서 SQL 백엔드(/api/v1)를 함께 띄운다. `npm run dev` 하나로 화면과 API가 모두 열린다. */
function sandeulApi(): Plugin {
  return {
    name: 'sandeul-sql-api',
    async configureServer(server) {
      // @ts-expect-error 서버 코드는 의존성 없는 .js다
      const { createApi, apiMiddleware } = await import('./server/api.js')
      server.middlewares.use(apiMiddleware(createApi()))
    },
  }
}

/**
 * --mode pages: GitHub Pages용 정적 빌드(npm run build:pages).
 *  상대 경로(base './')라 어느 하위 폴더에 올려도 되고, API는 서비스 워커(browser/service-worker.js)가 브라우저 안에서 처리한다.
 *  출력 폴더는 PAGES_OUT(기본 dist-pages).
 */
export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  return {
    plugins: pages ? [react()] : [react(), sandeulApi()],
    base: pages ? './' : '/',
    define: { 'import.meta.env.VITE_STATIC': JSON.stringify(pages ? 'true' : 'false') },
    build: pages ? { outDir: process.env.PAGES_OUT ?? 'dist-pages', emptyOutDir: true } : {},
    server: { host: '127.0.0.1', port: 3200 },
    preview: { host: '127.0.0.1', port: pages ? 4173 : 3200 },
  }
})
