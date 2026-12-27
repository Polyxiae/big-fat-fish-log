export type MusicState = {
  value?: number
  activeIndex: number
  intensity?: number
  misery: number
  glory?: number
}

export type MusicEngine = {
  start: () => boolean
  stop: () => void
  setVolume: (volume: number) => void
  setState: (state: Partial<MusicState>) => void
  triggerTransition: (direction: number) => void
  destroy: () => void
}

export function createMusicEngine(): MusicEngine
