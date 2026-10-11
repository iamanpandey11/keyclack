async function inspect() {
  const sRes = await fetch('https://www.typing.com/dist/student/js/app.745.js')
  const js = await sRes.text()

  const idx = js.indexOf('keysprite')
  if (idx !== -1) {
    console.log('Snippet around keysprite:\n', js.substring(Math.max(0, idx - 300), Math.min(js.length, idx + 600)))
  }

  // Also check if there are other sounds
  const soundMatches = js.match(/\/dist\/student\/extras\/sounds\/[a-zA-Z0-9_\-.]+/g)
  console.log('Unique sound paths:', [...new Set(soundMatches)])
}

inspect()
