import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUTPUT_DIR = path.resolve(__dirname, '../public/sounds')

const SAMPLE_RATE = 44100

function createWavBuffer(samples, sampleRate = SAMPLE_RATE) {
  const numChannels = 1
  const bitsPerSample = 16
  const bytesPerSample = bitsPerSample / 8
  const blockAlign = numChannels * bytesPerSample
  const byteRate = sampleRate * blockAlign
  const dataSize = samples.length * bytesPerSample
  const buffer = Buffer.alloc(44 + dataSize)

  // RIFF header
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8)

  // fmt subchunk
  buffer.write('fmt ', 12)
  buffer.writeUInt32LE(16, 16) // Subchunk1Size (16 for PCM)
  buffer.writeUInt16LE(1, 20)  // AudioFormat (1 for PCM)
  buffer.writeUInt16LE(numChannels, 22)
  buffer.writeUInt32LE(sampleRate, 24)
  buffer.writeUInt32LE(byteRate, 28)
  buffer.writeUInt16LE(blockAlign, 32)
  buffer.writeUInt16LE(bitsPerSample, 34)

  // data subchunk
  buffer.write('data', 36)
  buffer.writeUInt32LE(dataSize, 40)

  // Write 16-bit PCM samples
  let offset = 44
  for (let i = 0; i < samples.length; i++) {
    let s = Math.max(-1, Math.min(1, samples[i]))
    const val = s < 0 ? s * 0x8000 : s * 0x7FFF
    buffer.writeInt16LE(Math.round(val), offset)
    offset += 2
  }

  return buffer
}

function noise() {
  return Math.random() * 2 - 1
}

function synthesizeSound(config) {
  const duration = config.duration || 0.06 // seconds
  const totalSamples = Math.floor(SAMPLE_RATE * duration)
  const samples = new Float32Array(totalSamples)

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE
    let sample = 0

    // Component 1: Initial sharp click / tick (metal snap or contact)
    if (config.clickAmp && t < (config.clickDuration || 0.015)) {
      const clickDecay = Math.exp(-t * (config.clickDecay || 400))
      const clickOsc = Math.sin(2 * Math.PI * config.clickFreq * t) +
        0.5 * Math.sin(2 * Math.PI * config.clickFreq * 1.6 * t)
      const clickNoise = noise() * 0.4
      sample += (clickOsc + clickNoise) * clickDecay * config.clickAmp
    }

    // Component 2: Bottom-out impact clack (keycap & stem hitting housing)
    if (config.clackAmp) {
      const clackDelay = config.clackDelay || 0.002
      if (t >= clackDelay) {
        const tClack = t - clackDelay
        const clackDecay = Math.exp(-tClack * (config.clackDecay || 120))
        const bodyOsc = Math.sin(2 * Math.PI * config.bodyFreq * tClack) +
          0.4 * Math.sin(2 * Math.PI * config.bodyFreq * 2.1 * tClack) +
          0.2 * Math.sin(2 * Math.PI * config.bodyFreq * 0.5 * tClack)
        const bodyNoise = noise() * (config.noiseRatio || 0.2)
        sample += (bodyOsc + bodyNoise) * clackDecay * config.clackAmp
      }
    }

    // Component 3: Resonant keycap acoustic body (deeper hollow tone)
    if (config.resonanceAmp) {
      const resDecay = Math.exp(-t * (config.resDecay || 80))
      const resOsc = Math.sin(2 * Math.PI * config.resFreq * t)
      sample += resOsc * resDecay * config.resonanceAmp
    }

    // Master envelope to avoid any pop or click at end
    const tailFade = Math.min(1, (duration - t) / 0.005)
    sample *= Math.max(0, tailFade)

    samples[i] = sample
  }

  // Normalize
  let max = 0
  for (let i = 0; i < totalSamples; i++) {
    if (Math.abs(samples[i]) > max) max = Math.abs(samples[i])
  }
  if (max > 0) {
    const scale = (config.gain || 0.85) / max
    for (let i = 0; i < totalSamples; i++) {
      samples[i] *= scale
    }
  }

  return samples
}

