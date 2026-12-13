/**
 * Audio game pos pemeriksaan (Web Audio). Semua file ada di public/audio/ (lihat PANDUAN_SUARA.md).
 */

const BASE = import.meta.env.BASE_URL ?? '/'

/** volume = pengali gain, offset = detik hening di awal file yang dilewati. */
export const SFX = {
  'suasana-utama': { file: 'suasana-utama', volume: 0.9 },
  suasana: { file: 'suasana', volume: 0.45 },
  buku: { file: 'buku', volume: 6, offset: 0.72 },
  blip: { file: 'blip', volume: 2.2 },
  'kereta-1': { file: 'kereta-1', volume: 0.3 },
  'kereta-2': { file: 'kereta-2', volume: 0.5 },
  'kereta-3': { file: 'kereta-3', volume: 0.5 },
  stnk: { file: 'stnk', volume: 1.4, offset: 0.25 },
  stempel: { file: 'stempel', volume: 1 },
  benar: { file: 'benar', volume: 0.6 },
  salah: { file: 'salah', volume: 0.6 },
  'motor-160': { file: 'motor-160', volume: 0.55, offset: 0.55 },
  'motor-200': { file: 'motor-200', volume: 0.55 },
}

const TRAINS = ['kereta-1', 'kereta-2', 'kereta-3']
const TRAIN_FIRST_MS = [10000, 25000] // jeda kereta pertama
const TRAIN_GAP_MS = [28000, 55000] // jeda setelah kereta sebelumnya selesai
const AMBIENCE_ORDER = ['suasana-utama', 'suasana'] // diputar bergantian
const AMBIENCE_CROSSFADE_S = 2
const CHARS_PER_SECOND = 32

const between = ([min, max]) => min + Math.random() * (max - min)

class AudioManager {
  constructor() {
    this.ctx = null
    this.master = null
    this.muted = false
    this.volume = 0.8
    this.buffers = new Map() // id -> Promise<AudioBuffer | null>
    this.ambient = null
    this.ambientTimer = null
    this.train = null
    this.trainTimer = null
    this.lastTrain = null
    this.session = 0
    this.motors = new Map() // vehicleId -> { source, gain, cancelled }
    this.speech = null
  }

