import type { Lang } from '../i18n'
import { parseHex, toHex, type Rgb } from '../lib/color'
import stage01 from '../assets/stages/stage-01-stray.webp'
import stage02 from '../assets/stages/stage-02-tired.webp'
import stage03 from '../assets/stages/stage-03-idle.webp'
import stage04 from '../assets/stages/stage-04-caviar.webp'
import stage05 from '../assets/stages/stage-05-sage.webp'
import stage06 from '../assets/stages/stage-06-ancestor.webp'

export type Theme = 'dark' | 'light'

export type RheostatStage = {
  /** 唯一标识 */
  id: string
  /** 该档位在刻度盘上的位置（落在 VALUE_MIN ~ VALUE_MAX 之间） */
  position: number
  /** 档位名：显示在标题与刻度标签上 */
  title: Record<Lang, string>
  /** 窄屏刻度标签用的短名（缺省时沿用 title） */
  short?: Record<Lang, string>
  /** 一句话注脚 */
  tagline: Record<Lang, string>
  /** 该档位主色，用于高光、刻度与滑块光晕 */
  accent: string
  /** 角色图为透明底，背景按主题各配一套渐变 */
  background: Record<Theme, string>
  /** 透明底角色图 */
  image: string
}

/** 刻度范围：-15 ~ +15，共 31 个可调档位 */
export const VALUE_MIN = -15
export const VALUE_MAX = 15

/**
 * 六个档位的定义。position 即它们在刻度盘上的落点，
 * 图片交叉淡入淡出的区间也由相邻 position 决定。
 */
export const STAGES: RheostatStage[] = [
  {
    id: 'stray',
    position: -13,
    title: { zh: '路边一条', en: 'Curb Stray' },
    short: { zh: '路边一条', en: 'Curb Stray' },
    tagline: {
      zh: '瘫在路边，连咸鱼都懒得翻身。',
      en: 'Slumped on the curb, too tired to even flip over.',
    },
    accent: '#8B99B3',
    background: {
      dark: 'radial-gradient(120% 92% at 50% 8%, #2B3448 0%, #18202F 40%, #0B0F17 76%, #06080D 100%)',
      light: 'radial-gradient(120% 92% at 50% 6%, #F0F3F8 0%, #DDE3EE 46%, #C4CEDD 100%)',
    },
    image: stage01,
  },
  {
    id: 'tired',
    position: -8,
    title: { zh: '鲸疲力竭', en: 'Whaled Out' },
    short: { zh: '鲸疲力竭', en: 'Whaled' },
    tagline: {
      zh: '眼泪流干，力气也见了底。',
      en: 'Out of tears and out of steam.',
    },
    accent: '#6F88E6',
    background: {
      dark: 'radial-gradient(120% 92% at 50% 8%, #27345F 0%, #151E3D 42%, #0A0E1D 78%, #05070F 100%)',
      light: 'radial-gradient(120% 92% at 50% 6%, #E7EDFC 0%, #CFDAF5 46%, #B2C1E6 100%)',
    },
    image: stage02,
  },
  {
    id: 'idle',
    position: -3,
    title: { zh: '念念有鱼', en: 'Deep Diving' },
    short: { zh: '念念有鱼', en: 'Diving' },
    tagline: {
      zh: '托着腮发呆，把日子泡成一杯茶。',
      en: 'Chin in hand, soaking the day like tea leaves.',
    },
    accent: '#44B6DB',
    background: {
      dark: 'radial-gradient(120% 92% at 50% 8%, #1D3F55 0%, #102636 42%, #08121B 78%, #04090E 100%)',
      light: 'radial-gradient(120% 92% at 50% 6%, #E3F2FB 0%, #C4E1F1 46%, #A2CBE4 100%)',
    },
    image: stage03,
  },
  {
    id: 'caviar',
    position: 3,
    title: { zh: '鱼子酱', en: 'FISHION' },
    tagline: {
      zh: '原地弹起，今天也要闪闪发光。',
      en: 'Bounces right up — sparkling, no matter what.',
    },
    accent: '#33CBC2',
    background: {
      dark: 'radial-gradient(115% 88% at 50% 6%, #14607B 0%, #0D3A52 42%, #071B27 78%, #030C12 100%)',
      light: 'radial-gradient(115% 88% at 50% 4%, #DFF8F5 0%, #B8E9E6 46%, #8FD4D3 100%)',
    },
    image: stage04,
  },
  {
    id: 'sage',
    position: 8,
    title: { zh: '鱼圣', en: 'Holy Mackerel' },
    tagline: {
      zh: '光环加冕，所到之处皆为浪。',
      en: 'Halo on, crown ready, every step a wave.',
    },
    accent: '#F2C14E',
    background: {
      dark: 'radial-gradient(110% 82% at 50% 0%, rgba(242, 193, 78, 0.26) 0%, rgba(242, 193, 78, 0) 56%), radial-gradient(120% 92% at 50% 10%, #3B3260 0%, #1D1934 44%, #0C0A19 80%, #06050D 100%)',
      light: 'radial-gradient(110% 82% at 50% 0%, rgba(255, 212, 116, 0.85) 0%, rgba(255, 212, 116, 0) 58%), radial-gradient(120% 92% at 50% 8%, #FCF3DD 0%, #F2DDB1 48%, #E3C586 100%)',
    },
    image: stage05,
  },
  {
    id: 'ancestor',
    position: 13,
    title: { zh: '鱼祖', en: 'Fish Patriarch' },
    short: { zh: '鱼祖', en: 'Patriarch' },
    tagline: {
      zh: '鱼袍加身，从此只负责被仰望。',
      en: 'Robed in gold. Now she only gets admired.',
    },
    accent: '#EE8E2E',
    background: {
      dark: 'radial-gradient(110% 85% at 50% 0%, rgba(255, 190, 84, 0.38) 0%, rgba(255, 190, 84, 0) 58%), radial-gradient(120% 95% at 50% 12%, #4C2F12 0%, #2B1A09 44%, #130B04 80%, #080402 100%)',
      light: 'radial-gradient(110% 85% at 50% 0%, rgba(255, 186, 88, 0.9) 0%, rgba(255, 186, 88, 0) 60%), radial-gradient(120% 92% at 50% 8%, #FAE6C0 0%, #F0CA8C 48%, #DDA964 100%)',
    },
    image: stage06,
  },
]

