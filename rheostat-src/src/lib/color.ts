export type Rgb = [number, number, number]

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const parseHex = (hex: string): Rgb => {
  const raw = hex.replace('#', '')
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

export const toHex = (rgb: Rgb) =>
  '#' +
  rgb
    .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
    .join('')

export const mixRgb = (a: Rgb, b: Rgb, ratio: number): Rgb =>
  [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * ratio) as Rgb

export const mixHex = (from: string, to: string, ratio: number) =>
  toHex(mixRgb(parseHex(from), parseHex(to), ratio))

export const rgba = (rgb: Rgb, alpha: number) =>
  `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${alpha})`

export const hexToRgba = (hex: string, alpha: number) => rgba(parseHex(hex), alpha)
