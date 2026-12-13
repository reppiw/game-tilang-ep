/**
 * Audio for the checkpoint game.
 *
 * Put your own sound files in  public/audio/  (see PANDUAN_SUARA.md). Supported: mp3, ogg, wav.
 * Anything without a file falls back to a built-in synthesized sound (effects) or to the
 * browser's text-to-speech (rider voices), so the game is never silent while you collect files.
 */

const BASE = import.meta.env.BASE_URL ?? '/'
const EXTS = ['mp3', 'ogg', 'wav']

/** Sound effects. `name` = file name without extension, inside public/audio/ */
export const SFX = {
  'stnk-buka': { name: 'stnk-buka', volume: 0.9 },
  stempel: { name: 'stempel', volume: 0.9 },
  benar: { name: 'benar', volume: 0.7 },
  salah: { name: 'salah', volume: 0.7 },
  'motor-datang': { name: 'motor-datang', volume: 0.55 },
  'motor-berhenti': { name: 'motor-berhenti', volume: 0.6 },
  'motor-pergi': { name: 'motor-pergi', volume: 0.55 },
  kereta: { name: 'kereta', volume: 0.5 },
}

const AMBIENT_FILE = 'suasana' // optional looping road ambience
const TRAIN_MIN_MS = 28000
const TRAIN_MAX_MS = 55000

class AudioManager {
  constructor() {
    this.ctx = null
    this.muted = false
    this.volume = 0.8
    this.urlCache = new Map() // base name -> url | null (missing)
    this.ambientEl = null
    this.trainTimer = null
    this.currentVoice = null
    this.speakToken = 0
  }

