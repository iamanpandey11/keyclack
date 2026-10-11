async function run() {
  const res = await fetch('https://www.typing.com/student/typing-test/1-minute', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  })
  const html = await res.text()
  console.log('HTML length:', html.length)
  
  const scriptRegex = /<script[^>]+src=["']([^"']+)["']/g
  let match
  const scripts = []
  while ((match = scriptRegex.exec(html)) !== null) {
    scripts.push(match[1])
  }
  console.log('Scripts:', scripts)

  // Search for any sound files in HTML
  const soundRegex = /https?:[^\s"'<>]+\.(?:mp3|wav|ogg)/g
  const sounds = html.match(soundRegex) || []
  console.log('Sounds in HTML:', sounds)

  // Fetch JS bundles and search for sound files inside them
  for (const s of scripts) {
    const url = s.startsWith('http') ? s : `https://www.typing.com${s}`
    console.log('Checking script:', url)
    try {
      const sRes = await fetch(url)
      const js = await sRes.text()
      const jsSounds = js.match(/https?:[^\s"'<>]+\.(?:mp3|wav|ogg)/g) || []
      const relSounds = js.match(/["'][^"']*\.(?:mp3|wav|ogg)["']/g) || []
      if (jsSounds.length > 0 || relSounds.length > 0) {
        console.log(`Found in ${url}:`, { jsSounds, relSounds })
      }
    } catch (e) {
      console.log('Error fetching script:', e.message)
    }
  }
}

run()
