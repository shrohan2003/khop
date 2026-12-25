import { useSyncExternalStore } from 'react'

export type Mode = 'night' | 'day'
/** The same key is read by the small script in index.html, before the first paint. */
export const MODE_KEY = 'khop-mode'
const BAR: Record<Mode, string> = { night: '#0d121a', day: '#9fd0dc' }

const listeners = new Set<() => void>()
const switches = new Set<(mode: Mode) => void>()
const read = (): Mode => (document.documentElement.dataset.mode === 'day' ? 'day' : 'night')

export const wantsStillness = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/** `fade` lets the browser cross-fade the whole page. */
export function setMode(mode: Mode, fade = true) {
  const change = () => {
    // The loft hears of it first: its doors must know the hours of the journey before the colours change.
    switches.forEach((listener) => listener(mode))
    document.documentElement.dataset.mode = mode
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[mode])
    listeners.forEach((listener) => listener())
  }
  try {
    localStorage.setItem(MODE_KEY, mode)
  } catch {
    // Private browsing: the choice lasts for this visit.
  }
  if (fade && 'startViewTransition' in document && !wantsStillness()) document.startViewTransition(change)
  else change()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
/** Night on the server and for the first paint, so that the prerendered page fits. */
export const useMode = () => useSyncExternalStore(subscribe, read, (): Mode => 'night')

/** Tells when somebody presses the switch, just before the page changes. A page that starts with a saved choice says nothing. */
export function onSwitch(listener: (mode: Mode) => void) {
  switches.add(listener)
  return () => {
    switches.delete(listener)
  }
}
