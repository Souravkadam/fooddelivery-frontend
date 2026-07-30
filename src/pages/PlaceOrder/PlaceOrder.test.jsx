import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axios from 'axios'
import { toast } from 'react-toastify'
import PlaceOrder from './PlaceOrder'
import { API_BASE_URL, RAZORPAY_KEY } from '../../util/contants'
import { makeFood, renderWithStore } from '../../test/utils'

const navigate = vi.fn()

vi.mock('axios')
vi.mock('react-toastify', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}))
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
}))

const pizza = makeFood({ id: 'f1', name: 'Margherita Pizza', price: 200 })
const store = { foodList: [pizza], quantities: { f1: 2 }, token: 'tkn' }
const authConfig = { headers: { Authorization: 'Bearer tkn' } }

const renderPage = (overrides = {}) =>
  renderWithStore(<PlaceOrder />, { store: { ...store, ...overrides } })

const fillForm = async (overrides = {}) => {
  const values = {
    John: 'John',
    Doe: 'Doe',
    'you@example.com': 'john@example.com',
    9876543210: '9876543210',
    'House no., Street, Area': '12 Main Street',
    Mumbai: 'Mumbai',
    400001: '400001',
    ...overrides,
  }
  for (const [placeholder, value] of Object.entries(values)) {
    if (value === '') continue
    await userEvent.type(screen.getByPlaceholderText(placeholder), value)
  }
  await userEvent.selectOptions(screen.getByRole('combobox'), 'Maharashtra')
}

const submit = () => userEvent.click(screen.getByRole('button', { name: /pay/i }))

