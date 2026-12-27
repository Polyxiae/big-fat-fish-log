import { useEffect, useRef, type CSSProperties } from 'react'
import type { Lang } from '../i18n'
import type { Mood } from '../lib/fx'
import { createAtmosphereEngine, type AtmosphereEngine } from '../lib/atmosphereEngine'
import type { Theme } from '../data/stages'
import './AtmosphereFX.css'

type AtmosphereFXProps = {
  value: number
  activeIndex: number
  mood: Mood
  theme: Theme
  lang: Lang
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 背景裂纹：低档位时从四角蔓延的碎玻璃 / 崩裂感 */
function CrackWeb() {
  return (
    <svg className="fx__cracks-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none">
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 0 L96 74 L158 62 L238 132 L268 196 L336 214" />
        <path d="M96 74 L74 168 L112 248 L88 342 L132 398" />
        <path d="M158 62 L204 18 L272 44" />
        <path d="M238 132 L222 214 L286 268" />
        <path d="M1000 0 L902 86 L846 70 L772 146 L742 212 L676 232" />
        <path d="M902 86 L928 184 L888 256 L916 346 L872 404" />
        <path d="M846 70 L798 22 L726 52" />
        <path d="M772 146 L792 226 L724 284" />
        <path d="M0 1000 L108 916 L180 936 L254 860 L292 796 L360 778" />
        <path d="M108 916 L84 818 L124 742 L96 654" />
        <path d="M180 936 L228 984 L302 950" />
        <path d="M1000 1000 L894 918 L826 940 L750 866 L712 798 L644 780" />
        <path d="M894 918 L918 820 L880 744 L908 660" />
        <path d="M826 940 L776 986 L702 956" />
      </g>
    </svg>
  )
}

/** 神格法阵：随高档位浮现、双层反向缓转 */
function SacredMandala() {
  return (
    <svg className="fx__mandala-svg" viewBox="-400 -400 800 800" fill="none">
      <circle r="368" stroke="currentColor" strokeWidth="1" strokeDasharray="3 9" opacity="0.6" />
      <circle r="332" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
      <circle r="318" stroke="currentColor" strokeWidth="0.8" strokeDasharray="24 12" opacity="0.45" />
      <circle r="264" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
      <circle r="220" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 10" opacity="0.5" />
      <circle r="164" stroke="currentColor" strokeWidth="1" opacity="0.35" />
      <g stroke="currentColor" strokeWidth="1" opacity="0.5">
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2
          const x1 = Math.cos(a) * 332
          const y1 = Math.sin(a) * 332
          const x2 = Math.cos(a) * (i % 2 ? 352 : 368)
          const y2 = Math.sin(a) * (i % 2 ? 352 : 368)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
        })}
      </g>
      <g stroke="currentColor" strokeWidth="1.2" opacity="0.45">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          const c = Math.cos(a)
          const s = Math.sin(a)
          const p = (r: number, offset = 0) => `${(c * r - s * offset).toFixed(1)},${(s * r + c * offset).toFixed(1)}`
          return (
            <path
              key={i}
              d={`M ${p(164)} Q ${p(240, 34)} ${p(264)} Q ${p(240, -34)} ${p(164)} Z`}
            />
          )
        })}
      </g>
      <polygon
        points={Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2
          return `${(Math.cos(a) * 300).toFixed(1)},${(Math.sin(a) * 300).toFixed(1)}`
        }).join(' ')}
        stroke="currentColor"
        strokeWidth="0.9"
        opacity="0.32"
      />
    </svg>
  )
}

/** 祥云 / 阴云剪影 */
function CloudBand({ variant }: { variant: 'storm' | 'gold' }) {
  const fill = variant === 'gold' ? 'currentColor' : 'currentColor'
  return (
    <svg className={`fx__cloud-svg fx__cloud-svg--${variant}`} viewBox="0 0 420 160" fill="none">
      <path
        fill={fill}
        d="M38 128c-18 0-30-11-30-25 0-13 10-23 24-25 3-22 21-38 44-38 11 0 21 4 29 11 8-18 26-30 47-30 26 0 48 18 54 42 5-3 12-5 19-5 20 0 36 15 37 34 14 1 25 11 25 24 0 14-12 25-27 25H38Z"
      />
      <path
        fill={fill}
        d="M250 142c-11 0-19-7-19-16 0-8 6-14 15-16 2-14 13-24 28-24 8 0 15 3 20 8 6-11 17-18 31-18 17 0 31 12 34 27 3-2 8-3 12-3 13 0 23 9 24 21 9 1 15 7 15 15 0 9-8 16-18 16H250Z"
        opacity="0.7"
      />
    </svg>
  )
}

