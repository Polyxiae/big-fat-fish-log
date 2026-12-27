import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { formatDial, type Lang } from '../i18n'
import type { RheostatStage } from '../data/stages'
import { clamp, hexToRgba } from '../lib/color'
import stickerPush from '../assets/stickers/sticker-push.png'
import stickerPressure from '../assets/stickers/sticker-pressure.png'
import stickerStrongest from '../assets/stickers/sticker-strongest.png'
import './RheostatSlider.css'

export type RheostatSliderProps = {
  stages: RheostatStage[]
  /** 受控的连续档位值，范围 min ~ max */
  value: number
  min: number
  max: number
  lang: Lang
  /** 拖动、吸附动画、键盘操作都会通过它回传最新的连续值 */
  onChange: (value: number) => void
  /** 面板左上角标题 */
  title: string
  /** 读数前的单位，例如"档位" / "LEVEL" */
  levelLabel: string
  ariaLabel: string
  valueText: (value: number, stageTitle: string) => string
  className?: string
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * 大肥鱼变祖器面板。
 * 刻度范围 min ~ max（默认 -15 ~ 15，共 31 个整数档），
 * 拖动时输出连续值用于图片交叉淡入淡出，松手后弹性吸附到最近的整数档；
 * 六个档位名只落在各自 position 对应的刻度上。
 */
export function RheostatSlider({
  stages,
  value,
  min,
  max,
  lang,
  onChange,
  title,
  levelLabel,
  ariaLabel,
  valueText,
  className,
}: RheostatSliderProps) {
  const range = Math.max(1, max - min)
  const trackRef = useRef<HTMLDivElement>(null)
  const valueRef = useRef(value)
  const changeRef = useRef(onChange)
  const rafRef = useRef<number | null>(null)
  const pointerRef = useRef<number | null>(null)
  const [dragging, setDragging] = useState(false)

  valueRef.current = value
  changeRef.current = onChange

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  // 松手 / 键盘操作后吸附到整数档位：轻微阻尼的弹簧，带一点点回弹手感
  const animateTo = useCallback(
    (target: number) => {
      stopAnimation()
      const emit = (next: number) => {
        valueRef.current = next
        changeRef.current(next)
      }
      if (prefersReducedMotion()) {
        emit(target)
        return
      }
      const stiffness = 230
      const damping = 27
      let current = valueRef.current
      let velocity = 0
      let last = performance.now()

      const step = (now: number) => {
        const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000))
        last = now
        const acceleration = -stiffness * (current - target) - damping * velocity
        velocity += acceleration * dt
        current += velocity * dt

        if (Math.abs(current - target) < 0.001 && Math.abs(velocity) < 0.02) {
          emit(target)
          rafRef.current = null
          return
        }
        emit(current)
        rafRef.current = requestAnimationFrame(step)
      }

      rafRef.current = requestAnimationFrame(step)
    },
    [stopAnimation],
  )

  useEffect(() => stopAnimation, [stopAnimation])

  /** 与 CSS 变量 --track-pad 同源，保证滑块行程与刻度对齐 */
  const readTrackPad = () => {
    const element = trackRef.current
    if (!element) return 24
    const parsed = parseFloat(getComputedStyle(element).getPropertyValue('--track-pad'))
    return Number.isFinite(parsed) ? parsed : 24
  }

  const valueFromClientX = (clientX: number) => {
    const element = trackRef.current
    if (!element) return valueRef.current
    const rect = element.getBoundingClientRect()
    const usable = rect.width - readTrackPad() * 2
    if (usable <= 0) return valueRef.current
    const ratio = clamp((clientX - rect.left - readTrackPad()) / usable, 0, 1)
    return min + ratio * range
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    stopAnimation()
    pointerRef.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    // 直接点击轨道某处时用弹簧平滑过渡过去，避免画面瞬间切换
    animateTo(valueFromClientX(event.clientX))
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerRef.current !== event.pointerId) return
    // 一旦开始拖动，就完全跟随指针，不再做补间
    stopAnimation()
    const next = valueFromClientX(event.clientX)
    valueRef.current = next
    changeRef.current(next)
  }

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerRef.current !== event.pointerId) return
    pointerRef.current = null
    setDragging(false)
    const target = clamp(Math.round(valueFromClientX(event.clientX)), min, max)
    animateTo(target)
  }

  const handlePointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerRef.current !== event.pointerId) return
    pointerRef.current = null
    setDragging(false)
    animateTo(clamp(Math.round(valueRef.current), min, max))
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const current = Math.round(valueRef.current)
    let target = current
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') target = current - 1
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') target = current + 1
    else if (event.key === 'PageDown') target = current - 5
    else if (event.key === 'PageUp') target = current + 5
    else if (event.key === 'Home') target = min
    else if (event.key === 'End') target = max
    else return
    event.preventDefault()
    animateTo(clamp(target, min, max))
  }

  if (stages.length === 0) return null

  const safeValue = clamp(value, min, max)
  const ratio = (safeValue - min) / range
  const activeTick = Math.round(safeValue)
  const ticks = Array.from({ length: Math.round(range) + 1 }, (_, index) => min + index)
  const stageByPosition = new Map(stages.map((stage) => [stage.position, stage]))

  let activeStageIndex = 0
  let bestDistance = Infinity
  stages.forEach((stage, index) => {
    const distance = Math.abs(safeValue - stage.position)
    if (distance < bestDistance) {
      bestDistance = distance
      activeStageIndex = index
    }
  })
  const activeStage = stages[activeStageIndex]

  /** 随滑杆推动的大肥鱼贴图：-13 及以下被压力压垮，+13 及以上最强形态 */
  const pusher =
    safeValue <= -13
      ? { id: 'pressure', label: '压力一只蓝色大肥鱼？', image: stickerPressure }
      : safeValue >= 13
        ? { id: 'strongest', label: '最强！', image: stickerStrongest }
        : { id: 'push', label: '实测启动！', image: stickerPush }

  return (
    <section
      className={['rheostat', dragging ? 'is-dragging' : '', className ?? ''].join(' ').trim()}
    >
      <div className="rheostat__head">
        <span className="rheostat__title">{title}</span>
        <span className="rheostat__readout">
          <i className="rheostat__dot" aria-hidden="true" />
          <span className="rheostat__stage-name">{activeStage.title[lang]}</span>
          <span className="rheostat__value" aria-hidden="true">
            <span className="rheostat__value-unit">{levelLabel}</span>
            <span className="rheostat__value-num">{formatDial(activeTick)}</span>
          </span>
        </span>
      </div>

      <div
        ref={trackRef}
        className="rheostat__track"
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={activeTick}
        aria-valuetext={valueText(activeTick, activeStage.title[lang])}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
      >
        <div className="rheostat__rail">
          <div className="rheostat__coil" />
          <div className="rheostat__inner">
            <div className="rheostat__fill" style={{ width: `${ratio * 100}%` }} />
            {ticks.map((tick) => {
              const stageHere = stageByPosition.get(tick)
              const classes = ['rheostat__tick']
              if (stageHere) classes.push('is-stage')
              if (tick === activeTick) classes.push('is-active')
              const tickStyle = {
                left: `${((tick - min) / range) * 100}%`,
                ...(stageHere
                  ? ({ '--tick-stage': hexToRgba(stageHere.accent, 0.62) } as CSSProperties)
                  : null),
              } as CSSProperties
              return <span key={tick} className={classes.join(' ')} style={tickStyle} />
            })}
          </div>
        </div>

        <span className="rheostat__terminal rheostat__terminal--start" />
        <span className="rheostat__terminal rheostat__terminal--end" />

        <div className="rheostat__knob-layer">
          <div className="rheostat__knob" style={{ left: `${ratio * 100}%` }}>
            <span className="knob__halo" />
            <span className="knob__body">
              <span className="knob__grip" />
            </span>
          </div>

          <div
            className={`rheostat__pusher pusher--${pusher.id}`}
            style={{ left: `clamp(var(--pusher-pad), ${(ratio * 100).toFixed(2)}%, calc(100% - var(--pusher-pad-right)))` }}
            title={pusher.label}
          >
            <span className="pusher__streaks" aria-hidden="true" />
            <span className="pusher__glow" aria-hidden="true" />
            <img
              key={pusher.id}
              className="pusher__img"
              src={pusher.image}
              alt=""
              draggable={false}
            />
          </div>
        </div>
      </div>

      <div className="rheostat__labels">
        <div className="rheostat__labels-inner">
          {stages.map((stage, index) => {
            const label = stage.title[lang]
            const short = stage.short?.[lang]
            const labelClass = [
              'rheostat__label',
              index === activeStageIndex ? 'is-active' : '',
              short ? 'has-short' : '',
            ]
              .join(' ')
              .trim()
            return (
              <span
                key={stage.id}
                title={label}
                className={labelClass}
                style={{ left: `${((stage.position - min) / range) * 100}%` }}
              >
                {short ? (
                  <>
                    <span className="rheostat__label-full">{label}</span>
                    <span className="rheostat__label-short">{short}</span>
                  </>
                ) : (
                  label
                )}
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}
