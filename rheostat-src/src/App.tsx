import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { COPY, type Lang } from './i18n'
import {
  STAGES,
  VALUE_MAX,
  VALUE_MIN,
  getActiveStageIndex,
  getMixedAccent,
  getStageWeights,
  type Theme,
} from './data/stages'
import { mixHex, parseHex, rgba } from './lib/color'
import { getMood } from './lib/fx'
import { createMusicEngine, type MusicEngine } from './lib/musicEngine'
import { StageBackdrop } from './components/StageBackdrop'
import { StageFigure } from './components/StageFigure'
import { RheostatSlider } from './components/RheostatSlider'
import { AtmosphereFX } from './components/AtmosphereFX'
import { MusicControl } from './components/MusicControl'
import { FishMark, MoonIcon, SunIcon } from './components/icons'

const THEME_KEY = 'rheostat:theme'
const LANG_KEY = 'rheostat:lang'
const VOLUME_KEY = 'rheostat:volume'
/** 初始档位：落在"鱼子酱" (+3) 上，画面开场就是完整的一张立绘 */
const INITIAL_VALUE = 3

const readTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
const readLang = (): Lang =>
  document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'zh'
const readVolume = (): number => {
  try {
    const stored = localStorage.getItem(VOLUME_KEY)
    if (stored !== null) {
      const raw = Number(stored)
      if (Number.isFinite(raw) && raw >= 0 && raw <= 1) return raw
    }
  } catch {
    /* 隐私模式下忽略持久化失败 */
  }
  return 0.55
}

export default function App() {
  // value 为连续值：-15 ~ +15，小数表示两个整数档位之间的过渡位置
  const [value, setValue] = useState(INITIAL_VALUE)
  const [theme, setTheme] = useState<Theme>(readTheme)
  const [lang, setLang] = useState<Lang>(readLang)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState<number>(readVolume)
  const musicRef = useRef<MusicEngine | null>(null)
  const prevStageRef = useRef(0)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#0A0F1C' : '#E6ECF5')
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* 隐私模式下忽略持久化失败 */
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
    document.title = COPY[lang].pageTitle
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* 隐私模式下忽略持久化失败 */
    }
  }, [lang])

  useEffect(() => {
    const engine = createMusicEngine()
    engine.setVolume(volume)
    musicRef.current = engine
    return () => {
      engine.destroy()
      musicRef.current = null
    }
    // 引擎只创建一次，音量后续通过 setVolume 同步
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const copy = COPY[lang]
  const weights = useMemo(() => getStageWeights(value), [value])
  const activeIndex = getActiveStageIndex(value)
  const stage = STAGES[activeIndex]
  const mood = useMemo(() => getMood(value, activeIndex), [value, activeIndex])

  useEffect(() => {
    musicRef.current?.setState({
      value,
      activeIndex,
      intensity: mood.intensity,
      misery: mood.misery,
      glory: mood.glory,
    })
    if (activeIndex !== prevStageRef.current) {
      musicRef.current?.triggerTransition(Math.sign(activeIndex - prevStageRef.current))
      prevStageRef.current = activeIndex
    }
  }, [value, activeIndex, mood])

  const handleTogglePlay = () => {
    const engine = musicRef.current
    if (!engine) return
    if (playing) {
      engine.stop()
      setPlaying(false)
    } else if (engine.start()) {
      setPlaying(true)
    }
  }

  const handleVolumeChange = (next: number) => {
    setVolume(next)
    musicRef.current?.setVolume(next)
    try {
      localStorage.setItem(VOLUME_KEY, String(next))
    } catch {
      /* 隐私模式下忽略持久化失败 */
    }
  }

  // 主色随档位连续混合，再按当前主题派生出一组 UI 用色，统一挂到 .app 上
  const accent = getMixedAccent(value)
  const accentRgb = parseHex(accent)
  const isDark = theme === 'dark'
  const ink = mixHex(accent, isDark ? '#FFFFFF' : '#0E1729', isDark ? 0.38 : 0.48)
  const inkSoft = mixHex(accent, isDark ? '#FFFFFF' : '#0E1729', isDark ? 0.08 : 0.16)

  const accentVars = {
    '--accent': accent,
    '--accent-rgb': accentRgb.join(', '),
    '--accent-soft': rgba(accentRgb, isDark ? 0.15 : 0.13),
    '--accent-mid': rgba(accentRgb, isDark ? 0.42 : 0.34),
    '--accent-strong': rgba(accentRgb, 0.9),
    '--accent-glow': rgba(accentRgb, isDark ? 0.4 : 0.34),
    '--accent-ink': ink,
    '--accent-ink-soft': inkSoft,
    '--misery': mood.misery.toFixed(3),
    '--glory': mood.glory.toFixed(3),
    '--intensity': mood.intensity.toFixed(3),
  } as CSSProperties

  const appClass = [
    'app',
    mood.misery > 0.55 ? 'is-misery' : '',
    mood.glory > 0.55 ? 'is-glory' : '',
    mood.glory > 0.85 ? 'is-overdrive' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={appClass} style={accentVars}>
      <StageBackdrop stages={STAGES} weights={weights} theme={theme} />
      <AtmosphereFX
        value={value}
        activeIndex={activeIndex}
        mood={mood}
        theme={theme}
        lang={lang}
      />

      <header className="header">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <FishMark size={20} />
          </span>
          <span className="brand__text">
            <span className="brand__name">{copy.brand}</span>
            <span className="brand__sub">{copy.brandSub}</span>
          </span>
        </div>

        <div className="header__controls">
          <div className="seg" role="group" aria-label={copy.ariaLang}>
            <button
              type="button"
              aria-pressed={lang === 'zh'}
              onClick={() => setLang('zh')}
            >
              中
            </button>
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>

          <div className="seg seg--icons" role="group" aria-label={copy.ariaTheme}>
            <button
              type="button"
              aria-pressed={theme === 'light'}
              aria-label={copy.ariaLight}
              title={copy.ariaLight}
              onClick={() => setTheme('light')}
            >
              <SunIcon />
            </button>
            <button
              type="button"
              aria-pressed={theme === 'dark'}
              aria-label={copy.ariaDark}
              title={copy.ariaDark}
              onClick={() => setTheme('dark')}
            >
              <MoonIcon />
            </button>
          </div>
        </div>

        <MusicControl
          lang={lang}
          activeIndex={activeIndex}
          playing={playing}
          volume={volume}
          onTogglePlay={handleTogglePlay}
          onVolumeChange={handleVolumeChange}
        />
      </header>

      <main className="stage-area">
        <div className="hero">
          <div className="hero__head">
            <p className="hero__eyebrow">
              <span className="hero__eyebrow-dot" aria-hidden="true" />
              {copy.eyebrow(activeIndex + 1, STAGES.length)}
            </p>
            <h1
              className="hero__name"
              key={`${stage.id}-${lang}`}
              data-text={stage.title[lang]}
              aria-live="polite"
            >
              {stage.title[lang]}
            </h1>
            <p className="hero__tagline" key={`${stage.id}-${lang}-tagline`}>
              {stage.tagline[lang]}
            </p>
          </div>

          <StageFigure stages={STAGES} weights={weights} value={value} />

          <RheostatSlider
            stages={STAGES}
            value={value}
            min={VALUE_MIN}
            max={VALUE_MAX}
            lang={lang}
            onChange={setValue}
            title={copy.panelTitle}
            levelLabel={copy.level}
            ariaLabel={copy.ariaSlider}
            valueText={copy.valueText}
          />

          <p className="stage-hint">{copy.hint}</p>
        </div>
      </main>
    </div>
  )
}
