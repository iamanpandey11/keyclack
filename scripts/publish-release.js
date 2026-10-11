import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')

// Read version from package.json
const pkg = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf-8'))
const version = pkg.version || '1.0.0'

const sourceExe = path.join(projectRoot, `release/${version}/KeyClack-Windows-${version}-Setup.exe`)
const releaseDir = path.join(projectRoot, 'releases/latest')
const targetExe = path.join(releaseDir, 'KeyClack-Windows-Setup.exe')

console.log(`Publishing KeyClack v${version} to ${releaseDir}...`)

if (!fs.existsSync(sourceExe)) {
  console.error(`Error: Could not find built installer at ${sourceExe}`)
  console.error('Run "npm run pack:installer" first.')
  process.exit(1)
}

fs.mkdirSync(releaseDir, { recursive: true })
fs.copyFileSync(sourceExe, targetExe)

const stats = fs.statSync(targetExe)
const sizeMb = (stats.size / (1024 * 1024)).toFixed(1)

console.log(`✓ Successfully copied installer:`)
console.log(`  Source: ${sourceExe}`)
console.log(`  Destination: ${targetExe} (${sizeMb} MB)`)
console.log(`  Release v${version} is ready to distribute!`)
