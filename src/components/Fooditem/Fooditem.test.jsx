import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Fooditem from './Fooditem'
import { makeFood, renderWithStore } from '../../test/utils'

const food = makeFood()

const renderItem = (store) => renderWithStore(<Fooditem {...food} />, { store })

describe('Fooditem', () => {
  it('renders the food details and links to the details page', () => {
    renderItem()

    expect(screen.getByText(food.name)).toBeInTheDocument()
    expect(screen.getByText(food.description)).toBeInTheDocument()
    expect(screen.getByText(`₹${food.price}`)).toBeInTheDocument()
    expect(screen.getByText(food.category)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: food.name })).toHaveAttribute('src', food.imageUrl)
    screen
      .getAllByRole('link')
      .forEach((link) => expect(link).toHaveAttribute('href', `/food/${food.id}`))
  })

  it('shows the add-to-cart button when the item is not in the cart', () => {
    renderItem()

    expect(screen.getByRole('button', { name: /add to cart/i })).toBeInTheDocument()
    expect(screen.queryByLabelText('Increase')).not.toBeInTheDocument()
  })

  it('shows quantity controls and a badge once the item is in the cart', () => {
    renderItem({ quantities: { [food.id]: 3 } })

    expect(screen.queryByRole('button', { name: /add to cart/i })).not.toBeInTheDocument()
    expect(screen.getAllByText('3')).toHaveLength(2)
  })

  it('adds the item to the cart when the user is logged in', async () => {
    const { store } = renderItem({ token: 'tkn' })

    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }))

    expect(store.increaseQty).toHaveBeenCalledWith(food.id)
  })

  it('does not add to the cart when the user is not logged in', async () => {
    const { store } = renderItem({ token: '' })

    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }))

    expect(store.increaseQty).not.toHaveBeenCalled()
  })

  it('increments and decrements the quantity from the controls', async () => {
    const { store } = renderItem({ quantities: { [food.id]: 2 }, token: 'tkn' })

    await userEvent.click(screen.getByLabelText('Increase'))
    await userEvent.click(screen.getByLabelText('Decrease'))

    expect(store.increaseQty).toHaveBeenCalledWith(food.id)
    expect(store.decreaseQty).toHaveBeenCalledWith(food.id)
  })

  it('omits the category tag when no category is given', () => {
    renderWithStore(<Fooditem {...food} category={undefined} />)

    expect(screen.queryByText(food.category)).not.toBeInTheDocument()
  })

  it('falls back to a placeholder image when the food image fails to load', () => {
    renderItem()
    const img = screen.getByRole('img', { name: food.name })

    img.dispatchEvent(new Event('error'))

    expect(img.src).toContain('placehold.co')
    expect(img.onerror).toBeNull()
  })
})
