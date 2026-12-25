const PATHS = {
  menu: 'M3 6.5h18M3 12h18M3 17.5h18',
  heart: 'M12 20.3C7.2 16.6 3 13.2 3 8.9 3 6.3 5 4.4 7.4 4.4c1.9 0 3.6 1.1 4.6 2.9 1-1.8 2.7-2.9 4.6-2.9C19 4.4 21 6.3 21 8.9c0 4.3-4.2 7.7-9 11.4z',
  search: 'M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15.7 15.7 21 21',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  right: 'M4 12h15M13 6l6 6-6 6',
  check: 'M4.5 12.8 9.6 18 19.5 7',
  share: 'M12 15.5V3.5M7.5 7.5 12 3l4.5 4.5M5 12.5V20h14v-7.5',
  calendar: 'M4 6.5h16V20H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4',
  close: 'M5.5 5.5l13 13M18.5 5.5l-13 13',
  turn: 'M4 12a8 8 0 0 1 13.9-5.4L20 8.8M20 4v4.8h-4.8M20 12a8 8 0 0 1-13.9 5.4L4 15.2M4 20v-4.8h4.8',
} as const

/** One line weight, square ends, like nails and wire. */
export function Icon({ name, size = 22, filled = false }: { name: keyof typeof PATHS; size?: number; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="icon">
      <path d={PATHS[name]} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}
