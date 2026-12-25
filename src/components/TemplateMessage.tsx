import { PORTFOLIO_CONTACT } from '../data/site'
import { RingStamp } from './RingStamp'

/** The end of every checkout in this demo. */
export function TemplateMessage({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="template">
      <RingStamp text="KHOP 000" colour="neck" />
      <h2>This is just a template. You can have one made for your company.</h2>
      <p>Nothing was ordered, and nothing that you typed was sent or saved. Khop is a demo store. The birds are not disappointed, they ate this morning.</p>
      <div className="template__actions">
        <a className="button" href={PORTFOLIO_CONTACT} target="_blank" rel="noopener">Ask for a shop like this</a>
        <button type="button" className="button button--quiet" onClick={onContinue}>Go on looking around</button>
      </div>
    </div>
  )
}
