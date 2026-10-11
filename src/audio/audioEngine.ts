import { KeySoundEvent, SoundProfile, SpecialKeyType } from '../types/index'

export class AudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private bufferCache = new Map<string, AudioBuffer>()
  private activeVoices: { source: AudioBufferSourceNode; gain: GainNode }[] = []
  private maxVoices = 20
  private isMuted = false
  private volume = 0.65 // 0.0 to 1.0

  constructor() {
    this.initContext()
    this.preloadAllSounds()
  }

  private initContext(): void {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx({ latencyHint: 'interactive' })
        this.masterGain = this.ctx.createGain()
        this.masterGain.gain.value = this.volume
        this.masterGain.connect(this.ctx.destination)
      }
    } catch (err) {
      console.error('[KeyClack AudioEngine] Failed to initialize AudioContext:', err)
    }
  }

  public setVolume(volPercent: number): void {
    this.volume = Math.max(0, Math.min(100, volPercent)) / 100
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime)
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime)
    }
  }

  private cacheKey(profile: string, category: string): string {
    return `${profile}:${category}`
  }

  private async loadAndCache(key: string, url: string): Promise<AudioBuffer | null> {
    try {
      const response = await fetch(url)
      if (!response.ok) return null
      const arrayBuffer = await response.arrayBuffer()
      if (!this.ctx) return null

      const decoded = await this.ctx.decodeAudioData(arrayBuffer)
      
      // Auto-trim any leading silence > 5ms to ensure 100% instant transient attack
      const trimmed = this.trimLeadingSilence(decoded)
      this.bufferCache.set(key, trimmed)
      return trimmed
    } catch {
      return null
    }
  }

  private trimLeadingSilence(buffer: AudioBuffer): AudioBuffer {
    if (!this.ctx) return buffer

    const sampleRate = buffer.sampleRate
    const numChannels = buffer.numberOfChannels
    const chData: Float32Array[] = []
    for (let c = 0; c < numChannels; c++) {
      chData.push(buffer.getChannelData(c))
    }

    // Detect first sample where amplitude exceeds subtle noise floor
    let onsetIdx = 0
    const threshold = 0.003
    for (let i = 0; i < buffer.length; i++) {
      for (let c = 0; c < numChannels; c++) {
        if (Math.abs(chData[c][i]) > threshold) {
          onsetIdx = Math.max(0, i - Math.floor(sampleRate * 0.001)) // 1ms safety pre-roll
          break
        }
      }
      if (onsetIdx > 0) break
    }

    // If leading silence is negligible (<5ms), return original
    if (onsetIdx < Math.floor(sampleRate * 0.005)) {
      return buffer
    }

    try {
      const trimmedLength = buffer.length - onsetIdx
      const trimmed = this.ctx.createBuffer(numChannels, trimmedLength, sampleRate)
      for (let c = 0; c < numChannels; c++) {
        const outCh = trimmed.getChannelData(c)
        const inCh = chData[c]
        for (let i = 0; i < trimmedLength; i++) {
          outCh[i] = inCh[onsetIdx + i]
        }
      }
      return trimmed
    } catch {
      return buffer
    }
  }

  public async preloadAllSounds(): Promise<void> {
    const profiles: SoundProfile[] = ['blue', 'brown', 'red', 'thock', 'typingdotcom']
    const categories: SpecialKeyType[] = ['default', 'space', 'enter', 'backspace', 'tab']

    const promises: Promise<unknown>[] = []

    // Preload built-in switch profiles
    for (const p of profiles) {
      for (const c of categories) {
        promises.push(this.loadAndCache(this.cacheKey(p, c), `./sounds/${p}/${c}.wav`))
      }
    }

    // Preload shared special fallbacks
    for (const c of categories) {
      promises.push(this.loadAndCache(this.cacheKey('special', c), `./sounds/special/${c}.wav`))
    }

    // Preload OneStroke recorded switch assets (both wav and mp3)
    const loadOneStroke = async () => {
      let buf = await this.loadAndCache(this.cacheKey('onestroke', 'default'), './sounds/onestroke/default.wav')
      if (!buf) {
        buf = await this.loadAndCache(this.cacheKey('onestroke', 'default'), './sounds/oneStroke.mp3')
      }
      if (!buf) {
        buf = await this.loadAndCache(this.cacheKey('onestroke', 'default'), './sounds/onestroke/default.mp3')
      }

      if (buf) {
        // Map to all categories for OneStroke profile so space, enter, etc. resolve instantly
        for (const c of categories) {
          this.bufferCache.set(this.cacheKey('onestroke', c), buf)
        }
        this.bufferCache.set('oneStroke.mp3', buf)
        this.bufferCache.set('oneStroke.wav', buf)
      }
    }

    promises.push(loadOneStroke())

    await Promise.allSettled(promises)
    console.log(`[KeyClack AudioEngine] Preloaded ${this.bufferCache.size} zero-latency audio buffers`)
  }

  private getBufferSync(profile: SoundProfile, category: SpecialKeyType): AudioBuffer | null {
    // 1. Direct match: profile + category
    let buf = this.bufferCache.get(this.cacheKey(profile, category))
    if (buf) return buf

    // 2. Profile default
    buf = this.bufferCache.get(this.cacheKey(profile, 'default'))
    if (buf) return buf

    // 3. OneStroke special fallback
    if (profile === 'onestroke') {
      buf = this.bufferCache.get('oneStroke.wav') || this.bufferCache.get('oneStroke.mp3')
      if (buf) return buf
    }

    // 4. Shared special category fallback
    buf = this.bufferCache.get(this.cacheKey('special', category))
    if (buf) return buf

    // 5. Shared special default fallback
    buf = this.bufferCache.get(this.cacheKey('special', 'default'))
    if (buf) return buf

    return null
  }

  /**
   * 100% Synchronous zero-latency playback triggered on keydown event
   */
  public play(event: KeySoundEvent): void {
    if (this.isMuted || event.profile === 'silent') return

    if (!this.ctx || !this.masterGain) {
      this.initContext()
      if (!this.ctx || !this.masterGain) return
    }

    // Resume non-blocking if suspended
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }

    const buffer = this.getBufferSync(event.profile, event.category)
    if (buffer) {
      this.playBuffer(buffer, event.pitch, event.gain)
    } else {
      this.playSyntheticFallback(event)
    }
  }

  private playBuffer(buffer: AudioBuffer, pitch = 1.0, gain = 1.0): void {
    if (!this.ctx || !this.masterGain) return

    // Voice management: Steal oldest voice if capacity reached
    if (this.activeVoices.length >= this.maxVoices) {
      const oldest = this.activeVoices.shift()
      if (oldest) {
        try {
          oldest.source.stop()
          oldest.gain.disconnect()
        } catch {
          // ignore
        }
      }
    }

    const now = this.ctx.currentTime
    const source = this.ctx.createBufferSource()
    const voiceGain = this.ctx.createGain()

    source.buffer = buffer
    source.playbackRate.value = Math.max(0.5, Math.min(2.0, pitch))

    voiceGain.gain.setValueAtTime(Math.max(0.1, Math.min(2.0, gain)), now)

    source.connect(voiceGain)
    voiceGain.connect(this.masterGain)

    const voiceEntry = { source, gain: voiceGain }
    this.activeVoices.push(voiceEntry)

    source.onended = () => {
      try {
        source.disconnect()
        voiceGain.disconnect()
      } catch {
        // ignore
      }
      const idx = this.activeVoices.indexOf(voiceEntry)
      if (idx !== -1) {
        this.activeVoices.splice(idx, 1)
      }
    }

    source.start(now)
  }

  private playSyntheticFallback(event: KeySoundEvent): void {
    if (!this.ctx || !this.masterGain) return

    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const tone = this.ctx.createGain()

      const baseFreq = event.profile === 'thock' ? 320 : event.profile === 'brown' ? 750 : 1400
      const duration = event.category === 'space' ? 0.07 : 0.035

      osc.type = 'triangle'
      osc.frequency.setValueAtTime(baseFreq * event.pitch, now)
      osc.frequency.exponentialRampToValueAtTime(180, now + duration * 0.7)

      tone.gain.setValueAtTime(0.001, now)
      tone.gain.exponentialRampToValueAtTime(0.4 * event.gain, now + 0.002)
      tone.gain.exponentialRampToValueAtTime(0.0001, now + duration)

      osc.connect(tone)
      tone.connect(this.masterGain)

      osc.start(now)
      osc.stop(now + duration + 0.01)

      osc.onended = () => {
        try {
          osc.disconnect()
          tone.disconnect()
        } catch {
          // ignore
        }
      }
    } catch {
      // ignore
    }
  }

  public testSound(profile: SoundProfile, category: SpecialKeyType = 'default'): void {
    this.play({
      profile,
      category,
      pitch: 1.0,
      gain: 1.0,
    })
  }

  public destroy(): void {
    for (const v of this.activeVoices) {
      try {
        v.source.stop()
        v.gain.disconnect()
      } catch {
        // ignore
      }
    }
    this.activeVoices = []
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close()
    }
  }
}

// Global audio engine singleton
export const globalAudioEngine = new AudioEngine()