const PROFILES = {
  blue: {
    default: {
      duration: 0.055,
      clickFreq: 3300,
      clickAmp: 0.7,
      clickDecay: 500,
      bodyFreq: 650,
      clackAmp: 0.5,
      clackDecay: 130,
      resonanceAmp: 0.2,
      resFreq: 420,
      resDecay: 90,
      gain: 0.88,
    },
    space: {
      duration: 0.09,
      clickFreq: 3100,
      clickAmp: 0.5,
      clickDecay: 350,
      bodyFreq: 260,
      clackAmp: 0.8,
      clackDecay: 70,
      resonanceAmp: 0.45,
      resFreq: 190,
      resDecay: 45,
      noiseRatio: 0.35,
      gain: 0.95,
    },
    enter: {
      duration: 0.07,
      clickFreq: 3200,
      clickAmp: 0.65,
      clickDecay: 400,
      bodyFreq: 420,
      clackAmp: 0.65,
      clackDecay: 100,
      resonanceAmp: 0.3,
      resFreq: 310,
      resDecay: 60,
      gain: 0.90,
    },
    backspace: {
      duration: 0.06,
      clickFreq: 3400,
      clickAmp: 0.7,
      clickDecay: 450,
      bodyFreq: 480,
      clackAmp: 0.6,
      clackDecay: 110,
      resonanceAmp: 0.25,
      resFreq: 360,
      resDecay: 70,
      gain: 0.88,
    },
    tab: {
      duration: 0.055,
      clickFreq: 3350,
      clickAmp: 0.68,
      clickDecay: 480,
      bodyFreq: 520,
      clackAmp: 0.55,
      clackDecay: 120,
      resonanceAmp: 0.2,
      resFreq: 390,
      resDecay: 80,
      gain: 0.86,
    },
  },
  brown: {
    default: {
      duration: 0.05,
      clickFreq: 1400,
      clickAmp: 0.25,
      clickDecay: 280,
      bodyFreq: 780,
      clackAmp: 0.65,
      clackDecay: 120,
      resonanceAmp: 0.2,
      resFreq: 520,
      resDecay: 85,
      noiseRatio: 0.25,
      gain: 0.82,
    },
    space: {
      duration: 0.085,
      clickFreq: 1100,
      clickAmp: 0.2,
      clickDecay: 200,
      bodyFreq: 290,
      clackAmp: 0.8,
      clackDecay: 65,
      resonanceAmp: 0.4,
      resFreq: 210,
      resDecay: 40,
      noiseRatio: 0.3,
      gain: 0.90,
    },
    enter: {
      duration: 0.065,
      clickFreq: 1250,
      clickAmp: 0.22,
      clickDecay: 240,
      bodyFreq: 480,
      clackAmp: 0.7,
      clackDecay: 90,
      resonanceAmp: 0.25,
      resFreq: 340,
      resDecay: 55,
      gain: 0.84,
    },
    backspace: {
      duration: 0.055,
      clickFreq: 1350,
      clickAmp: 0.24,
      clickDecay: 260,
      bodyFreq: 560,
      clackAmp: 0.65,
      clackDecay: 105,
      resonanceAmp: 0.2,
      resFreq: 400,
      resDecay: 70,
      gain: 0.82,
    },
    tab: {
      duration: 0.05,
      clickFreq: 1300,
      clickAmp: 0.22,
      clickDecay: 270,
      bodyFreq: 620,
      clackAmp: 0.62,
      clackDecay: 115,
      resonanceAmp: 0.18,
      resFreq: 440,
      resDecay: 75,
      gain: 0.80,
    },
  },
  red: {
    default: {
      duration: 0.045,
      clickAmp: 0.1,
      clickFreq: 1800,
      clickDecay: 350,
      bodyFreq: 640,
      clackAmp: 0.6,
      clackDecay: 140,
      resonanceAmp: 0.18,
      resFreq: 460,
      resDecay: 95,
      noiseRatio: 0.18,
      gain: 0.78,
    },
    space: {
      duration: 0.08,
      clickAmp: 0.1,
      clickFreq: 1400,
      clickDecay: 250,
      bodyFreq: 280,
      clackAmp: 0.75,
      clackDecay: 70,
      resonanceAmp: 0.35,
      resFreq: 200,
      resDecay: 45,
      noiseRatio: 0.25,
      gain: 0.88,
    },
    enter: {
      duration: 0.06,
      clickAmp: 0.1,
      clickFreq: 1600,
      clickDecay: 300,
      bodyFreq: 440,
      clackAmp: 0.65,
      clackDecay: 100,
      resonanceAmp: 0.22,
      resFreq: 330,
      resDecay: 60,
      gain: 0.82,
    },
    backspace: {
      duration: 0.05,
      clickAmp: 0.1,
      clickFreq: 1700,
      clickDecay: 320,
      bodyFreq: 520,
      clackAmp: 0.62,
      clackDecay: 115,
      resonanceAmp: 0.18,
      resFreq: 380,
      resDecay: 75,
      gain: 0.80,
    },
    tab: {
      duration: 0.045,
      clickAmp: 0.1,
      clickFreq: 1750,
      clickDecay: 340,
      bodyFreq: 580,
      clackAmp: 0.58,
      clackDecay: 125,
      resonanceAmp: 0.15,
      resFreq: 420,
      resDecay: 85,
      gain: 0.78,
    },
  },
  thock: {
    default: {
      duration: 0.075,
      clickAmp: 0.08,
      clickFreq: 900,
      clickDecay: 200,
      bodyFreq: 340,
      clackAmp: 0.85,
      clackDecay: 75,
      resonanceAmp: 0.4,
      resFreq: 240,
      resDecay: 45,
      noiseRatio: 0.12,
      gain: 0.92,
    },
    space: {
      duration: 0.11,
      clickAmp: 0.05,
      clickFreq: 750,
      clickDecay: 160,
      bodyFreq: 180,
      clackAmp: 0.95,
      clackDecay: 48,
      resonanceAmp: 0.6,
      resFreq: 135,
      resDecay: 28,
      noiseRatio: 0.18,
      gain: 0.96,
    },
    enter: {
      duration: 0.085,
      clickAmp: 0.06,
      clickFreq: 820,
      clickDecay: 180,
      bodyFreq: 260,
      clackAmp: 0.88,
      clackDecay: 60,
      resonanceAmp: 0.45,
      resFreq: 195,
      resDecay: 38,
      gain: 0.94,
    },
    backspace: {
      duration: 0.075,
      clickAmp: 0.07,
      clickFreq: 880,
      clickDecay: 190,
      bodyFreq: 300,
      clackAmp: 0.84,
      clackDecay: 68,
      resonanceAmp: 0.38,
      resFreq: 220,
      resDecay: 42,
      gain: 0.92,
    },
    tab: {
      duration: 0.07,
      clickAmp: 0.07,
      clickFreq: 890,
      clickDecay: 200,
      bodyFreq: 320,
      clackAmp: 0.82,
      clackDecay: 72,
      resonanceAmp: 0.35,
      resFreq: 235,
      resDecay: 44,
      gain: 0.90,
    },
  },
}

