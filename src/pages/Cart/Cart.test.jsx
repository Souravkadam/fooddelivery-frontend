import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Cart from './Cart'
import { makeFood, renderWithStore } from '../../test/utils'

const navigate = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
}))

const pizza = makeFood({ id: 'f1', name: 'Margherita Pizza', price: 200 })
const burger = makeFood({ id: 'f2', name: 'Veg Burger', price: 100, category: 'Burger' })

const renderCart = (store = {}) => renderWithStore(<Cart />, { store })

describe('Cart', () => {
  describe('empty state', () => {
    it('invites the user to browse the menu when nothing is in the cart', () => {
      renderCart({ foodList: [pizza], quantities: {} })

      expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /browse menu/i })).toHaveAttribute(
        'href',
        '/explore'
      )
    })

    it('ignores food items whose quantity has dropped to zero', () => {
      renderCart({ foodList: [pizza], quantities: { f1: 0 } })

      expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
    })
  })

  describe('with items', () => {
    const store = { foodList: [pizza, burger], quantities: { f1: 2, f2: 1 } }

    it('lists only the food items that are in the cart', () => {
      renderCart({ foodList: [pizza, burger], quantities: { f1: 1 } })

      expect(screen.getByText(pizza.name)).toBeInTheDocument()
      expect(screen.queryByText(burger.name)).not.toBeInTheDocument()
    })

    it('shows the per-item line total', () => {
      renderCart(store)

      expect(screen.getByText('₹400.00')).toBeInTheDocument()
      expect(screen.getByText('₹100.00')).toBeInTheDocument()
    })

    it('shows the order summary with shipping and tax', () => {
      renderCart(store)

      expect(screen.getByText('Subtotal (2 items)')).toBeInTheDocument()
      expect(screen.getByText('₹500.00')).toBeInTheDocument()
      expect(screen.getByText('₹10.00')).toBeInTheDocument()
      expect(screen.getByText('₹50.00')).toBeInTheDocument()
      expect(screen.getByText('₹560.00')).toBeInTheDocument()
    })

    it('changes quantities through the store', async () => {
      const { store: value } = renderCart({ foodList: [pizza], quantities: { f1: 1 } })

      const [decrease, increase] = screen.getAllByRole('button').slice(0, 2)
      await userEvent.click(increase)
      await userEvent.click(decrease)

      expect(value.increaseQty).toHaveBeenCalledWith(pizza.id)
      expect(value.decreaseQty).toHaveBeenCalledWith(pizza.id)
    })

    it('removes an item from the cart', async () => {
      const { store: value } = renderCart({ foodList: [pizza], quantities: { f1: 1 } })

      await userEvent.click(screen.getByRole('button', { name: /remove/i }))

      expect(value.removeFromCart).toHaveBeenCalledWith(pizza.id)
    })

    it('navigates to checkout', async () => {
      renderCart(store)

      await userEvent.click(screen.getByRole('button', { name: /proceed to checkout/i }))

      expect(navigate).toHaveBeenCalledWith('/order')
    })

    it('falls back to a placeholder when an item image fails to load', () => {
      renderCart({ foodList: [pizza], quantities: { f1: 1 } })
      const img = screen.getByRole('img', { name: pizza.name })

      img.dispatchEvent(new Event('error'))

      expect(img.src).toContain('placehold.co')
    })
  })
})
