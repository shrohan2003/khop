import { useState } from 'react'
import { Icon } from './Icon'

/** Hands the address of the page to the phone's own share sheet, or copies it. */
export function Share({ title, children }: { title: string; children: string }) {
  const [said, setSaid] = useState('')
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) return await navigator.share({ title, url })
      await navigator.clipboard.writeText(url)
      setSaid('Link copied')
    } catch (error) {
      // Closing the share sheet is not an error.
      if ((error as Error).name !== 'AbortError') setSaid('Copy the address from the address bar')
    }
  }
  return (
    <span className="share">
      <button type="button" className="textbutton" onClick={share}><Icon name="share" size={18} /> {children}</button>
      <span role="status">{said}</span>
    </span>
  )
}
