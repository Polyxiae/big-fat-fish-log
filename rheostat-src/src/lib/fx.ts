import { VALUE_MAX, VALUE_MIN } from '../data/stages'

export type Mood = {
  /** 全量程归一化：0 = 最惨，1 = 最强 */
  intensity: number
  /** 惨度权重：低档拉满，中高档归零 */
  misery: number
  /** 神格权重：中高档逐步拉满 */
  glory: number
  /** 惨度百分比读数（0 ~ 100） */
  miseryPct: number
  /** 神格百分比读数（0 ~ 100） */
  divinityPct: number
  /** 背景装饰字（纯氛围，与档位名无关） */
  seal: string
  /** 状态提示（纯氛围，不改动档位名） */
  status: { zh: string; en: string }
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

/**
 * 把连续档位值换算成"惨 / 强"两极化氛围参数。
 * 低档（-15 ~ -3）暴雨压顶，中档（-3 ~ +3） stagnant，
 * 高档（+3 ~ +15）圣光层层加码，直到鱼祖档位全屏过载。
 */
export function getMood(value: number, activeIndex: number): Mood {
  const intensity = clamp((value - VALUE_MIN) / (VALUE_MAX - VALUE_MIN), 0, 1)
  const misery = Math.pow(clamp((0.42 - intensity) / 0.42, 0, 1), 1.15)
  const glory = Math.pow(clamp((intensity - 0.52) / 0.48, 0, 1), 1.05)

  const seals = ['惨', '惨', '闲', '跃', '圣', '祖']
  const statuses: Array<{ zh: string; en: string }> = [
    { zh: '濒临翻肚 · 惨度爆表', en: 'BELLY-UP · CRITICAL' },
    { zh: '暴雨连绵 · 电量告急', en: 'STORMLOCK · 1% BATTERY' },
    { zh: '原地泡发 · 请勿打扰', en: 'SOAKING · DO NOT DISTURB' },
    { zh: '能量回涌 · 开始发光', en: 'RECHARGING · SPARK ON' },
    { zh: '圣光加冕 · 全场静默', en: 'HALO ON · ALL HAIL' },
    { zh: '神格过载 · 无敌领域', en: 'OVERDRIVE · INVINCIBLE' },
  ]

  return {
    intensity,
    misery,
    glory,
    miseryPct: Math.round(misery * 100),
    divinityPct: Math.round(glory * 100),
    seal: seals[activeIndex] ?? seals[0],
    status: statuses[activeIndex] ?? statuses[0],
  }
}
