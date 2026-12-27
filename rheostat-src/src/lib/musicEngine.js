/* ============================================================
   大肥鱼变祖器 · 随档位演变的程序合成配乐
   全部由 Web Audio API 实时合成（无外部音频文件、无版权录音）：
   - 路边一条：低沉小调长句 + 雨声 + 雷鸣（致敬 "It's been a long day" 的雨夜氛围）
   - 鲸疲力竭：更慢更塌的雨夜残响
   - 念念有鱼：水下慢调、气泡滑音
   - 鱼子酱 FISHION：轻快弹跳的合成器节拍
   - 鱼圣：圣光管风琴与竖琴琶音
   - 鱼祖：五声音阶凯旋号角（"无敌是多么，多么寂寞" 的神格气场）
   ============================================================ */

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12)

const THEMES = [
  {
    bpm: 62,
    wave: 'triangle',
    cutoff: 1100,
    gain: 0.16,
    release: 0.9,
    melody: [69, 65, 62, 60, 62, 57, 60, 62],
    bass: [38, 38, 34, 36],
    stepDiv: 2,
    sparkle: false,
    Perc: false,
  },
  {
    bpm: 56,
    wave: 'triangle',
    cutoff: 900,
    gain: 0.15,
    release: 1.1,
    melody: [67, 63, 60, 58, 60, 55, 58, 60],
    bass: [36, 36, 33, 34],
    stepDiv: 2,
    sparkle: false,
    Perc: false,
  },
  {
    bpm: 76,
    wave: 'sine',
    cutoff: 820,
    gain: 0.15,
    release: 0.6,
    melody: [65, 69, 72, 76, 72, 69, 67, 72],
    bass: [41, 43, 45, 41],
    stepDiv: 2,
    sparkle: false,
    bubble: true,
  },
  {
    bpm: 118,
    wave: 'triangle',
    cutoff: 3200,
    gain: 0.14,
    release: 0.22,
    melody: [67, 71, 74, 79, 74, 71, 76, 79, 81, 79, 76, 74],
    bass: [43, 45, 47, 43],
    stepDiv: 1,
    sparkle: true,
    perc: true,
  },
  {
    bpm: 88,
    wave: 'sawtooth',
    cutoff: 2200,
    gain: 0.11,
    release: 0.65,
    melody: [69, 73, 76, 81, 76, 73, 78, 81, 83, 81, 78, 76],
    bass: [45, 45, 50, 47],
    stepDiv: 2,
    sparkle: true,
    pad: true,
  },
  {
    bpm: 104,
    wave: 'sawtooth',
    cutoff: 3400,
    gain: 0.13,
    release: 0.45,
    // 五声音阶凯旋主题，呼应《无敌》"无敌是多么，多么寂寞"的气场
    melody: [72, 72, 74, 76, 79, 76, 74, 72, 67, 72, 74, 76, 79, 81, 79, 76],
    bass: [36, 43, 41, 43],
    stepDiv: 1,
    sparkle: true,
    perc: true,
    pad: true,
  },
]

