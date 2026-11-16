import { Howl, Howler } from 'howler'

const SFX = ['click', 'hover', 'start', 'key', 'proc', 'ok', 'err', 'find', 'unlock', 'secret', 'roar', 'hit', 'warn', 'beat', 'win', 'fire', 'boom'] as const
export type SfxName = (typeof SFX)[number]
export type MusicName = 'menu' | 'village' | 'term' | 'tower' | 'boss' | 'mystery' | 'victory'

const BASE = import.meta.env.BASE_URL

class AudioManager {
  private sfxBank: Partial<Record<SfxName, Howl>> = {}
  private music: Howl | null = null
  private musicName: MusicName | null = null
  private wanted: MusicName | null = null
  private lastKey = 0
  private voice: SpeechSynthesisVoice | null = null
  volume = 0.7
  muted = false
  narrator = true

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      speechSynthesis.onvoiceschanged = () => this.pickVoice()
      this.pickVoice()
    }
  }

  private pickVoice() {
    const en = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang))
    this.voice =
      en.find((v) => /google uk english male|david|mark|guy|george|ryan|daniel|alex|fred|james|male/i.test(v.name) && !/female/i.test(v.name)) ??
      en.find((v) => !/female|zira|samantha|susan|hazel|karen|victoria|fiona|moira|tessa|aria|jenny|libby|sonia/i.test(v.name)) ??
      null
  }

  configure(volume: number, muted: boolean, narrator: boolean) {
    this.volume = volume
    this.muted = muted
    this.narrator = narrator
    Howler.mute(muted)
    this.music?.volume(volume * 0.3)
    if (muted || !narrator) this.stopVoice()
  }

  sfx(name: SfxName) {
    if (this.muted) return
    let howl = this.sfxBank[name]
    if (!howl) howl = this.sfxBank[name] = new Howl({ src: [`${BASE}sounds/effects/${name}.wav`], preload: true })
    howl.volume(Math.min(1, this.volume))
    const id = howl.play()
    if (name === 'key') {
      const fast = Math.min(1, Math.max(0, (260 - (Date.now() - this.lastKey)) / 260))
      howl.rate(1 + fast * 0.8, id)
    }
  }

  keyPress() {
    this.sfx('key')
    this.lastKey = Date.now()
  }

  play(name: MusicName | null, rate = 1) {
    this.wanted = name
    if (!name) {
      this.music?.stop()
      this.musicName = null
      return
    }
    if (name === this.musicName && this.music?.playing()) {
      this.music.rate(rate)
      return
    }
    this.music?.unload()
    this.musicName = name
    this.music = new Howl({ src: [`${BASE}sounds/music/${name}.wav`], loop: true, volume: this.volume * 0.3, rate })
    this.music.play()
  }

  /** Short sting: stop the music, play the mystery track, then return to the wanted track. */
  secretSting(back: MusicName | null) {
    this.play(null)
    window.setTimeout(() => this.play('mystery'), 1200)
    window.setTimeout(() => { if (this.musicName === 'mystery') this.play(back) }, 9000)
  }

  say(text: string) {
    if (this.muted || !this.narrator || typeof speechSynthesis === 'undefined') return
    try {
      speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'en-US'
      if (this.voice) u.voice = this.voice
      u.pitch = 0.6
      u.rate = 0.92
      u.volume = Math.min(1, this.volume + 0.2)
      speechSynthesis.speak(u)
    } catch { /* narrator is optional */ }
  }

  stopVoice() {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  }
}

export const audio = new AudioManager()
