import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Dialog } from '../components/Dialog'
import { Empty } from '../components/Empty'
import { Sums } from '../components/Sums'
import { TemplateMessage } from '../components/TemplateMessage'
import { bagStore, keyOf, lookUp, totals, zoneStore } from '../lib/bag'
import { taka } from '../lib/money'
import { useHydrated } from '../lib/persisted'
import { validate, type CheckoutForm, type Errors } from '../lib/validate'

const EMPTY: CheckoutForm = { name: '', phone: '', email: '', address: '', area: '' }
const FIELDS: { id: keyof CheckoutForm; label: string; hint?: string; type?: string; autoComplete: string; inputMode?: 'tel' | 'email' }[] = [
  { id: 'name', label: 'Name', autoComplete: 'name' },
  { id: 'phone', label: 'Mobile number', hint: '11 digits, starts with 01', type: 'tel', inputMode: 'tel', autoComplete: 'tel' },
  { id: 'address', label: 'House, road, area', hint: 'which floor is the roof on?', autoComplete: 'street-address' },
  { id: 'area', label: 'City or district', autoComplete: 'address-level2' },
  { id: 'email', label: 'Email', hint: 'if you want', type: 'email', inputMode: 'email', autoComplete: 'email' },
]

export function Checkout() {
  const lines = bagStore.use()
  const zone = zoneStore.use()
  const ready = useHydrated()
  const navigate = useNavigate()
  // What is typed lives only here, in memory. It is never saved and never sent.
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState(false)
  const element = useRef<HTMLFormElement>(null)

  if (!ready) return <div className="checkout"><h1>Checkout</h1><p className="wait" role="status">Opening your bag …</p></div>
  if (lines.length === 0) {
    return (
      <div className="checkout">
        <h1>Checkout</h1>
        <Empty title="There is nothing to pay for.">
          <p>Your bag is empty.</p>
          <Link className="button" to="/shop">To the shop</Link>
        </Empty>
      </div>
    )
  }

  const change = (id: keyof CheckoutForm, value: string) => {
    setForm((now) => ({ ...now, [id]: value }))
    if (errors[id]) setErrors((now) => ({ ...now, [id]: undefined }))
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = validate(form)
    setErrors(found)
    const wrong = FIELDS.find(({ id }) => found[id])
    if (wrong) element.current?.querySelector<HTMLInputElement>(`#${wrong.id}`)?.focus()
    else setDone(true)
  }

  return (
    <div className="checkout">
      <h1>Checkout</h1>
      <form ref={element} onSubmit={submit} noValidate>
        {FIELDS.map(({ id, label, hint, type = 'text', ...input }) => (
          <div key={id} className={`field field--${id}`}>
            <label htmlFor={id}>{label} {hint && <small>{hint}</small>}</label>
            <input id={id} type={type} {...input} value={form[id]} onChange={(event) => change(id, event.target.value)} aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `${id}-error` : undefined} />
            {errors[id] && <p className="field__error" id={`${id}-error`}>{errors[id]}</p>}
          </div>
        ))}
        <p className="checkout__pay"><b>You pay at the door</b>, in cash, when the parcel is in your hands. We never ask for card numbers.</p>
        <button type="submit" className="button">Place the order, {taka(totals(lines, zone).total)}</button>
      </form>
      <aside className="checkout__side" aria-label="Your order">
        <ul>
          {lines.map((line) => {
            const info = lookUp(line)!
            return <li key={keyOf(line)}><span><b>{line.qty} × {info.name}</b><small>{info.option}</small></span><span>{taka(info.price * line.qty)}</span></li>
          })}
        </ul>
        <Sums lines={lines} />
      </aside>
      <Dialog open={done} onClose={() => setDone(false)} title="This is a demo" className="dialog--template">
        <TemplateMessage onContinue={() => { setDone(false); navigate('/shop') }} />
      </Dialog>
    </div>
  )
}
