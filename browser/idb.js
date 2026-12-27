/** IndexedDB 한 칸짜리 저장소: 서비스 워커가 DB 바이트 · 쿠키 · 서명 키를 저장한다 */
const DB = 'sandeul'
const STORE = 'state'
function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
async function tx(mode, fn) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode)
    const r = fn(t.objectStore(STORE))
    t.oncomplete = () => (db.close(), resolve(r?.result))
    t.onerror = () => (db.close(), reject(t.error))
  })
}
export const idbGet = (key) => tx('readonly', (s) => s.get(key))
export const idbSet = (key, value) => tx('readwrite', (s) => s.put(value, key))
export const idbDelete = (key) => tx('readwrite', (s) => s.delete(key))
