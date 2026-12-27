import fs from 'node:fs'
import { openDatabase } from './db.js'
import { defaultDbFile } from './platform/node.js'

const file = defaultDbFile()
for (const f of [file, `${file}-wal`, `${file}-shm`]) fs.rmSync(f, { force: true })
openDatabase(file).close()
console.log('데이터베이스를 초기화했어요.')
