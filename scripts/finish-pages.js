/** Pages 빌드 마무리: sql.js의 WebAssembly 파일을 복사하고, Jekyll 처리를 끈다(.nojekyll). */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const out = path.resolve(process.env.PAGES_OUT ?? 'dist-pages')
const require = createRequire(import.meta.url)
const wasmName = 'sql-wasm-browser.wasm'
const wasm = path.join(path.dirname(require.resolve('sql.js')), wasmName)
fs.copyFileSync(wasm, path.join(out, wasmName))
fs.writeFileSync(path.join(out, '.nojekyll'), '')
for (const f of ['index.html', 'sw.js', wasmName]) if (!fs.existsSync(path.join(out, f))) throw new Error(`${f}가 없어요`)

const size = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0)
console.log(`\n정적 사이트를 만들었어요: ${path.relative(process.cwd(), out) || '.'} (${(size(out) / 1048576).toFixed(1)}MB)`)
console.log('이 폴더의 내용을 GitHub Pages 저장소의 아무 하위 폴더에 그대로 올리면 됩니다.')
console.log('미리 보기: npm run preview:pages')
