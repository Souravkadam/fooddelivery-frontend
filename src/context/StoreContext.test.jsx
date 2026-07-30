import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useContext } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { StoreContext, StoreContextProvider } from './StoreContext'
import { fetchFoodList } from '../components/service/foodService'
import { addToCart, getCartData, removeQtyFromCart } from '../components/service/cartService'

vi.mock('../components/service/foodService')
vi.mock('../components/service/cartService')
vi.mock('react-toastify', () => ({
  toast: { error: vi.fn(), info: vi.fn(), success: vi.fn() },
}))

const FOOD = { id: 'f1', name: 'Pizza', price: 100 }

const Probe = () => {
  const { foodList, loading, quantities, token, increaseQty, decreaseQty, removeFromCart } =
    useContext(StoreContext)
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="token">{token}</span>
      <span data-testid="food-count">{foodList.length}</span>
      <span data-testid="qty">{quantities.f1 ?? 0}</span>
      <button onClick={() => increaseQty('f1')}>increase</button>
      <button onClick={() => decreaseQty('f1')}>decrease</button>
      <button onClick={() => removeFromCart('f1')}>remove</button>
    </div>
  )
}

const renderProvider = () =>
  render(
    <StoreContextProvider>
      <Probe />
    </StoreContextProvider>
  )

