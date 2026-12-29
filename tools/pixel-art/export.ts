// 도안을 pixelize.py 가 읽을 JSON 으로 내보낸다: node export.ts <out.json>
import { writeFileSync } from 'node:fs'
import { FURNITURE, ICONS, SPRITES } from './vectors.ts'

writeFileSync(process.argv[2], JSON.stringify({ sprites: SPRITES, icons: ICONS, furniture: FURNITURE }))