/**
 * 把连续档位值换算成每张图的权重：相邻两个档位之间线性交叉淡入淡出，
 * 权重之和恒为 1；低于首个档位或高于末个档位时钳制到首/尾档。
 */
export function getStageWeights(value: number): number[] {
  const count = STAGES.length
  const weights = new Array<number>(count).fill(0)
  if (count === 0) return weights

  const first = STAGES[0]
  const last = STAGES[count - 1]
  if (value <= first.position) {
    weights[0] = 1
    return weights
  }
  if (value >= last.position) {
    weights[count - 1] = 1
    return weights
  }

  for (let i = 0; i < count - 1; i++) {
    const a = STAGES[i].position
    const b = STAGES[i + 1].position
    if (value >= a && value <= b) {
      const t = (value - a) / (b - a)
      weights[i] = 1 - t
      weights[i + 1] = t
      break
    }
  }
  return weights
}

/** 当前读数最接近的档位（权重最大的那一档） */
export function getActiveStageIndex(value: number): number {
  let best = 0
  let bestDistance = Infinity
  STAGES.forEach((stage, index) => {
    const distance = Math.abs(value - stage.position)
    if (distance < bestDistance) {
      bestDistance = distance
      best = index
    }
  })
  return best
}

/** 按权重混合各档位主色，得到随档位连续变化的主色 */
export function getMixedAccent(value: number): string {
  const weights = getStageWeights(value)
  const mixed: Rgb = [0, 0, 0]
  STAGES.forEach((stage, index) => {
    const weight = weights[index]
    if (weight <= 0) return
    const rgb = parseHex(stage.accent)
    mixed[0] += rgb[0] * weight
    mixed[1] += rgb[1] * weight
    mixed[2] += rgb[2] * weight
  })
  return toHex(mixed)
}
