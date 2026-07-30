import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'react-toastify'
import Login from './Login'
import { login } from '../service/authService'
import { renderWithStore } from '../../test/utils'

const navigate = vi.fn()

vi.mock('../service/authService')
vi.mock('react-toastify', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}))
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
}))

const emailInput = () => screen.getByPlaceholderText('you@example.com')
const passwordInput = () => screen.getByPlaceholderText('Enter your password')
const toggleVisibility = () => screen.getByRole('button', { name: '' })

const fillForm = async () => {
  await userEvent.type(emailInput(), 'a@b.com')
  await userEvent.type(passwordInput(), 'secret1')
}

describe('Login', () => {
  beforeEach(() => {
    login.mockResolvedValue({ status: 200, data: { token: 'jwt-token' } })
  })

  it('renders the sign-in form', () => {
    renderWithStore(<Login />)

    expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled()
    expect(screen.getByRole('link', { name: /create one/i })).toHaveAttribute('href', '/register')
  })

  it('toggles password visibility', async () => {
    renderWithStore(<Login />)
    expect(passwordInput()).toHaveAttribute('type', 'password')

    await userEvent.click(toggleVisibility())

    expect(passwordInput()).toHaveAttribute('type', 'text')
  })

  it('stores the token, hydrates the cart and redirects home on success', async () => {
    const { store } = renderWithStore(<Login />)
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => expect(store.setToken).toHaveBeenCalledWith('jwt-token'))
    expect(login).toHaveBeenCalledWith({ email: 'a@b.com', password: 'secret1' })
    expect(localStorage.getItem('token')).toBe('jwt-token')
    expect(store.loadCartData).toHaveBeenCalledWith('jwt-token')
    expect(toast.success).toHaveBeenCalledWith('Welcome back!')
    expect(navigate).toHaveBeenCalledWith('/')
  })

  it('does not sign the user in when the API returns a non-200 status', async () => {
    login.mockResolvedValue({ status: 204, data: {} })
    const { store } = renderWithStore(<Login />)
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => expect(login).toHaveBeenCalled())
    expect(store.setToken).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('reports bad credentials on a 401', async () => {
    login.mockRejectedValue({ response: { status: 401 } })
    renderWithStore(<Login />)
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Incorrect email or password.')
    )
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('reports a generic failure for other errors', async () => {
    login.mockRejectedValue(new Error('network down'))
    renderWithStore(<Login />)
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Login failed. Please try again.')
    )
  })

  it('disables the submit button while the request is in flight', async () => {
    let resolveLogin
    login.mockReturnValue(new Promise((resolve) => { resolveLogin = resolve }))
    renderWithStore(<Login />)
    await fillForm()
    const submit = screen.getByRole('button', { name: /sign in/i })

    await userEvent.click(submit)

    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
    resolveLogin({ status: 200, data: { token: 'jwt-token' } })
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/'))
  })
})
