const { app, BrowserWindow } = require('electron')
const fs = require('fs')
const path = require('path')

const SPRITE_MAP = {
  default: [750, 334],
  default_alt: [1584, 315],
  backspace: [5628, 307],
  tab: [6435, 302],
  enter: [7237, 313],
  modifier: [8050, 343],
  space: [9682, 343],
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: true, contextIsolation: false } })
  await win.loadURL('about:blank')

  const filePath = path.join(__dirname, '../public/sounds/typingdotcom/keysprite.mp3')
  const fileBuf = fs.readFileSync(filePath)
  const base64 = fileBuf.toString('base64')

  const slices = await win.webContents.executeJavaScript(`
    new Promise((resolve) => {
      const ctx = new AudioContext()
      const binary = atob("${base64}")
      const len = binary.length
      const bytes = new Uint8Array(len)
      for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i)

      ctx.decodeAudioData(bytes.buffer, (audioBuf) => {
        const sampleRate = audioBuf.sampleRate
        const ch = audioBuf.getChannelData(0)
        const spriteMap = ${JSON.stringify(SPRITE_MAP)}
        const result = {}

        for (const [name, [offsetMs, durationMs]] of Object.entries(spriteMap)) {
          const startSample = Math.floor((offsetMs / 1000) * sampleRate)
          const numSamples = Math.floor((durationMs / 1000) * sampleRate)
          
          // Slice
          const slice = ch.slice(startSample, startSample + numSamples)

          // Find exact transient onset within the first 50ms of slice
          let onset = 0
          for (let i = 0; i < Math.min(slice.length, Math.floor(sampleRate * 0.05)); i++) {
            if (Math.abs(slice[i]) > 0.003) {
              onset = Math.max(0, i - Math.floor(sampleRate * 0.001)) // 1ms pre-roll
              break
            }
          }

          const trimmed = slice.slice(onset)
          const trimmedLen = trimmed.length

          // WAV encoding
          const wavBuffer = new ArrayBuffer(44 + trimmedLen * 2)
          const view = new DataView(wavBuffer)
          function writeStr(off, s) {
            for (let j = 0; j < s.length; j++) view.setUint8(off + j, s.charCodeAt(j))
          }

          writeStr(0, 'RIFF')
          view.setUint32(4, 36 + trimmedLen * 2, true)
          writeStr(8, 'WAVE')
          writeStr(12, 'fmt ')
          view.setUint32(16, 16, true)
          view.setUint16(20, 1, true) // PCM
          view.setUint16(22, 1, true) // Mono
          view.setUint32(24, sampleRate, true)
          view.setUint32(28, sampleRate * 2, true)
          view.setUint16(32, 2, true)
          view.setUint16(34, 16, true)
          writeStr(36, 'data')
          view.setUint32(40, trimmedLen * 2, true)

          let off = 44
          for (let j = 0; j < trimmedLen; j++) {
            let s = Math.max(-1, Math.min(1, trimmed[j]))
            let v = s < 0 ? s * 0x8000 : s * 0x7FFF
            view.setInt16(off, Math.round(v), true)
            off += 2
          }

          const u8 = new Uint8Array(wavBuffer)
          let bStr = ''
          for (let j = 0; j < u8.length; j++) bStr += String.fromCharCode(u8[j])
          result[name] = btoa(bStr)
        }

        resolve(result)
      })
    })
  `)

  const outDir = path.join(__dirname, '../public/sounds/typingdotcom')
  for (const [name, b64] of Object.entries(slices)) {
    const buf = Buffer.from(b64, 'base64')
    const outPath = path.join(outDir, `${name}.wav`)
    fs.writeFileSync(outPath, buf)
    console.log(`Saved ${name}.wav (${buf.length} bytes)`)
  }

  app.quit()
})
