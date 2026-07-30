import { beforeEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'
import { addToCart, clearCart, getCartData, removeQtyFromCart } from './cartService'
import { API_BASE_URL } from '../../util/contants'

vi.mock('axios')

const CART_URL = `${API_BASE_URL}/cart`
const TOKEN = 'jwt-token'
const authConfig = { headers: { Authorization: `Bearer ${TOKEN}` } }

describe('cartService', () => {
  beforeEach(() => {
    vi.mocked(axios.post).mockReset()
    vi.mocked(axios.get).mockReset()
    vi.mocked(axios.delete).mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  describe('addToCart', () => {
    it('posts the food id with an auth header and returns the data', async () => {
      axios.post.mockResolvedValue({ data: { items: { f1: 1 } } })

      await expect(addToCart('f1', TOKEN)).resolves.toEqual({ items: { f1: 1 } })
      expect(axios.post).toHaveBeenCalledWith(CART_URL, { foodId: 'f1' }, authConfig)
    })

    it('logs the server message and rethrows on failure', async () => {
      const error = { response: { data: 'cart unavailable' } }
      axios.post.mockRejectedValue(error)

      await expect(addToCart('f1', TOKEN)).rejects.toBe(error)
      expect(console.error).toHaveBeenCalledWith('Error adding to cart:', 'cart unavailable')
    })

    it('logs the raw error when the failure has no response body', async () => {
      const error = new Error('offline')
      axios.post.mockRejectedValue(error)

      await expect(addToCart('f1', TOKEN)).rejects.toBe(error)
      expect(console.error).toHaveBeenCalledWith('Error adding to cart:', error)
    })
  })

  describe('removeQtyFromCart', () => {
    it('posts to the remove endpoint', async () => {
      axios.post.mockResolvedValue({ data: { items: {} } })

      await expect(removeQtyFromCart('f1', TOKEN)).resolves.toEqual({ items: {} })
      expect(axios.post).toHaveBeenCalledWith(
        `${CART_URL}/remove`,
        { foodId: 'f1' },
        authConfig
      )
    })

    it('logs and rethrows on failure', async () => {
      const error = { response: { data: 'nope' } }
      axios.post.mockRejectedValue(error)

      await expect(removeQtyFromCart('f1', TOKEN)).rejects.toBe(error)
      expect(console.error).toHaveBeenCalledWith('Error removing from cart:', 'nope')
    })
  })

  describe('getCartData', () => {
    it('returns the items map from the cart payload', async () => {
      axios.get.mockResolvedValue({ data: { id: 'c1', userId: 'u1', items: { f1: 2 } } })

      await expect(getCartData(TOKEN)).resolves.toEqual({ f1: 2 })
      expect(axios.get).toHaveBeenCalledWith(CART_URL, authConfig)
    })

    it('defaults to an empty map when the cart has no items yet', async () => {
      axios.get.mockResolvedValue({ data: { id: 'c1', userId: 'u1', items: null } })

      await expect(getCartData(TOKEN)).resolves.toEqual({})
    })

    it('logs and rethrows on failure', async () => {
      const error = { response: { data: 'unauthorized' } }
      axios.get.mockRejectedValue(error)

      await expect(getCartData(TOKEN)).rejects.toBe(error)
      expect(console.error).toHaveBeenCalledWith('Error fetching cart:', 'unauthorized')
    })
  })

  describe('clearCart', () => {
    it('sends a DELETE to the cart endpoint', async () => {
      axios.delete.mockResolvedValue({ data: 'cleared' })

      await expect(clearCart(TOKEN)).resolves.toBe('cleared')
      expect(axios.delete).toHaveBeenCalledWith(CART_URL, authConfig)
    })

    it('logs and rethrows on failure', async () => {
      const error = new Error('boom')
      axios.delete.mockRejectedValue(error)

      await expect(clearCart(TOKEN)).rejects.toBe(error)
      expect(console.error).toHaveBeenCalledWith('Error clearing cart:', error)
    })
  })
})
