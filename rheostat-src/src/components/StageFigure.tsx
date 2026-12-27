import { useEffect, useRef, useState } from 'react'
import type { RheostatStage } from '../data/stages'
import './StageFigure.css'

/** 旧图完全淡出消失所需时长（毫秒） */
const FADE_OUT_MS = 180
/** 新图在原位淡入出现所需时长（毫秒） */
const FADE_IN_MS = 200

type StageFigureProps = {
  stages: RheostatStage[]
  /** 与 stages 一一对应的权重 */
  weights: number[]
  /** 当前连续档位值，用来驱动外圈刻度环的转动 */
  value: number
}

/**
 * 角色舞台：六张透明底立绘严格串行切换，任何时刻最多只显示一张图。
 * 目标档位变化时，先让当前图淡化至完全消失，再让下一张图在原位置淡入出现，
 * 两张图不会同时出现，避免重影；图片本身不做任何位移、缩放或漂浮。
 */
export function StageFigure({ stages, weights, value }: StageFigureProps) {
  // 权重最大的档位即当前目标图片
  let targetIndex = 0
  weights.forEach((weight, index) => {
    if (weight > weights[targetIndex]) targetIndex = index
  })

  const [shownIndex, setShownIndex] = useState(targetIndex)
  const [phase, setPhase] = useState<'idle' | 'out' | 'in'>('idle')
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    if (targetIndex === shownIndex) return

    // 拖动过程中目标频繁变化时，清掉旧计时器，避免画面闪烁
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []

    // 第一步：当前图淡出，直至完全消失
    setPhase('out')
    const outTimer = window.setTimeout(() => {
      // 第二步：旧图卸载后，新图在同一位置淡入出现
      setShownIndex(targetIndex)
      setPhase('in')
      const inTimer = window.setTimeout(() => setPhase('idle'), FADE_IN_MS)
      timersRef.current.push(inTimer)
    }, FADE_OUT_MS)
    timersRef.current.push(outTimer)

    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current = []
    }
  }, [targetIndex, shownIndex])

  const stage = stages[shownIndex]

  return (
    <div className="figure" aria-hidden="true">
      <span className="figure__aura" />
      <span className="figure__ring" style={{ transform: `rotate(${(value * 2.4).toFixed(2)}deg)` }} />
      <span className="figure__shadow" />

      <div className="figure__float">
        {stage && (
          <img
            key={stage.id}
            className={`figure__img figure__img--${phase}`}
            src={stage.image}
            alt=""
            draggable={false}
          />
        )}
      </div>
    </div>
  )
}
