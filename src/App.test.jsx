import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { StoreContext } from './context/StoreContext'
import { makeStore } from './test/utils'

vi.mock('./components/Menubar/Menubar', () => ({ default: () => <nav>menubar</nav> }))
vi.mock('./components/Footer/Footer', () => ({ default: () => <footer>footer</footer> }))
vi.mock('react-toastify', () => ({
  ToastContainer: () => <div>toasts</div>,
  toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() },
}))
vi.mock('./pages/Home/Home', () => ({ default: () => <div>home page</div> }))
vi.mock('./pages/Contact/Contact', () => ({ default: () => <div>contact page</div> }))
vi.mock('./pages/ExploreFood/ExploreFood', () => ({ default: () => <div>explore page</div> }))
vi.mock('./pages/FoodDetails/FoodDetails', () => ({ default: () => <div>food details page</div> }))
vi.mock('./pages/Cart/Cart', () => ({ default: () => <div>cart page</div> }))
vi.mock('./pages/PlaceOrder/PlaceOrder', () => ({ default: () => <div>place order page</div> }))
vi.mock('./pages/MyOrders/MyOrders', () => ({ default: () => <div>my orders page</div> }))
vi.mock('./components/Login/Login', () => ({ default: () => <div>login page</div> }))
vi.mock('./components/Register/Register', () => ({ default: () => <div>register page</div> }))

const renderAt = (route, token = '') =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <StoreContext.Provider value={makeStore({ token })}>
        <App />
      </StoreContext.Provider>
    </MemoryRouter>
  )

describe('App routes', () => {
  it('renders the chrome around every page', () => {
    renderAt('/')

    expect(screen.getByText('menubar')).toBeInTheDocument()
    expect(screen.getByText('footer')).toBeInTheDocument()
    expect(screen.getByText('toasts')).toBeInTheDocument()
  })

  it.each([
    ['/', 'home page'],
    ['/contact', 'contact page'],
    ['/explore', 'explore page'],
    ['/food/f1', 'food details page'],
    ['/cart', 'cart page'],
  ])('renders %s without a session', (route, expected) => {
    renderAt(route)

    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it.each([
    ['/order', 'login page'],
    ['/myorders', 'login page'],
    ['/login', 'login page'],
    ['/register', 'register page'],
  ])('sends a guest visiting %s to the auth screens', (route, expected) => {
    renderAt(route)

    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it.each([
    ['/order', 'place order page'],
    ['/myorders', 'my orders page'],
    ['/login', 'home page'],
    ['/register', 'home page'],
  ])('renders %s for a signed-in user', (route, expected) => {
    renderAt(route, 'tkn')

    expect(screen.getByText(expected)).toBeInTheDocument()
  })
})
