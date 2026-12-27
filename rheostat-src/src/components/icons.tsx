type IconProps = {
  size?: number
}

export function FishMark({ size = 20 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        d="M17.2 12c-2.2-3-5.3-4.8-8.7-4.8C5.2 7.2 3.3 9.4 2.6 12c.7 2.6 2.6 4.8 5.9 4.8 3.4 0 6.5-1.8 8.7-4.8Z"
        fill="currentColor"
      />
      <path d="M17.2 12l4.3-3.5c-.5 2.3-.5 4.7 0 7L17.2 12Z" fill="currentColor" />
      <circle cx="7.3" cy="10.9" r="1.15" fill="var(--fish-eye, #1E3A5F)" />
    </svg>
  )
}

export function SunIcon({ size = 15 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6" />
    </svg>
  )
}

export function MoonIcon({ size = 15 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.3 14.7A8.4 8.4 0 0 1 9.3 3.7a8.4 8.4 0 1 0 11 11Z" />
    </svg>
  )
}