describe('PlaceOrder', () => {
  let razorpayInstance

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    razorpayInstance = { open: vi.fn() }
    window.Razorpay = vi.fn(function Razorpay(options) {
      this.options = options
      this.open = razorpayInstance.open
      razorpayInstance.options = options
    })
    axios.post.mockResolvedValue({
      status: 201,
      data: { id: 'order-1', razorpayOrderId: 'rzp-1', amount: 560 },
    })
    axios.delete.mockResolvedValue({ data: 'ok' })
  })

  describe('order summary', () => {
    it('lists cart items with totals from the shared cart calculation', () => {
      renderPage()

      expect(screen.getByText(pizza.name)).toBeInTheDocument()
      expect(screen.getByText('₹200 × 2')).toBeInTheDocument()
      expect(screen.getAllByText('₹400.00')).toHaveLength(2)
      expect(screen.getByText('₹10.00')).toBeInTheDocument()
      expect(screen.getByText('₹40.00')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /pay ₹450.00 securely/i })).toBeEnabled()
    })

    it('disables checkout when the cart is empty', () => {
      renderPage({ quantities: {} })

      expect(screen.getByRole('button', { name: /pay/i })).toBeDisabled()
    })

    it('falls back to a placeholder when an item image fails to load', () => {
      renderPage()
      const img = screen.getByRole('img', { name: pizza.name })

      img.dispatchEvent(new Event('error'))

      expect(img.src).toContain('placehold.co')
    })
  })

  describe('validation', () => {
    it('reports every required field when the form is empty', async () => {
      renderPage()

      await submit()

      expect(toast.error).toHaveBeenCalledWith('Please fix the errors before continuing.')
      expect(axios.post).not.toHaveBeenCalled()
      for (const message of [
        'First name is required',
        'Last name is required',
        'Email is required',
        'Phone number is required',
        'Address is required',
        'Please select a state',
        'City is required',
        'ZIP code is required',
      ]) {
        expect(screen.getByText(message)).toBeInTheDocument()
      }
    })

    it('rejects a malformed email', async () => {
      renderPage()
      await fillForm({ 'you@example.com': 'not-an-email' })

      await submit()

      expect(screen.getByText('Enter a valid email')).toBeInTheDocument()
      expect(axios.post).not.toHaveBeenCalled()
    })

    it('rejects a phone number that is not 10 digits', async () => {
      renderPage()
      await fillForm({ 9876543210: '12345' })

      await submit()

      expect(screen.getByText('Enter a valid 10-digit number')).toBeInTheDocument()
    })

    it('rejects a ZIP code that is not 6 digits', async () => {
      renderPage()
      await fillForm({ 400001: '4001' })

      await submit()

      expect(screen.getByText('Enter a valid 6-digit ZIP')).toBeInTheDocument()
    })

    it('clears a field error as soon as the user edits the field', async () => {
      renderPage()
      await submit()
      expect(screen.getByText('City is required')).toBeInTheDocument()

      await userEvent.type(screen.getByPlaceholderText('Mumbai'), 'Pune')

      expect(screen.queryByText('City is required')).not.toBeInTheDocument()
    })
  })

  describe('order creation', () => {
    it('posts the composed address and cart items, then opens Razorpay', async () => {
      renderPage()
      await fillForm()

      await submit()

      await waitFor(() => expect(axios.post).toHaveBeenCalled())
      const [url, body, config] = axios.post.mock.calls[0]
      expect(url).toBe(`${API_BASE_URL}/orders/create`)
      expect(config).toEqual(authConfig)
      expect(body).toMatchObject({
        userAddress: 'John Doe, 12 Main Street, Mumbai, Maharashtra - 400001',
        phoneNumber: '9876543210',
        email: 'john@example.com',
        amount: 450,
        orderStatus: 'preparing',
        orderedItems: [
          {
            foodId: 'f1',
            quantities: 2,
            price: 400,
            name: pizza.name,
            category: pizza.category,
          },
        ],
      })
      expect(window.Razorpay).toHaveBeenCalled()
      expect(razorpayInstance.open).toHaveBeenCalled()
      expect(razorpayInstance.options).toMatchObject({
        key: RAZORPAY_KEY,
        amount: 56000,
        currency: 'INR',
        order_id: 'rzp-1',
        prefill: { name: 'John Doe', email: 'john@example.com', contact: '9876543210' },
      })
    })

    it('warns when the backend responds without a Razorpay order', async () => {
      axios.post.mockResolvedValue({ status: 201, data: {} })
      renderPage()
      await fillForm()

      await submit()

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('Unable to place order. Please try again.')
      )
      expect(window.Razorpay).not.toHaveBeenCalled()
    })

    it('warns when order creation fails', async () => {
      axios.post.mockRejectedValue(new Error('500'))
      renderPage()
      await fillForm()

      await submit()

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('Unable to place order. Please try again.')
      )
    })
  })

  describe('payment callbacks', () => {
    const startPayment = async () => {
      renderPage()
      await fillForm()
      await submit()
      await waitFor(() => expect(window.Razorpay).toHaveBeenCalled())
      return razorpayInstance.options
    }

    const razorpayResponse = {
      razorpay_payment_id: 'pay-1',
      razorpay_order_id: 'rzp-1',
      razorpay_signature: 'sig-1',
    }

    it('verifies the payment, clears the cart and shows the orders page', async () => {
      const options = await startPayment()
      axios.post.mockResolvedValue({ status: 200, data: {} })

      await options.handler(razorpayResponse)

      expect(axios.post).toHaveBeenLastCalledWith(
        `${API_BASE_URL}/orders/verify`,
        razorpayResponse,
        authConfig
      )
      expect(axios.delete).toHaveBeenCalledWith(`${API_BASE_URL}/cart`, authConfig)
      expect(toast.success).toHaveBeenCalledWith('🎉 Payment Successful! Your order is confirmed.')
      expect(navigate).toHaveBeenCalledWith('/myorders')
    })

    it('reports a failed verification without clearing the cart', async () => {
      const options = await startPayment()
      axios.post.mockResolvedValue({ status: 202, data: {} })

      await options.handler(razorpayResponse)

      expect(toast.error).toHaveBeenCalledWith('Payment verification failed.')
      expect(navigate).not.toHaveBeenCalled()
    })

    it('reports a verification error', async () => {
      const options = await startPayment()
      axios.post.mockRejectedValue(new Error('verify failed'))

      await options.handler(razorpayResponse)

      expect(toast.error).toHaveBeenCalledWith('Payment failed. Please try again.')
    })

    it('swallows a failure while clearing the cart after a successful payment', async () => {
      const options = await startPayment()
      axios.post.mockResolvedValue({ status: 200, data: {} })
      axios.delete.mockRejectedValue(new Error('cart clear failed'))

      await options.handler(razorpayResponse)

      expect(navigate).toHaveBeenCalledWith('/myorders')
      expect(console.error).toHaveBeenCalled()
    })

    it('deletes the pending order when the user dismisses the checkout modal', async () => {
      const options = await startPayment()

      await options.modal.ondismiss()

      expect(toast.error).toHaveBeenCalledWith('Payment cancelled.')
      expect(axios.delete).toHaveBeenCalledWith(`${API_BASE_URL}/orders/order-1`, authConfig)
    })

    it('swallows a failure while deleting the cancelled order', async () => {
      const options = await startPayment()
      axios.delete.mockRejectedValue(new Error('delete failed'))

      await options.modal.ondismiss()

      expect(console.error).toHaveBeenCalled()
    })
  })
})
