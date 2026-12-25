import { DELIVERY, totals, zoneStore, type BagLine, type Zone } from '../lib/bag'
import { taka } from '../lib/money'

/** Goods, weight, delivery and total. The place of delivery is chosen here. */
export function Sums({ lines }: { lines: BagLine[] }) {
  const zone = zoneStore.use()
  const sum = totals(lines, zone)
  return (
    <div className="sums">
      <fieldset className="zones">
        <legend>Delivery</legend>
        {(Object.keys(DELIVERY) as Zone[]).map((id) => (
          <label key={id}><input type="radio" name="zone" checked={zone === id} onChange={() => zoneStore.set(id)} /> <span>{DELIVERY[id].name}</span></label>
        ))}
      </fieldset>
      <dl aria-live="polite">
        <div><dt>Goods</dt><dd>{taka(sum.goods)}</dd></div>
        <div><dt>Delivery, {sum.kg} kg</dt><dd>{taka(sum.delivery)}</dd></div>
        <div className="sums__total"><dt>Total</dt><dd>{taka(sum.total)}</dd></div>
      </dl>
      <p className="sums__rule">{taka(DELIVERY[zone].base)} for the first 2 kg, then {taka(DELIVERY[zone].kilo)} a kilo. Never more than a small van, {taka(DELIVERY[zone].van)}.</p>
    </div>
  )
}
