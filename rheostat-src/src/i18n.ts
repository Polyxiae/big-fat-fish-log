export type Lang = 'zh' | 'en'

export type Copy = {
  /** 顶栏品牌名 */
  brand: string
  /** 顶栏副标题 */
  brandSub: string
  /** 文档标题 */
  pageTitle: string
  /** 变祖器面板左上角标题 */
  panelTitle: string
  /** 数值徽标前的单位 */
  level: string
  /** 当前位阶：第几档 / 共几档 */
  eyebrow: (index: number, total: number) => string
  hint: string
  ariaSlider: string
  ariaLang: string
  ariaTheme: string
  ariaLight: string
  ariaDark: string
  valueText: (value: number, stage: string) => string
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/** 把 -15..15 的档位格式化为带正负号的读数，例如 +3 / −13 / 0 */
export const formatDial = (value: number) => {
  const rounded = Math.round(value)
  if (rounded > 0) return `+${rounded}`
  if (rounded < 0) return `−${Math.abs(rounded)}`
  return '0'
}

export const COPY: Record<Lang, Copy> = {
  zh: {
    brand: '大肥鱼变祖器',
    brandSub: '31 个档位 · −15 → +15',
    pageTitle: '大肥鱼变祖器',
    panelTitle: '大肥鱼变祖器',
    level: '档位',
    eyebrow: (index, total) => `第 ${pad2(index)} 档 · 共 ${pad2(total)} 档`,
    hint: '拖动旋钮，或用 ← → 微调档位',
    ariaSlider: '滑动变祖器档位',
    ariaLang: '切换语言',
    ariaTheme: '切换深浅色模式',
    ariaLight: '浅色模式',
    ariaDark: '深色模式',
    valueText: (value, stage) => `档位 ${formatDial(value)}，${stage}`,
  },
  en: {
    brand: "Big Fat Fish's Rheostat",
    brandSub: '31 detents · −15 to +15',
    pageTitle: "Big Fat Fish's Rheostat",
    panelTitle: "Big Fat Fish's Rheostat",
    level: 'LEVEL',
    eyebrow: (index, total) => `TIER ${pad2(index)} / ${pad2(total)}`,
    hint: 'Drag the knob, or fine-tune with ← →',
    ariaSlider: 'Ancestor stage dial',
    ariaLang: 'Switch language',
    ariaTheme: 'Toggle color theme',
    ariaLight: 'Light mode',
    ariaDark: 'Dark mode',
    valueText: (value, stage) => `Level ${formatDial(value)}, ${stage}`,
  },
}
