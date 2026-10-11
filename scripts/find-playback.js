async function findPlayback() {
  const sRes = await fetch('https://www.typing.com/dist/student/js/app.745.js')
  const js = await sRes.text()

  let pos = 0
  while (true) {
    const idx = js.indexOf('keysprite.mp3', pos)
    if (idx === -1) break
    console.log(`--- Match at ${idx} ---`)
    console.log(js.substring(Math.max(0, idx - 100), Math.min(js.length, idx + 800)))
    pos = idx + 1
  }
}

findPlayback()