describe('StoreContextProvider', () => {
  beforeEach(() => {
    fetchFoodList.mockResolvedValue([FOOD])
    getCartData.mockResolvedValue({})
    addToCart.mockResolvedValue({})
    removeQtyFromCart.mockResolvedValue({})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  describe('initial load', () => {
    it('loads the food list and clears the loading flag', async () => {
      renderProvider()

      expect(screen.getByTestId('loading')).toHaveTextContent('true')
      await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
      expect(screen.getByTestId('food-count')).toHaveTextContent('1')
    })

    it('falls back to an empty food list when the API returns nothing', async () => {
      fetchFoodList.mockResolvedValue(null)

      renderProvider()

      await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
      expect(screen.getByTestId('food-count')).toHaveTextContent('0')
    })

    it('shows a toast when the food list cannot be loaded', async () => {
      fetchFoodList.mockRejectedValue(new Error('offline'))

      renderProvider()

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('Failed to load food menu. Please refresh.')
      )
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })

    it('restores a saved token and hydrates the cart from the server', async () => {
      localStorage.setItem('token', 'saved-token')
      getCartData.mockResolvedValue({ f1: 3 })

      renderProvider()

      await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('saved-token'))
      expect(getCartData).toHaveBeenCalledWith('saved-token')
      expect(screen.getByTestId('qty')).toHaveTextContent('3')
    })

    it('keeps the app usable when the cart fails to load', async () => {
      localStorage.setItem('token', 'saved-token')
      getCartData.mockRejectedValue(new Error('cart down'))

      renderProvider()

      await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('saved-token'))
      expect(screen.getByTestId('qty')).toHaveTextContent('0')
    })

    it('does not fetch cart data when no token is stored', async () => {
      renderProvider()

      await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
      expect(getCartData).not.toHaveBeenCalled()
    })
  })

  describe('increaseQty', () => {
    it('prompts for login and skips the API call when there is no token', async () => {
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

      await userEvent.click(screen.getByText('increase'))

      expect(toast.info).toHaveBeenCalledWith('Please login to add items to cart.', {
        toastId: 'login-prompt',
      })
      expect(addToCart).not.toHaveBeenCalled()
      expect(screen.getByTestId('qty')).toHaveTextContent('0')
    })

    it('optimistically bumps the quantity and syncs with the server', async () => {
      localStorage.setItem('token', 'tkn')
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('tkn'))

      await userEvent.click(screen.getByText('increase'))

      expect(screen.getByTestId('qty')).toHaveTextContent('1')
      expect(addToCart).toHaveBeenCalledWith('f1', 'tkn')
    })

    it('rolls the quantity back and warns when the server rejects the add', async () => {
      localStorage.setItem('token', 'tkn')
      addToCart.mockRejectedValue(new Error('nope'))
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('tkn'))

      await userEvent.click(screen.getByText('increase'))

      await waitFor(() => expect(screen.getByTestId('qty')).toHaveTextContent('0'))
      expect(toast.error).toHaveBeenCalledWith('Failed to add item. Please try again.')
    })
  })

  describe('decreaseQty', () => {
    it('does nothing without a token', async () => {
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

      await userEvent.click(screen.getByText('decrease'))

      expect(removeQtyFromCart).not.toHaveBeenCalled()
    })

    it('decrements the quantity and syncs with the server', async () => {
      localStorage.setItem('token', 'tkn')
      getCartData.mockResolvedValue({ f1: 2 })
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('qty')).toHaveTextContent('2'))

      await userEvent.click(screen.getByText('decrease'))

      expect(screen.getByTestId('qty')).toHaveTextContent('1')
      expect(removeQtyFromCart).toHaveBeenCalledWith('f1', 'tkn')
    })

    it('never drops below zero', async () => {
      localStorage.setItem('token', 'tkn')
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('tkn'))

      await userEvent.click(screen.getByText('decrease'))

      expect(screen.getByTestId('qty')).toHaveTextContent('0')
    })

    it('restores the quantity and warns when the server rejects the removal', async () => {
      localStorage.setItem('token', 'tkn')
      getCartData.mockResolvedValue({ f1: 2 })
      removeQtyFromCart.mockRejectedValue(new Error('nope'))
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('qty')).toHaveTextContent('2'))

      await userEvent.click(screen.getByText('decrease'))

      await waitFor(() => expect(screen.getByTestId('qty')).toHaveTextContent('2'))
      expect(toast.error).toHaveBeenCalledWith('Failed to update cart. Please try again.')
    })
  })

  it('removeFromCart drops the item from the quantities map entirely', async () => {
    localStorage.setItem('token', 'tkn')
    getCartData.mockResolvedValue({ f1: 5 })
    renderProvider()
    await waitFor(() => expect(screen.getByTestId('qty')).toHaveTextContent('5'))

    await userEvent.click(screen.getByText('remove'))

    expect(screen.getByTestId('qty')).toHaveTextContent('0')
  })

  describe('auth interceptor', () => {
    const originalLocation = window.location
    let onRejected

    beforeEach(() => {
      delete window.location
      window.location = { href: '/' }
      onRejected = undefined
      vi.spyOn(axios.interceptors.response, 'use').mockImplementation((_ok, rejected) => {
        onRejected = rejected
        return 1
      })
    })

    const rejectWith = async (error) => {
      let caught
      await act(async () => {
        caught = await onRejected(error).catch((e) => e)
      })
      return caught
    }

    it('logs the user out when the token has expired', async () => {
      localStorage.setItem('token', 'tkn')
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('tkn'))

      const error = { response: { status: 401, data: { error: 'TOKEN_EXPIRED' } } }
      expect(await rejectWith(error)).toBe(error)

      expect(localStorage.getItem('token')).toBeNull()
      expect(screen.getByTestId('token')).toHaveTextContent('')
      expect(toast.error).toHaveBeenCalledWith('Session expired. Please log in again.')
      expect(window.location.href).toBe('/login')
    })

    it('logs the user out when the token is invalid', async () => {
      localStorage.setItem('token', 'tkn')
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('tkn'))

      await rejectWith({ response: { status: 401, data: { error: 'TOKEN_INVALID' } } })

      expect(window.location.href).toBe('/login')
    })

    it('leaves the session alone for unrelated failures', async () => {
      localStorage.setItem('token', 'tkn')
      renderProvider()
      await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('tkn'))

      await rejectWith({ response: { status: 500, data: { error: 'SERVER_ERROR' } } })
      await rejectWith({ response: { status: 401, data: { error: 'BAD_CREDENTIALS' } } })

      expect(localStorage.getItem('token')).toBe('tkn')
      expect(screen.getByTestId('token')).toHaveTextContent('tkn')
      expect(window.location.href).toBe('/')
    })

    it('ejects the interceptor on unmount', async () => {
      const eject = vi.spyOn(axios.interceptors.response, 'eject')
      const { unmount } = renderProvider()
      await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

      unmount()

      expect(eject).toHaveBeenCalledWith(1)
    })

    afterEach(() => {
      window.location = originalLocation
    })
  })
})
