import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axios from 'axios'
import MyOrders from './MyOrders'
import { API_BASE_URL } from '../../util/contants'
import { renderWithStore } from '../../test/utils'

vi.mock('axios')

const order = (overrides = {}) => ({
  amount: 450,
  orderStatus: 'preparing',
  orderedItems: [{ name: 'Margherita Pizza', quantities: 2 }],
  ...overrides,
})

const renderOrders = (store = {}) => renderWithStore(<MyOrders />, { store: { token: 'tkn', ...store } })

describe('MyOrders', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    axios.get.mockResolvedValue({ data: [] })
  })

  it('fetches the order history with the auth header', async () => {
    axios.get.mockResolvedValue({ data: [order()] })

    renderOrders()

    await waitFor(() => expect(screen.getByText(/Margherita Pizza/)).toBeInTheDocument())
    expect(axios.get).toHaveBeenCalledWith(`${API_BASE_URL}/orders`, {
      headers: { Authorization: 'Bearer tkn' },
    })
    expect(screen.getByText(/1 item\(s\)/)).toBeInTheDocument()
    expect(screen.getByText('preparing')).toBeInTheDocument()
  })

  it('does not fetch anything when the user is not logged in', async () => {
    renderOrders({ token: '' })

    expect(axios.get).not.toHaveBeenCalled()
    expect(screen.getByText('Loading your orders...')).toBeInTheDocument()
  })

  it('shows an empty state when there are no orders', async () => {
    renderOrders()

    await waitFor(() => expect(screen.getByText('No orders yet')).toBeInTheDocument())
  })

  it('stops loading and stays empty when the request fails', async () => {
    axios.get.mockRejectedValue({ response: { data: 'boom' } })

    renderOrders()

    await waitFor(() => expect(screen.getByText('No orders yet')).toBeInTheDocument())
    expect(console.error).toHaveBeenCalledWith('fetchOrders error:', 'boom')
  })

  it('logs the raw message when the failure has no response body', async () => {
    axios.get.mockRejectedValue(new Error('offline'))

    renderOrders()

    await waitFor(() =>
      expect(console.error).toHaveBeenCalledWith('fetchOrders error:', 'offline')
    )
  })

  it('refetches the orders when the refresh button is clicked', async () => {
    renderOrders()
    await waitFor(() => expect(screen.getByText('No orders yet')).toBeInTheDocument())

    await userEvent.click(screen.getByRole('button', { name: /refresh/i }))

    expect(axios.get).toHaveBeenCalledTimes(2)
  })

  it('renders multiple items of an order as a comma separated list', async () => {
    axios.get.mockResolvedValue({
      data: [
        order({
          orderedItems: [
            { name: 'Pizza', quantities: 1 },
            { name: 'Burger', quantity: 3 },
          ],
        }),
      ],
    })

    renderOrders()

    await waitFor(() => expect(screen.getByText(/Pizza/)).toBeInTheDocument())
    expect(screen.getByText(/Pizza × 1,/)).toBeInTheDocument()
    expect(screen.getByText(/Burger × 3/)).toBeInTheDocument()
    expect(screen.getByText(/2 item\(s\)/)).toBeInTheDocument()
  })

  it('colours the status badge per order status', async () => {
    axios.get.mockResolvedValue({
      data: [
        order({ orderStatus: 'Delivered' }),
        order({ orderStatus: 'preparing' }),
        order({ orderStatus: 'Out for delivery' }),
        order({ orderStatus: 'Cancelled' }),
        order({ orderStatus: 'unknown-status' }),
        order({ orderStatus: undefined }),
      ],
    })

    const { container } = renderOrders()

    await waitFor(() => expect(screen.getByText('Delivered')).toBeInTheDocument())
    const classes = [...container.querySelectorAll('.badge')].map((b) => b.className)
    expect(classes).toEqual([
      'badge bg-success text-capitalize',
      'badge bg-warning text-capitalize',
      'badge bg-info text-capitalize',
      'badge bg-danger text-capitalize',
      'badge bg-secondary text-capitalize',
      'badge bg-secondary text-capitalize',
    ])
  })

  it('handles an order with no items', async () => {
    axios.get.mockResolvedValue({ data: [order({ orderedItems: undefined })] })

    renderOrders()

    await waitFor(() => expect(screen.getByText(/0 item\(s\)/)).toBeInTheDocument())
  })
})