  /** Must be called from a user gesture (e.g. the Start button). */
  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (Ctx) this.ctx = new Ctx()
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {})
  }

  setMuted(m) {
    this.muted = m
    if (m) {
      this.stopSpeaking()
      if (this.ambientEl) this.ambientEl.pause()
    } else if (this.ambientEl) {
      this.ambientEl.play().catch(() => {})
    }
  }

  setVolume(v) {
    this.volume = Math.min(1, Math.max(0, v))
    if (this.ambientEl) this.ambientEl.volume = this.volume * 0.25
  }

  /** Finds the first existing file for `folderAndName` (tries mp3, ogg, wav). */
  async resolve(folderAndName) {
    if (this.urlCache.has(folderAndName)) return this.urlCache.get(folderAndName)
    for (const ext of EXTS) {
      const url = `${BASE}audio/${folderAndName}.${ext}`
      try {
        const res = await fetch(url, { method: 'HEAD' })
        const type = res.headers.get('content-type') ?? ''
        if (res.ok && !type.includes('text/html')) {
          this.urlCache.set(folderAndName, url)
          return url
        }
      } catch {
        // ignore, try next extension
      }
    }
    this.urlCache.set(folderAndName, null)
    return null
  }

  async playUrl(url, volume, { loop = false } = {}) {
    const el = new Audio(url)
    el.volume = Math.min(1, volume * this.volume)
    el.loop = loop
    try {
      await el.play()
      return el
    } catch {
      return null
    }
  }

  /** Play a sound effect by id (see SFX). */
  async play(id) {
    if (this.muted) return
    const def = SFX[id]
    if (!def) return
    const url = await this.resolve(def.name)
    if (this.muted) return
    if (url) {
      const el = await this.playUrl(url, def.volume)
      if (el) return
    }
    this.synth(id)
  }

  /**
   * Rider speech. Uses public/audio/suara/<line.id>.mp3 if present, otherwise text-to-speech.
   * Resolves when the line has finished, so the caller can stop the mouth animation.
   */
  async speak(line, { gender = 'L' } = {}) {
    this.stopSpeaking()
    if (this.muted) return
    const token = this.speakToken
    const url = await this.resolve(`suara/${line.id}`)
    if (token !== this.speakToken || this.muted) return

    if (url) {
      const el = await this.playUrl(url, 1)
      if (el) {
        this.currentVoice = el
        await new Promise((done) => {
          el.addEventListener('ended', done, { once: true })
          el.addEventListener('pause', done, { once: true })
          el.addEventListener('error', done, { once: true })
        })
        if (this.currentVoice === el) this.currentVoice = null
        return
      }
    }

    if ('speechSynthesis' in window) {
      await new Promise((done) => {
        const u = new SpeechSynthesisUtterance(line.text)
        u.lang = 'id-ID'
        const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('id'))
        if (voice) u.voice = voice
        u.pitch = gender === 'P' ? 1.35 : 0.85
        u.rate = 1.02
        u.volume = this.volume
        u.onend = done
        u.onerror = done
        window.speechSynthesis.speak(u)
      })
      return
    }
    // No audio of any kind: keep the bubble/mouth going for a natural reading time.
    await new Promise((done) => setTimeout(done, Math.max(1200, line.text.length * 55)))
  }

  stopSpeaking() {
    this.speakToken += 1
    if (this.currentVoice) {
      this.currentVoice.pause()
      this.currentVoice = null
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }

  /** Looping road ambience (optional file) + a train passing every 30-55 s. */
  async startAmbient() {
    this.stopAmbient()
    const url = await this.resolve(AMBIENT_FILE)
    if (url && !this.muted) {
      this.ambientEl = await this.playUrl(url, 0.25, { loop: true })
    }
    const scheduleTrain = () => {
      const delay = TRAIN_MIN_MS + Math.random() * (TRAIN_MAX_MS - TRAIN_MIN_MS)
      this.trainTimer = window.setTimeout(() => {
        this.play('kereta')
        scheduleTrain()
      }, delay)
    }
    scheduleTrain()
  }

  stopAmbient() {
    if (this.trainTimer) window.clearTimeout(this.trainTimer)
    this.trainTimer = null
    if (this.ambientEl) {
      this.ambientEl.pause()
      this.ambientEl = null
    }
  }

  // ---------- built-in fallback sounds (WebAudio) ----------

  noiseBuffer(seconds) {
    const ctx = this.ctx
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1
    return buf
  }

  tone({ freq, freq2 = freq, start = 0, dur = 0.2, type = 'sine', gain = 0.25 }) {
    const ctx = this.ctx
    const t0 = ctx.currentTime + start
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    osc.frequency.linearRampToValueAtTime(freq2, t0 + dur)
    g.gain.setValueAtTime(0, t0)
    g.gain.linearRampToValueAtTime(gain * this.volume, t0 + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(g).connect(ctx.destination)
    osc.start(t0)
    osc.stop(t0 + dur + 0.05)
  }

  noise({ start = 0, dur = 0.3, freq = 1500, q = 0.8, gain = 0.3, type = 'bandpass' }) {
    const ctx = this.ctx
    const t0 = ctx.currentTime + start
    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuffer(dur)
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = freq
    filter.Q.value = q
    const g = ctx.createGain()
    g.gain.setValueAtTime(gain * this.volume, t0)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    src.connect(filter).connect(g).connect(ctx.destination)
    src.start(t0)
  }

  synth(id) {
    if (!this.ctx || this.muted) return
    switch (id) {
      case 'stnk-buka': // paper rustle
        this.noise({ dur: 0.14, freq: 4200, q: 0.6, gain: 0.35 })
        this.noise({ start: 0.12, dur: 0.22, freq: 3000, q: 0.5, gain: 0.3 })
        break
      case 'stempel': // heavy thump
        this.tone({ freq: 140, freq2: 45, dur: 0.22, gain: 0.7 })
        this.noise({ dur: 0.1, freq: 600, gain: 0.4, type: 'lowpass' })
        break
      case 'benar':
        this.tone({ freq: 660, dur: 0.14, gain: 0.25 })
        this.tone({ freq: 990, start: 0.12, dur: 0.22, gain: 0.25 })
        break
      case 'salah':
        this.tone({ freq: 190, freq2: 140, dur: 0.38, type: 'sawtooth', gain: 0.22 })
        break
      case 'motor-datang':
        this.tone({ freq: 70, freq2: 110, dur: 1.2, type: 'sawtooth', gain: 0.1 })
        this.noise({ dur: 1.2, freq: 220, gain: 0.12, type: 'lowpass' })
        break
      case 'motor-berhenti':
        this.tone({ freq: 90, freq2: 40, dur: 0.7, type: 'sawtooth', gain: 0.1 })
        break
      case 'motor-pergi':
        this.tone({ freq: 80, freq2: 190, dur: 1.4, type: 'sawtooth', gain: 0.12 })
        this.noise({ dur: 1.4, freq: 300, gain: 0.1, type: 'lowpass' })
        break
      case 'kereta': // low rumble + two-tone horn
        this.noise({ dur: 5, freq: 160, gain: 0.35, type: 'lowpass' })
        this.tone({ freq: 392, dur: 1.4, type: 'square', gain: 0.06 })
        this.tone({ freq: 494, dur: 1.4, type: 'square', gain: 0.06 })
        break
      default:
        break
    }
  }
}

export const audio = new AudioManager()
