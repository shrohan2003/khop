import type { ReactNode } from 'react'
import { Photo } from './Photo'

/** A hole with nobody in it, what that means, and a way on. */
export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty__hole hole"><Photo name="goods/empty" alt="" sizes="(min-width: 700px) 300px, 100vw" /></div>
      <div className="empty__text">
        <p className="empty__title">{title}</p>
        {children}
      </div>
    </div>
  )
}
