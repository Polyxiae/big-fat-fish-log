import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Lang } from '../i18n'
import './MusicControl.css'

type MusicControlProps = {
  lang: Lang
  activeIndex: number
  playing: boolean
  volume: number
  onTogglePlay: () => void
  onVolumeChange: (volume: number) => void
}

const TRACKS: Array<{ zh: string; en: string }> = [
  { zh: '《See You Again》· It’s been a long day + 密集滚雷', en: '"See You Again" · Heavy Thunder' },
  { zh: '雨夜残响 · 雷声渐弱', en: 'Storm Echo · Distant Thunder' },
  { zh: '深海慢调 · 念念有鱼', en: 'Deep Diving · Bubble Drift' },
  { zh: 'FISHION · 弹跳合成器', en: 'FISHION · Bouncy Synth' },
  { zh: '圣光颂 · 光环加冕', en: 'Halo Hymn · Ascending Choir' },
  { zh: '《无敌》· 无敌是多么，多么寂寞 + 帝王之音', en: '"Invincible" · Imperial Bells & Drums' },
]

function MusicIcon({ playing }: { playing: boolean }) {
  return (
    <svg className={`music-icon ${playing ? 'is-playing' : ''}`} viewBox="0 0 24 24" fill="none">
      <path
        d="M9 17.5V6.2l10-2v11.3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6.5" cy="17.8" r="2.6" fill="currentColor" />
      <circle cx="16.5" cy="15.8" r="2.6" fill="currentColor" />
      <g className="music-icon__bars">
        <line x1="2" y1="9" x2="2" y2="15" />
        <line x1="22" y1="7" x2="22" y2="17" />
      </g>
    </svg>
  )
}

export function MusicControl({
  lang,
  activeIndex,
  playing,
  volume,
  onTogglePlay,
  onVolumeChange,
}: MusicControlProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const track = TRACKS[activeIndex] ?? TRACKS[0]
  const volPct = Math.round(volume * 100)

  useEffect(() => {
    if (!open) return
    const onOutside = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onOutside)
    return () => document.removeEventListener('pointerdown', onOutside)
  }, [open])

  const handleButton = () => {
    if (!playing) onTogglePlay()
    setOpen((prev) => !prev)
  }

  return (
    <div className="music" ref={rootRef}>
      <button
        type="button"
        className={`music__btn ${playing ? 'is-on' : ''} ${open ? 'is-open' : ''}`}
        aria-label={lang === 'zh' ? '音乐与音量' : 'Music and volume'}
        aria-pressed={playing}
        title={lang === 'zh' ? '音乐 / 音量' : 'Music / Volume'}
        onClick={handleButton}
      >
        <MusicIcon playing={playing} />
        <span className="music__btn-text">{lang === 'zh' ? '音乐' : 'MUSIC'}</span>
      </button>

      {open && (
        <div className="music__panel" role="group" aria-label={lang === 'zh' ? '音量控制' : 'Volume control'}>
          <div className="music__panel-head">
            <span className="music__panel-title">
              {lang === 'zh' ? '变祖器 BGM' : 'RHEOSTAT BGM'}
            </span>
            <button
              type="button"
              className={`music__play ${playing ? 'is-on' : ''}`}
              onClick={onTogglePlay}
            >
              {playing
                ? lang === 'zh'
                  ? '暂停'
                  : 'PAUSE'
                : lang === 'zh'
                  ? '播放'
                  : 'PLAY'}
            </button>
          </div>

          <p className="music__track" title={track[lang]}>
            {track[lang]}
          </p>

          <div className="music__volume">
            <span className="music__vol-label">{lang === 'zh' ? '音量' : 'VOL'}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={volPct}
              aria-label={lang === 'zh' ? '音乐音量' : 'Music volume'}
              style={{ '--vol-pct': `${volPct}%` } as CSSProperties}
              onChange={(event) => onVolumeChange(Number(event.target.value) / 100)}
            />
            <span className="music__vol-num">{volPct}%</span>
          </div>
        </div>
      )}
    </div>
  )
}
