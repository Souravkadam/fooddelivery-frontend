import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { toast } from 'react-toastify'
import Register from './Register'
import { registerUser } from '../service/authService'

const navigate = vi.fn()

vi.mock('../service/authService')
vi.mock('react-toastify', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}))
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
}))

const renderRegister = () =>
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  )

const passwordInput = () => screen.getByPlaceholderText('Min. 6 characters')
const toggleVisibility = () => screen.getByRole('button', { name: '' })

const fillForm = async (password = 'secret1') => {
  await userEvent.type(screen.getByPlaceholderText('John Doe'), 'Sourav')
  await userEvent.type(screen.getByPlaceholderText('you@example.com'), 'a@b.com')
  await userEvent.type(passwordInput(), password)
}

describe('Register', () => {
  beforeEach(() => {
    registerUser.mockResolvedValue({ status: 201, data: { id: 'u1' } })
  })

  it('renders the registration form', () => {
    renderRegister()

    expect(screen.getByRole('button', { name: /create account/i })).toBeEnabled()
    expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/login')
  })

  it('warns inline while the password is too short', async () => {
    renderRegister()

    await userEvent.type(passwordInput(), 'abc')

    expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument()
  })

  it('rejects a short password without calling the API', async () => {
    renderRegister()
    await fillForm('abc')

    await userEvent.click(screen.getByRole('button', { name: /create account/i }))

    expect(toast.error).toHaveBeenCalledWith('Password must be at least 6 characters.')
    expect(registerUser).not.toHaveBeenCalled()
  })

  it('creates the account and redirects to login', async () => {
    renderRegister()
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() =>
      expect(registerUser).toHaveBeenCalledWith({
        name: 'Sourav',
        email: 'a@b.com',
        password: 'secret1',
      })
    )
    expect(toast.success).toHaveBeenCalledWith('Account created! Please sign in.')
    expect(navigate).toHaveBeenCalledWith('/login')
  })

  it('does not redirect when the API returns an unexpected status', async () => {
    registerUser.mockResolvedValue({ status: 200, data: {} })
    renderRegister()
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => expect(registerUser).toHaveBeenCalled())
    expect(navigate).not.toHaveBeenCalled()
  })

  it('surfaces the server error message when registration fails', async () => {
    registerUser.mockRejectedValue({ response: { data: { message: 'Email already exists' } } })
    renderRegister()
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Email already exists'))
  })

  it('falls back to a generic message when the server sends no detail', async () => {
    registerUser.mockRejectedValue(new Error('network down'))
    renderRegister()
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Registration failed. Please try again.')
    )
  })

  it('toggles password visibility', async () => {
    renderRegister()
    await userEvent.click(toggleVisibility())

    expect(passwordInput()).toHaveAttribute('type', 'text')
  })
})
