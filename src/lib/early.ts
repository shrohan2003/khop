/**
 * On a slow phone the finished page stands there a second or two before its scripts.
 * What a visitor presses or fills in until then is done again as soon as React listens.
 */
type Field = HTMLInputElement | HTMLSelectElement

declare global {
  interface Window {
    /** The buttons that were pressed so far, kept by the small script in index.html. */
    pressed?: Set<HTMLButtonElement>
  }
}

let toRepeat: (() => void)[] = []

const isMark = (input: HTMLInputElement) => input.type === 'checkbox' || input.type === 'radio'

function isChanged(field: Field) {
  if (field instanceof HTMLSelectElement) return !field.selectedOptions[0]?.defaultSelected
  return isMark(field) ? field.checked !== field.defaultChecked : field.value !== field.defaultValue
}

/** React notices a new value only when it is set past React, as the browser does it. */
function fill(field: Field, value: string) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!.call(field, value)
  field.dispatchEvent(new Event(field instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
}

/** How to change a field again. A radio button that has lost its mark needs nothing: the new one does it. */
function changeOf(field: Field) {
  const { value } = field
  if (field instanceof HTMLSelectElement || !isMark(field)) return () => fill(field, value)
  return field.checked || field.type === 'checkbox' ? () => field.click() : () => {}
}

/** Puts a field back as the page was built. */
function takeBack(field: Field) {
  if (field instanceof HTMLSelectElement) return
  if (isMark(field)) field.checked = field.defaultChecked
  else field.value = field.defaultValue
}

/** Right before React takes over the page. */
export function rememberEarly(root: HTMLElement) {
  const changed = [...root.querySelectorAll<Field>('input, select')].filter(isChanged)
  // Somebody who gets no answer presses twice: that counts once.
  const buttons = [...(window.pressed ?? [])].map((button) => () => button.click())
  toRepeat = [...changed.map(changeOf), ...buttons]
  // Only now, because one radio button takes the mark from another.
  changed.forEach(takeBack)
  window.pressed = undefined
}

/** When the page is alive. One after the other, so that "One more" is done before "Add to bag". */
export async function repeatEarly() {
  for (const again of toRepeat.splice(0)) {
    again()
    await new Promise((done) => setTimeout(done))
  }
}
