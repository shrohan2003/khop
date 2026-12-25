import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { MADE, PRODUCTS } from '../data/products'
import { bagStore, wishStore } from '../lib/bag'
import { MODE_KEY, onSwitch, setMode } from '../lib/mode'

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))

beforeEach(() => {
  bagStore.set([])
  wishStore.set([])
  localStorage.clear()
  document.documentElement.dataset.mode = 'night'
})

describe('night and day', () => {
  it('starts at night and remembers day mode', async () => {
    open('/shop')
    expect(document.documentElement.dataset.mode).toBe('night')
    await press('Switch to day mode')
    expect(document.documentElement.dataset.mode).toBe('day')
    expect(localStorage.getItem(MODE_KEY)).toBe('day')
    expect(screen.getByRole('button', { name: 'Switch to night mode' })).toBeInTheDocument()
    act(() => setMode('night', false))
    expect(localStorage.getItem(MODE_KEY)).toBe('night')
  })
  it('tells the loft of the journey before the colours change, so that the doors keep their hours', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((media) => ({ matches: false, media, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as MediaQueryList)
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ bottom: 800 } as DOMRect)
    const { container } = open('/')
    const seen: unknown[] = []
    const end = onSwitch(() => seen.push(document.documentElement.dataset.mode, container.querySelector('.is-flying-out') !== null))
    act(() => setMode('day', false))
    expect(seen).toEqual(['night', true])
    end()
    vi.restoreAllMocks()
  })
})

describe('shop', () => {
  it('shows the whole wall and finds things by Bangla name', async () => {
    open('/shop')
    expect(screen.getByText(`${PRODUCTS.length + MADE.length} things`)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Search the shop'), { target: { value: 'মাটির সরা' } })
    expect(await screen.findByText('1 thing')).toBeInTheDocument()
    expect(screen.getByText('Clay nest bowl')).toBeInTheDocument()
  })

  it('shows the choices of a shared link and takes the waiting sign away', () => {
    document.documentElement.classList.add('has-choices')
    open('/shop?q=bowl&hole=nest')
    expect(document.documentElement).not.toHaveClass('has-choices')
    expect(screen.getByLabelText('Search the shop')).toHaveValue('bowl')
    expect(screen.getByRole('button', { name: 'Nest' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Daily mix')).not.toBeInTheDocument()
  })
  it('helps when nothing matches', async () => {
    open('/shop')
    fireEvent.change(screen.getByLabelText('Search the shop'), { target: { value: 'zebra' } })
    expect(await screen.findByText('This hole is empty.')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Search the shop'), { target: { value: 'কবুতর' } })
    expect(await screen.findByText(/^We sell no birds\. Everything else/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Search the shop'), { target: { value: 'jacobin' } })
    expect(await screen.findByRole('link', { name: 'Jacobin' })).toHaveAttribute('href', '/breeds?breed=jacobin')
    await press('Show the whole wall')
    expect(await screen.findByText(`${PRODUCTS.length + MADE.length} things`)).toBeInTheDocument()
  })

  it('looks on the rest of the wall when one hole has nothing', async () => {
    open('/shop?q=basket&hole=water')
    expect(screen.getByText('0 things')).toBeInTheDocument()
    await press('Show them')
    expect(screen.getByLabelText('Search the shop')).toHaveValue('basket')
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Wicker race basket')).toBeInTheDocument()
  })

  it('puts a chosen option into the bag', async () => {
    open('/products/clay-bowl')
    await userEvent.click(screen.getByRole('radio', { name: /Pair/ }))
    await press('One more')
    await press('Add to bag')
    expect(bagStore.get()).toEqual([{ slug: 'clay-bowl', option: 'pair', qty: 2 }])
    expect(screen.getByRole('link', { name: 'Bag, 2 things' })).toBeInTheDocument()
  })
})

describe('tools', () => {
  it('mixes feed by the handful and puts it into the bag', async () => {
    open('/mixer')
    const grains = within(screen.getByRole('list', { name: 'Throw in a handful' }))
    for (const name of [/Maize/, /Peas/]) await userEvent.click(grains.getByRole('button', { name }))
    expect(grains.getByRole('button', { name: /Maize.*now 50%/ })).toBeInTheDocument()
    await press('Put my mix in the bag')
    expect(bagStore.get()).toEqual([{ slug: 'my-mix', option: '5kg', qty: 1, made: 'm50p50' }])
    await press('Take back')
    expect(grains.getByRole('button', { name: /Maize.*now 100%/ })).toBeInTheDocument()
  })

  it('gives a ring the size of the breed', async () => {
    open('/rings')
    await userEvent.selectOptions(screen.getByLabelText(/Breed/), 'siraji')
    expect(screen.getByRole('radio', { name: '11 mm' })).toBeChecked()
    fireEvent.change(screen.getByLabelText(/Your letters/), { target: { value: 'roof 7' } })
    // Once under the ring, and once on the flat ring that stands in where there is no WebGL.
    expect(screen.getAllByText('BD 26 ROOF7 001').length).toBeGreaterThan(0)
    await press(/Put 10 rings in the bag/)
    expect(bagStore.get()[0]?.made).toBe('11-neck-26-ROOF7-1-10')
  })

  it('puts the planned list into the bag, without what was left out', async () => {
    open('/planner?pairs=2')
    const list = within(screen.getByRole('region', { name: 'What to buy' }))
    const boxes = list.getAllByRole('checkbox')
    await userEvent.click(boxes[0]!)
    await userEvent.click(list.getByRole('button', { name: /in the bag/ }))
    expect(bagStore.get()).toHaveLength(boxes.length - 1)
  })

  it('counts the days from the second egg', () => {
    open('/eggs?egg=2026-12-25')
    expect(screen.getByText('11 to 13 Jan')).toBeInTheDocument()
  })
})

describe('checkout', () => {
  it('shows the template message instead of placing an order, and keeps nothing', async () => {
    const request = vi.spyOn(globalThis, 'fetch')
    bagStore.set([{ slug: 'clay-bowl', option: 'pair', qty: 1 }])
    open('/checkout')
    await press('Place the order, ৳252')
    expect(screen.getByLabelText(/^Name/)).toHaveFocus()
    expect(screen.getByText(/Enter an 11-digit mobile number/)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/^Name/), 'Test Person')
    await userEvent.type(screen.getByLabelText(/Mobile number/), '01712345678')
    await userEvent.type(screen.getByLabelText(/House, road/), 'House 1, Road 2')
    await userEvent.type(screen.getByLabelText(/City or district/), 'Dhaka')
    await press('Place the order, ৳252')
    expect(screen.getByRole('heading', { name: 'This is just a template. You can have one made for your company.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ask for a shop like this' })).toHaveAttribute('href', 'https://shanjidul-rohan.netlify.app/#contact')
    expect(JSON.stringify({ ...localStorage })).not.toContain('Test Person')
    expect(request).not.toHaveBeenCalled()
  })
})
