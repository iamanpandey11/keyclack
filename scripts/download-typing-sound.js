import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function download() {
  console.log('Downloading keysprite.mp3 from typing.com...')
  const res = await fetch('https://www.typing.com/dist/student/extras/sounds/keysprite.mp3', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  })

  if (!res.ok) {
    throw new Error(`Failed to download: ${res.status} ${res.statusText}`)
  }

  const arrayBuffer = await res.arrayBuffer()
  const buf = Buffer.from(arrayBuffer)
  console.log('Downloaded size:', buf.length, 'bytes')

  const targetDir = path.resolve(__dirname, '../public/sounds/typingdotcom')
  fs.mkdirSync(targetDir, { recursive: true })
  fs.writeFileSync(path.join(targetDir, 'keysprite.mp3'), buf)
  console.log('Saved to public/sounds/typingdotcom/keysprite.mp3')
}

download().catch(console.error)