export function createMusicEngine() {
  let ctx = null
  let master = null
  let fxBus = null
  let rainGain = null
  let noiseBuffer = null
  let buses = []
  let timer = null
  let playing = false
  let volume = 0.55
  let lastThunder = 0
  let state = { value: 3, activeIndex: 3, intensity: 0.6, misery: 0, glory: 0 }
  let nextTimes = new Array(THEMES.length).fill(0)
  let steps = new Array(THEMES.length).fill(0)

  function makeNoiseBuffer() {
    const len = ctx.sampleRate * 2
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
    return buf
  }

  function init() {
    if (ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    ctx = new AudioCtx()

    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -16
    comp.knee.value = 18
    comp.ratio.value = 4
    comp.attack.value = 0.006
    comp.release.value = 0.22

    master = ctx.createGain()
    master.gain.value = 0
    comp.connect(master)
    master.connect(ctx.destination)

    // 柔和回声，让神格档更空灵
    const delay = ctx.createDelay(0.6)
    delay.delayTime.value = 0.28
    const feedback = ctx.createGain()
    feedback.gain.value = 0.18
    const wet = ctx.createGain()
    wet.gain.value = 0.2
    comp.connect(delay)
    delay.connect(feedback)
    feedback.connect(delay)
    delay.connect(wet)
    wet.connect(master)

    fxBus = ctx.createGain()
    fxBus.gain.value = 0.75
    fxBus.connect(comp)

    noiseBuffer = makeNoiseBuffer()
    const rain = ctx.createBufferSource()
    rain.buffer = noiseBuffer
    rain.loop = true
    const rainFilter = ctx.createBiquadFilter()
    rainFilter.type = 'lowpass'
    rainFilter.frequency.value = 1500
    rainGain = ctx.createGain()
    rainGain.gain.value = 0
    rain.connect(rainFilter)
    rainFilter.connect(rainGain)
    rainGain.connect(comp)
    rain.start()

    buses = THEMES.map(() => {
      const g = ctx.createGain()
      g.gain.value = 0
      g.connect(comp)
      return g
    })
    nextTimes = THEMES.map(() => ctx.currentTime + 0.05)
    steps = THEMES.map(() => 0)
    applyBuses()
  }

  function applyBuses() {
    if (!ctx) return
    const now = ctx.currentTime
    buses.forEach((bus, i) => {
      const target = i === state.activeIndex ? 1 : 0
      bus.gain.setTargetAtTime(target, now, 0.35)
    })
    const rainTarget = playing ? state.misery * 0.11 : 0
    rainGain.gain.setTargetAtTime(rainTarget, now, 0.25)
    master.gain.setTargetAtTime(playing ? Math.pow(volume, 1.35) * 0.8 : 0, now, 0.12)
  }

  function voice(bus, freq, when, dur, opts = {}) {
    if (!ctx) return
    const {
      type = 'triangle',
      gain = 0.12,
      attack = 0.012,
      release = 0.25,
      cutoff = 2400,
      detune = 0,
      glideTo = null,
    } = opts
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(freq, when)
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, when + dur)
    osc.detune.value = detune

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(cutoff, when)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(gain, when + attack)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur + release)

    osc.connect(filter)
    filter.connect(env)
    env.connect(bus)
    osc.start(when)
    osc.stop(when + dur + release + 0.05)
  }

  function thunder(when, strength, close = false) {
    if (!ctx || !noiseBuffer) return
    // 主雷轰鸣
    const src = ctx.createBufferSource()
    src.buffer = noiseBuffer
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(close ? 780 : 420, when)
    lp.frequency.exponentialRampToValueAtTime(65, when + 2.1)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime((close ? 0.55 : 0.42) * strength, when + 0.04)
    env.gain.exponentialRampToValueAtTime(0.0001, when + 2.4)
    src.connect(lp)
    lp.connect(env)
    env.connect(fxBus)
    src.start(when)
    src.stop(when + 2.5)

    // 劈下来的脆裂声（仅近雷）
    if (close) {
      const crack = ctx.createBufferSource()
      crack.buffer = noiseBuffer
      const hp = ctx.createBiquadFilter()
      hp.type = 'bandpass'
      hp.frequency.setValueAtTime(2600, when)
      hp.Q.value = 0.7
      const cg = ctx.createGain()
      cg.gain.setValueAtTime(0.0001, when)
      cg.gain.linearRampToValueAtTime(0.34 * strength, when + 0.006)
      cg.gain.exponentialRampToValueAtTime(0.0001, when + 0.22)
      crack.connect(hp)
      hp.connect(cg)
      cg.connect(fxBus)
      crack.start(when)
      crack.stop(when + 0.25)
    }

    // 低频闷雷余震 + 滚雷回响
    const rumble = ctx.createOscillator()
    rumble.type = 'sine'
    rumble.frequency.setValueAtTime(58, when)
    rumble.frequency.exponentialRampToValueAtTime(30, when + 2.1)
    const rg = ctx.createGain()
    rg.gain.setValueAtTime(0.0001, when)
    rg.gain.linearRampToValueAtTime(0.28 * strength, when + 0.1)
    rg.gain.exponentialRampToValueAtTime(0.0001, when + 2.2)
    rumble.connect(rg)
    rg.connect(fxBus)
    rumble.start(when)
    rumble.stop(when + 2.3)

    for (const [delay, amp, cut] of [
      [0.42, 0.24, 260],
      [0.95, 0.14, 160],
    ]) {
      const echo = ctx.createBufferSource()
      echo.buffer = noiseBuffer
      const ef = ctx.createBiquadFilter()
      ef.type = 'lowpass'
      ef.frequency.setValueAtTime(cut, when + delay)
      const eg = ctx.createGain()
      eg.gain.setValueAtTime(0.0001, when + delay)
      eg.gain.linearRampToValueAtTime(amp * strength, when + delay + 0.08)
      eg.gain.exponentialRampToValueAtTime(0.0001, when + delay + 1.5)
      echo.connect(ef)
      ef.connect(eg)
      eg.connect(fxBus)
      echo.start(when + delay)
      echo.stop(when + delay + 1.6)
    }
  }

  /** 编钟 / 帝王之音：非谐金属泛音 + 长余韵 */
  function imperialBell(bus, when, rootMidi, strength = 1) {
    const base = midi(rootMidi)
    const partials = [
      [1, 0.13, 2.9],
      [2.01, 0.07, 2.1],
      [2.76, 0.05, 1.6],
      [4.07, 0.03, 1.2],
      [5.43, 0.02, 0.85],
    ]
    for (const [ratio, amp, decay] of partials) {
      voice(bus, base * ratio, when, 0.015, {
        type: 'sine',
        gain: amp * strength,
        attack: 0.004,
        release: decay,
        cutoff: 9000,
      })
    }
  }

  /** 堂鼓：低频鼓身 + 鼓皮拍击 */
  function imperialDrum(bus, when, strength = 1) {
    if (!ctx || !noiseBuffer) return
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(108, when)
    osc.frequency.exponentialRampToValueAtTime(40, when + 0.32)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, when)
    g.gain.linearRampToValueAtTime(0.3 * strength, when + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.55)
    osc.connect(g)
    g.connect(bus)
    osc.start(when)
    osc.stop(when + 0.6)

    const slap = ctx.createBufferSource()
    slap.buffer = noiseBuffer
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 620
    bp.Q.value = 0.8
    const sg = ctx.createGain()
    sg.gain.setValueAtTime(0.0001, when)
    sg.gain.linearRampToValueAtTime(0.11 * strength, when + 0.003)
    sg.gain.exponentialRampToValueAtTime(0.0001, when + 0.09)
    slap.connect(bp)
    bp.connect(sg)
    sg.connect(bus)
    slap.start(when)
    slap.stop(when + 0.11)
  }

  /** 登基礼乐：一记堂鼓 + 双编钟 + 上行五声华彩 */
  function ascension() {
    if (!playing || !ctx) return
    // 留出总线淡入时间，让第一记堂鼓和编钟完整响起
    const now = ctx.currentTime + 0.2
    const bus = buses[5]
    imperialDrum(bus, now, 1.25)
    imperialBell(bus, now + 0.08, 48, 1.2)
    imperialBell(bus, now + 0.5, 55, 0.95)
    imperialBell(bus, now + 1.05, 60, 0.75)
    ;[72, 74, 76, 79, 84].forEach((n, i) => {
      voice(bus, midi(n), now + 0.16 + i * 0.09, 0.28, {
        type: 'sine',
        gain: 0.075,
        cutoff: 7000,
        release: 0.55,
      })
    })
  }

  function perc(bus, when, kind) {
    if (!ctx || !noiseBuffer) return
    if (kind === 'hat') {
      const src = ctx.createBufferSource()
      src.buffer = noiseBuffer
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 6200
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, when)
      g.gain.linearRampToValueAtTime(0.05, when + 0.003)
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06)
      src.connect(hp)
      hp.connect(g)
      g.connect(bus)
      src.start(when)
      src.stop(when + 0.08)
    } else {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(120, when)
      osc.frequency.exponentialRampToValueAtTime(44, when + 0.12)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, when)
      g.gain.linearRampToValueAtTime(0.2, when + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.18)
      osc.connect(g)
      g.connect(bus)
      osc.start(when)
      osc.stop(when + 0.2)
    }
  }

  function schedule() {
    if (!ctx || !playing) return
    const horizon = ctx.currentTime + 0.2

    for (let i = 0; i < THEMES.length; i++) {
      if (buses[i].gain.value < 0.002) continue
      const t = THEMES[i]
      const stepLen = 60 / t.bpm / t.stepDiv
      while (nextTimes[i] < horizon) {
        const when = Math.max(nextTimes[i], ctx.currentTime + 0.01)
        const step = steps[i]++
        const bus = buses[i]

        const note = t.melody[step % t.melody.length]
        const isLong = t.stepDiv === 2
        voice(bus, midi(note), when, stepLen * (isLong ? 1.6 : 0.85), {
          type: t.wave,
          gain: t.gain,
          cutoff: t.cutoff,
          release: t.release,
          attack: i >= 4 ? 0.04 : 0.012,
        })

        // 低音根音 / 和声铺底
        if (step % 4 === 0) {
          const root = t.bass[Math.floor(step / 4) % t.bass.length]
          voice(bus, midi(root), when, stepLen * 3.4, {
            type: i >= 4 ? 'sawtooth' : 'sine',
            gain: i >= 4 ? 0.055 : 0.09,
            cutoff: i >= 4 ? 700 : 420,
            attack: 0.08,
            release: 0.45,
          })
          if (t.pad) {
            voice(bus, midi(root + 7), when, stepLen * 3.4, {
              type: 'triangle',
              gain: 0.04,
              cutoff: 1200,
              attack: 0.25,
              release: 0.6,
            })
            voice(bus, midi(root + 12), when, stepLen * 3.4, {
              type: 'sine',
              gain: 0.035,
              cutoff: 1600,
              attack: 0.3,
              release: 0.6,
            })
          }
        }

        if (t.perc) {
          perc(bus, when, step % 2 === 0 ? 'kick' : 'hat')
        }

        if (t.sparkle && step % 4 === 2) {
          voice(bus, midi(note + 12), when + stepLen * 0.5, stepLen * 0.4, {
            type: 'sine',
            gain: 0.05,
            cutoff: 6000,
            release: 0.3,
          })
        }

        if (t.bubble && step % 3 === 1) {
          voice(bus, midi(note - 12), when, 0.16, {
            type: 'sine',
            gain: 0.045,
            cutoff: 1400,
            glideTo: midi(note - 4),
            release: 0.1,
          })
        }

        // 鱼祖档：编钟与堂鼓的帝王之音
        if (i === 5) {
          if (step % 8 === 0) imperialBell(bus, when, step % 16 === 0 ? 48 : 55, 1)
          if (step % 4 === 0) imperialDrum(bus, when, step % 8 === 0 ? 0.95 : 0.6)
        }

        nextTimes[i] += stepLen
      }
    }

    // 路边档密集滚雷：越惨劈得越勤，近雷带脆裂声和多层回响
    if (state.misery > 0.45) {
      const interval = state.activeIndex === 0 ? 2.0 + Math.random() * 0.9 : 3.6 - state.misery * 1.4
      if (ctx.currentTime - lastThunder > interval) {
        lastThunder = ctx.currentTime + 0.1
        const atStageZero = state.activeIndex === 0
        thunder(ctx.currentTime + 0.1, atStageZero ? 1.05 : 0.55 + state.misery * 0.35, atStageZero)
        if (atStageZero && Math.random() < 0.45) {
          thunder(ctx.currentTime + 0.34, 0.55, false)
        }
      }
    }
  }

  return {
    start() {
      init()
      if (!ctx) return false
      if (ctx.state === 'suspended') ctx.resume()
      playing = true
      const now = ctx.currentTime
      nextTimes = nextTimes.map((t) => (t < now ? now + 0.05 : t))
      applyBuses()
      if (!timer) timer = setInterval(schedule, 60)
      // 进入极端档位立刻给一记招牌音效
      if (state.activeIndex === 0) {
        thunder(now + 0.08, 1.05, true)
        thunder(now + 0.62, 0.65, false)
      } else if (state.activeIndex === 5) {
        ascension()
      }
      return true
    },
    stop() {
      playing = false
      applyBuses()
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    },
    setVolume(next) {
      volume = Math.max(0, Math.min(1, next))
      applyBuses()
    },
    setState(next) {
      const prevIndex = state.activeIndex
      state = { ...state, ...next }
      applyBuses()
      if (prevIndex !== state.activeIndex) {
        steps[state.activeIndex] = 0
        if (playing) {
          if (state.activeIndex === 0) {
            thunder(ctx.currentTime + 0.06, 1.05, true)
            thunder(ctx.currentTime + 0.58, 0.65, false)
          } else if (state.activeIndex === 5) {
            ascension()
          }
        }
      }
    },
    triggerTransition(dir) {
      if (!playing || !ctx) return
      const now = ctx.currentTime + 0.02
      const base = dir >= 0 ? 72 : 62
      for (let i = 0; i < 3; i++) {
        voice(buses[state.activeIndex], midi(base + i * (dir >= 0 ? 4 : -3)), now + i * 0.055, 0.14, {
          type: 'sine',
          gain: 0.06,
          cutoff: 5000,
          release: 0.35,
        })
      }
    },
    destroy() {
      playing = false
      if (timer) clearInterval(timer)
      timer = null
      if (ctx) ctx.close()
      ctx = null
    },
  }
}
