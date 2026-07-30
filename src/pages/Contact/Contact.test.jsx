import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'react-toastify'
import Contact from './Contact'

vi.mock('react-toastify', () => ({
  toast: { success: vi.fn() },
}))

const fillForm = async () => {
  await userEvent.type(screen.getByPlaceholderText('John'), 'Sourav')
  await userEvent.type(screen.getByPlaceholderText('Doe'), 'Kadam')
  await userEvent.type(screen.getByPlaceholderText('you@example.com'), 'a@b.com')
  await userEvent.type(screen.getByPlaceholderText(/tell us how we can help/i), 'Where is my order?')
}

describe('Contact', () => {
  it('keeps the typed values in the form', async () => {
    render(<Contact />)

    await fillForm()

    expect(screen.getByPlaceholderText('John')).toHaveValue('Sourav')
    expect(screen.getByPlaceholderText(/tell us how we can help/i)).toHaveValue(
      'Where is my order?'
    )
  })

  it('confirms the submission and resets the form', async () => {
    render(<Contact />)
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /send message/i }))

    expect(toast.success).toHaveBeenCalledWith("Message sent! We'll get back to you soon.")
    expect(screen.getByText('Message Sent!')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /send message/i })).not.toBeInTheDocument()
  })

  it('lets the user send another message with a blank form', async () => {
    render(<Contact />)
    await fillForm()
    await userEvent.click(screen.getByRole('button', { name: /send message/i }))

    await userEvent.click(screen.getByRole('button', { name: /send another/i }))

    expect(screen.getByPlaceholderText('John')).toHaveValue('')
    expect(screen.getByPlaceholderText(/tell us how we can help/i)).toHaveValue('')
  })
})