/** 屏幕边缘的雨痕水珠（只压在边缘，不遮住立绘） */
function GlassDrops() {
  return (
    <div className="fx__glass">
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="fx__drop"
          style={
            {
              '--x': `${i % 2 === 0 ? randFixed(i * 7.3, 1, 13) : randFixed(i * 11.7, 87, 99)}%`,
              '--y': `${randFixed(i * 19.1, 4, 88)}%`,
              '--s': `${randFixed(i * 5.9, 6, 18)}px`,
              '--d': `${randFixed(i * 2.7, 0, 4)}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

const randFixed = (seed: number, min: number, max: number) =>
  min + ((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1 * (max - min)

export function AtmosphereFX({ value, activeIndex, mood, theme, lang }: AtmosphereFXProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<AtmosphereEngine | null>(null)
  const prevIndexRef = useRef(activeIndex)

  useEffect(() => {
    if (!canvasRef.current) return
    const engine = createAtmosphereEngine(canvasRef.current, {
      reducedMotion: prefersReducedMotion,
      onFlash: (amount, rgb) => {
        const el = flashRef.current
        if (!el) return
        el.style.opacity = String(amount)
        el.style.background = `radial-gradient(circle at 50% 42%, rgba(${rgb}, 0.92) 0%, rgba(${rgb}, 0.34) 58%, rgba(${rgb}, 0) 100%)`
      },
    })
    engineRef.current = engine
    const onResize = () => engine.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    engineRef.current?.setState({
      value,
      intensity: mood.intensity,
      misery: mood.misery,
      glory: mood.glory,
      activeIndex,
      theme,
    })
    if (activeIndex !== prevIndexRef.current) {
      engineRef.current?.triggerBurst(Math.sign(activeIndex - prevIndexRef.current))
      prevIndexRef.current = activeIndex
    }
  }, [value, mood, activeIndex, theme])

  const isGlory = mood.glory > 0.15

  return (
    <>
      <div className="fx fx--bg" aria-hidden="true">
        <div className="fx__wash" />
        <div className="fx__rays fx__rays--a" />
        <div className="fx__rays fx__rays--b" />
        <div className="fx__halo" />
        <div className="fx__mandala">
          <div className="fx__mandala-ring fx__mandala-ring--outer">
            <SacredMandala />
          </div>
          <div className="fx__mandala-ring fx__mandala-ring--inner">
            <SacredMandala />
          </div>
        </div>
        <div className={`fx__seal ${isGlory ? 'is-glory' : 'is-misery'}`} key={mood.seal}>
          <span>{mood.seal}</span>
        </div>
        <div className="fx__clouds fx__clouds--storm">
          <CloudBand variant="storm" />
          <CloudBand variant="storm" />
        </div>
        <div className="fx__clouds fx__clouds--gold">
          <CloudBand variant="gold" />
          <CloudBand variant="gold" />
        </div>
        <div className="fx__fog">
          <span />
          <span />
          <span />
        </div>
        <div className="fx__cracks">
          <CrackWeb />
        </div>
        <div className="fx__ground" />
        <canvas className="fx__canvas" ref={canvasRef} />
      </div>

      <div className="fx fx--fg" aria-hidden="true">
        <GlassDrops />
        <div className="fx__frame" />
        <div className="fx__vignette" />
        <div className="fx__flash" ref={flashRef} />
      </div>

      <div className="fx-hud" aria-hidden="true">
        <div className={`fx-hud__card fx-hud__card--misery ${mood.miseryPct >= 70 ? 'is-critical' : ''}`}>
          <div className="fx-hud__top">
            <span className="fx-hud__label">{lang === 'zh' ? '惨度指数' : 'MISERY INDEX'}</span>
            <span className="fx-hud__num">{mood.miseryPct}%</span>
          </div>
          <div className="fx-hud__bar">
            <i style={{ width: `${mood.miseryPct}%` }} />
          </div>
          <span className="fx-hud__status">{mood.status[lang]}</span>
        </div>

        <div className={`fx-hud__card fx-hud__card--glory ${mood.divinityPct >= 70 ? 'is-overdrive' : ''}`}>
          <div className="fx-hud__top">
            <span className="fx-hud__label">{lang === 'zh' ? '神格功率' : 'DIVINITY OUTPUT'}</span>
            <span className="fx-hud__num">{mood.divinityPct}%</span>
          </div>
          <div className="fx-hud__bar">
            <i style={{ width: `${mood.divinityPct}%` }} />
          </div>
          <span className="fx-hud__status">
            {isGlory ? (lang === 'zh' ? '✦ 光环已启动' : '✦ HALO ENGAGED') : lang === 'zh' ? '— 待机中' : '— STANDBY'}
          </span>
        </div>
      </div>
    </>
  )
}
