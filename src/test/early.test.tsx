import { act, screen, waitFor } from '@testing-library/react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { bagStore } from '../lib/bag'
import { rememberEarly } from '../lib/early'
import { paths } from '../meta'

const app = (path: string) => <MemoryRouter initialEntries={[path]}><App /></MemoryRouter>
let page: HTMLElement
let root: Root | undefined

/** The page as it is built, before any script of it has run. */
function finished(path: string) {
  page.innerHTML = renderToString(app(path))
}
/** The scripts arrive, as in main.tsx. */
async function wakeUp(path: string) {
  await act(async () => {
    rememberEarly(page)
    root = hydrateRoot(page, app(path))
  })
}

beforeEach(() => {
  bagStore.set([])
  window.pressed = new Set()
  page = document.body.appendChild(document.createElement('div'))
})
afterEach(() => {
  act(() => root?.unmount())
  root = undefined
  page.remove()
})

describe('before the scripts are there', () => {
  it('keeps what was chosen and typed', async () => {
    finished('/rings')
    screen.getByLabelText<HTMLSelectElement>(/^Breed/).value = 'king'
    screen.getByLabelText<HTMLInputElement>(/^Your letters/).value = 'ROOF9'
    screen.getByRole<HTMLInputElement>('radio', { name: 'Coral' }).checked = true
    await wakeUp('/rings')
    await screen.findAllByText(/ROOF9 001/)
    expect(screen.getByRole('radio', { name: 'Coral' })).toBeChecked()
    expect(screen.getByLabelText(/^Breed/)).toHaveValue('king')
    expect(screen.getByRole('radio', { name: '10 mm' })).toBeChecked()
  })

  it('presses the buttons again in the same order, each of them once', async () => {
    finished('/products/daily-mix')
    // The option stands behind the one that is chosen in the finished page.
    screen.getByRole<HTMLInputElement>('radio', { name: /^5 kg/ }).checked = true
    const more = screen.getByRole<HTMLButtonElement>('button', { name: 'One more' })
    const add = screen.getByRole<HTMLButtonElement>('button', { name: 'Add to bag' })
    for (const button of [more, more, add, add]) window.pressed!.add(button)
    await wakeUp('/products/daily-mix')
    await waitFor(() => expect(bagStore.get()).toEqual([{ slug: 'daily-mix', option: '5kg', qty: 2 }]))
  })

  it('changes nothing on a page that nobody has touched', async () => {
    const repeated = vi.fn()
    for (const type of ['click', 'input', 'change']) page.addEventListener(type, repeated, true)
    for (const path of paths) {
      finished(path)
      await wakeUp(path)
      act(() => root!.unmount())
    }
    expect(repeated).not.toHaveBeenCalled()
  })
})
