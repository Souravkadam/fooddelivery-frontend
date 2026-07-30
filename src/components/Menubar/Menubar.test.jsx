import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Menubar from './Menubar'
import { renderWithStore } from '../../test/utils'

const navigate = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
}))

describe('Menubar', () => {
  it('shows login and register actions for a guest', async () => {
    renderWithStore(<Menubar />)

    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(navigate).toHaveBeenCalledWith('/login')

    await userEvent.click(screen.getByRole('button', { name: 'Register' }))
    expect(navigate).toHaveBeenCalledWith('/register')

    expect(screen.queryByRole('img', { name: 'Profile' })).not.toBeInTheDocument()
  })

  it('shows the profile menu for a signed-in user', () => {
    renderWithStore(<Menubar />, { store: { token: 'tkn' } })

    expect(screen.getByRole('img', { name: 'Profile' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Login' })).not.toBeInTheDocument()
  })

  it('counts only the distinct cart items in the badge', () => {
    renderWithStore(<Menubar />, { store: { quantities: { f1: 2, f2: 5, f3: 0 } } })

    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('hides the cart badge when the cart is empty', () => {
    const { container } = renderWithStore(<Menubar />, { store: { quantities: { f1: 0 } } })

    expect(container.querySelector('.badge')).toBeNull()
  })

  it('navigates to the order history from the profile menu', async () => {
    renderWithStore(<Menubar />, { store: { token: 'tkn' } })

    await userEvent.click(screen.getByRole('button', { name: /my orders/i }))

    expect(navigate).toHaveBeenCalledWith('/myorders')
  })

  it('clears the session and cart on logout', async () => {
    localStorage.setItem('token', 'tkn')
    const { store } = renderWithStore(<Menubar />, { store: { token: 'tkn' } })

    await userEvent.click(screen.getByRole('button', { name: /logout/i }))

    expect(localStorage.getItem('token')).toBeNull()
    expect(store.setToken).toHaveBeenCalledWith('')
    expect(store.setQuantities).toHaveBeenCalledWith({})
    expect(navigate).toHaveBeenCalledWith('/')
  })

  it('highlights the nav link the user last clicked', async () => {
    renderWithStore(<Menubar />)
    expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('active')

    await userEvent.click(screen.getByRole('link', { name: 'Explore' }))

    expect(screen.getByRole('link', { name: 'Explore' })).toHaveClass('active')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveClass('active')

    await userEvent.click(screen.getByRole('link', { name: 'Contact' }))

    expect(screen.getByRole('link', { name: 'Contact' })).toHaveClass('active')
  })

  it('resets the highlight to home when the brand logo is clicked', async () => {
    renderWithStore(<Menubar />)
    await userEvent.click(screen.getByRole('link', { name: 'Contact' }))

    await userEvent.click(screen.getByRole('img', { name: 'Food Land' }))

    expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('active')
  })
})
