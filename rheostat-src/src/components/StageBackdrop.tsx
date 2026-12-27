import type { CSSProperties } from 'react'
import type { RheostatStage, Theme } from '../data/stages'
import './StageBackdrop.css'

type StageBackdropProps = {
  stages: RheostatStage[]
  /** 与 stages 一一对应的权重，和为 1 */
  weights: number[]
  theme: Theme
}

/**
 * 全屏背景层：每个档位一层渐变，按权重叠加。
 * 权重最大的那层保持不透明垫底，另一层按自身权重盖在上面，
 * 这样两层的混合结果严格等于线性插值，过渡途中不会整体发灰。
 */
export function StageBackdrop({ stages, weights, theme }: StageBackdropProps) {
  let dominant = 0
  weights.forEach((weight, index) => {
    if (weight > weights[dominant]) dominant = index
  })

  return (
    <div className="backdrop" aria-hidden="true">
      {stages.map((stage, index) => {
        const weight = weights[index] ?? 0
        const isDominant = index === dominant
        const style: CSSProperties = {
          opacity: isDominant ? 1 : weight,
          visibility: weight <= 0.001 ? 'hidden' : 'visible',
          zIndex: isDominant ? 0 : 1,
          backgroundImage: stage.background[theme],
        }
        return <div key={stage.id} className="backdrop__layer" style={style} />
      })}
      <div className="backdrop__vignette" />
    </div>
  )
}
