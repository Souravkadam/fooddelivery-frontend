import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { StoreContext } from '../context/StoreContext'
import { vi } from 'vitest'

export const makeFood = (overrides = {}) => ({
  id: 'f1',
  name: 'Margherita Pizza',
  description: 'Classic cheese pizza',
  price: 200,
  category: 'Pizza',
  imageUrl: 'https://example.com/pizza.jpg',
  ...overrides,
})

export const makeStore = (overrides = {}) => ({
  foodList: [],
  loading: false,
  quantities: {},
  token: '',
  increaseQty: vi.fn(),
  decreaseQty: vi.fn(),
  removeFromCart: vi.fn(),
  setQuantities: vi.fn(),
  setToken: vi.fn(),
  loadCartData: vi.fn(),
  ...overrides,
})

/**
 * Renders a component inside a StoreContext provider and a memory router.
 * Returns the render result plus the store value used, so tests can assert
 * on the mocked context actions.
 */
export const renderWithStore = (ui, { store = {}, route = '/' } = {}) => {
  const value = makeStore(store)
  const result = render(
    <MemoryRouter initialEntries={[route]}>
      <StoreContext.Provider value={value}>{ui}</StoreContext.Provider>
    </MemoryRouter>
  )
  return { ...result, store: value }
}
