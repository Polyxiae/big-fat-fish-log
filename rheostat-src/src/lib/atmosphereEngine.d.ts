export type AtmosphereState = {
  value?: number
  intensity: number
  misery: number
  glory: number
  activeIndex: number
  theme: 'dark' | 'light'
}

export type AtmosphereEngine = {
  setState: (state: Partial<AtmosphereState>) => void
  triggerBurst: (dir: number) => void
  resize: () => void
  destroy: () => void
}

export function createAtmosphereEngine(
  canvas: HTMLCanvasElement,
  options?: {
    reducedMotion?: () => boolean
    onFlash?: (amount: number, rgb: string) => void
  },
): AtmosphereEngine