// Generate shared special fallbacks
const SPECIAL_FALLBACKS = {
  space: PROFILES.thock.space,
  enter: PROFILES.blue.enter,
  backspace: PROFILES.blue.backspace,
  tab: PROFILES.brown.tab,
  default: PROFILES.blue.default,
}

function generate() {
  console.log('Generating authentic sound assets for KeyClack...')

  for (const [profile, keys] of Object.entries(PROFILES)) {
    const dir = path.join(OUTPUT_DIR, profile)
    fs.mkdirSync(dir, { recursive: true })

    for (const [key, cfg] of Object.entries(keys)) {
      const samples = synthesizeSound(cfg)
      const buf = createWavBuffer(samples)
      const filePath = path.join(dir, `${key}.wav`)
      fs.writeFileSync(filePath, buf)
      console.log(`✓ Generated ${profile}/${key}.wav (${buf.length} bytes)`)
    }
  }

  const specialDir = path.join(OUTPUT_DIR, 'special')
  fs.mkdirSync(specialDir, { recursive: true })
  for (const [key, cfg] of Object.entries(SPECIAL_FALLBACKS)) {
    const samples = synthesizeSound(cfg)
    const buf = createWavBuffer(samples)
    const filePath = path.join(specialDir, `${key}.wav`)
    fs.writeFileSync(filePath, buf)
    console.log(`✓ Generated special/${key}.wav (${buf.length} bytes)`)
  }

  console.log('All sound assets generated successfully!')
}

generate()