  /** Harus dipanggil dari aksi pengguna (tombol Mulai Shift). */
  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (!Ctx) return
      this.ctx = new Ctx()
      this.master = this.ctx.createGain()
      this.master.gain.value = this.muted ? 0 : this.volume
      this.master.connect(this.ctx.destination)
      Object.keys(SFX).forEach((id) => this.load(id))
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
  }

  setMuted(m) {
    this.muted = m
    if (this.master) this.master.gain.value = m ? 0 : this.volume
  }

  setVolume(v) {
    this.volume = Math.min(1, Math.max(0, v))
    this.setMuted(this.muted)
  }

  load(id) {
    if (!this.ctx) return Promise.resolve(null)
    if (!this.buffers.has(id)) {
      const job = fetch(`${BASE}audio/${SFX[id].file}.mp3`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          return res.arrayBuffer()
        })
        .then((data) => this.ctx.decodeAudioData(data))
        .catch((err) => {
          console.warn(`Suara "${id}" gagal dimuat`, err)
          this.buffers.delete(id)
          return null
        })
      this.buffers.set(id, job)
    }
    return this.buffers.get(id)
  }

  start(buffer, { volume = 1, offset = 0, loop = false, rate = 1 } = {}) {
    const source = this.ctx.createBufferSource()
    const gain = this.ctx.createGain()
    source.buffer = buffer
    source.loop = loop
    source.playbackRate.value = rate
    gain.gain.value = volume
    source.connect(gain).connect(this.master)
    source.start(0, offset)
    return { source, gain }
  }

  fadeOut(handle, seconds = 0.15) {
    if (!handle?.source) return
    const t = this.ctx.currentTime
    handle.gain.gain.cancelScheduledValues(t)
    handle.gain.gain.setValueAtTime(handle.gain.gain.value, t)
    handle.gain.gain.linearRampToValueAtTime(0, t + seconds)
    handle.source.stop(t + seconds)
  }

  /** Efek sekali putar. */
  async play(id) {
    const def = SFX[id]
    if (!def) return
    const buffer = await this.load(id)
    if (buffer) this.start(buffer, def)
  }

  // ---------- motor ----------

  /** Suara mesin satu motor. cc = kapasitas FISIK motor saat ini, bukan angka di STNK. */
  async playMotor(vehicleId, cc, { maxSeconds } = {}) {
    this.stopMotor(vehicleId)
    const handle = { cancelled: false }
    this.motors.set(vehicleId, handle)
    const id = cc > 160 ? 'motor-200' : 'motor-160'
    const buffer = await this.load(id)
    if (!buffer || handle.cancelled) return
    Object.assign(handle, this.start(buffer, SFX[id]))
    if (maxSeconds) {
      const end = this.ctx.currentTime + maxSeconds
      handle.gain.gain.setValueAtTime(SFX[id].volume, end - 1.5)
      handle.gain.gain.linearRampToValueAtTime(0, end)
      handle.source.stop(end)
    }
  }

  stopMotor(vehicleId, fadeSeconds = 0.6) {
    const handle = this.motors.get(vehicleId)
    if (!handle) return
    this.motors.delete(vehicleId)
    handle.cancelled = true
    this.fadeOut(handle, fadeSeconds)
  }

  // ---------- dialog (pengganti voice acting) ----------

  /**
   * Memunculkan teks huruf demi huruf sambil memutar dialogue blip.
   * onProgress(jumlahHuruf) dipanggil selama teks berjalan; selesai saat teks lengkap.
   */
  speak(line, { gender = 'L', onProgress } = {}) {
    this.stopSpeaking()
    return new Promise((done) => {
      const speech = { handle: null, done, timer: null }
      this.speech = speech
      const startedAt = performance.now()

      this.load('blip').then((buffer) => {
        if (!buffer || this.speech !== speech) return
        speech.handle = this.start(buffer, {
          ...SFX.blip,
          loop: true,
          rate: gender === 'P' ? 1.25 : 0.95,
        })
      })

      speech.timer = window.setInterval(() => {
        const count = Math.floor(((performance.now() - startedAt) / 1000) * CHARS_PER_SECOND)
        onProgress?.(Math.min(count, line.text.length))
        if (count >= line.text.length) this.stopSpeaking()
      }, 40)
    })
  }

  stopSpeaking() {
    const speech = this.speech
    if (!speech) return
    this.speech = null
    window.clearInterval(speech.timer)
    this.fadeOut(speech.handle, 0.05)
    speech.done()
  }

  // ---------- ambience + kereta ----------

  startAmbient() {
    this.stopAmbient()
    this.scheduleTrain(TRAIN_FIRST_MS, this.session)
    this.playAmbience(0, this.session)
  }

  /** Memutar satu ambience, lalu crossfade ke giliran berikutnya sebelum habis. */
  async playAmbience(index, session) {
    const id = AMBIENCE_ORDER[index % AMBIENCE_ORDER.length]
    const buffer = await this.load(id)
    if (!buffer || session !== this.session) return
    const handle = this.start(buffer, { ...SFX[id], volume: 0 })
    const now = this.ctx.currentTime
    handle.gain.gain.setValueAtTime(0, now)
    handle.gain.gain.linearRampToValueAtTime(SFX[id].volume, now + AMBIENCE_CROSSFADE_S)
    this.ambient = handle
    this.ambientTimer = window.setTimeout(() => {
      this.fadeOut(handle, AMBIENCE_CROSSFADE_S)
      this.playAmbience(index + 1, session)
    }, (buffer.duration - AMBIENCE_CROSSFADE_S) * 1000)
  }

  scheduleTrain(range, session) {
    this.trainTimer = window.setTimeout(async () => {
      const choices = TRAINS.filter((id) => id !== this.lastTrain)
      const id = choices[Math.floor(Math.random() * choices.length)]
      this.lastTrain = id
      const buffer = await this.load(id)
      if (session !== this.session) return
      if (!buffer) {
        this.scheduleTrain(TRAIN_GAP_MS, session)
        return
      }
      this.train = this.start(buffer, SFX[id])
      this.train.source.onended = () => {
        if (session === this.session) this.scheduleTrain(TRAIN_GAP_MS, session)
      }
    }, between(range))
  }

  /** Hentikan ambience, kereta, dan semua motor (akhir shift). */
  stopAmbient() {
    this.session += 1
    window.clearTimeout(this.trainTimer)
    window.clearTimeout(this.ambientTimer)
    this.fadeOut(this.ambient, 0.4)
    this.fadeOut(this.train, 0.4)
    this.ambient = null
    this.train = null
    for (const id of [...this.motors.keys()]) this.stopMotor(id)
  }
}

export const audio = new AudioManager()
