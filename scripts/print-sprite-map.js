async function printSpriteMap() {
  const sRes = await fetch('https://www.typing.com/dist/student/js/app.745.js')
  const js = await sRes.text()

  const idx = js.indexOf('{"src":["keysprite.mp3"]')
  if (idx !== -1) {
    const end = js.indexOf('}', js.indexOf('}', idx + 50) + 1)
    console.log('Sprite Map:\n', js.substring(idx, end + 1))
  }
}

printSpriteMap()
