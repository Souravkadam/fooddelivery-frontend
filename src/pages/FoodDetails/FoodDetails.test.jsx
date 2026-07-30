import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'react-toastify'
import FoodDetails from './FoodDetails'
import { fetchFoodDetails } from '../../components/service/foodService'
import { makeFood, renderWithStore } from '../../test/utils'

const navigate = vi.fn()

vi.mock('../../components/service/foodService')
vi.mock('react-toastify', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}))
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
  useParams: () => ({ id: 'f1' }),
}))

const food = makeFood()

describe('FoodDetails', () => {
  beforeEach(() => {
    fetchFoodDetails.mockResolvedValue(food)
  })

  it('shows a spinner while the food is loading', () => {
    renderWithStore(<FoodDetails />)

    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('renders the food fetched for the route id', async () => {
    renderWithStore(<FoodDetails />)

    await waitFor(() => expect(screen.getByText(food.name)).toBeInTheDocument())
    expect(fetchFoodDetails).toHaveBeenCalledWith('f1')
    expect(screen.getByText(food.category)).toBeInTheDocument()
    expect(screen.getByText(food.description)).toBeInTheDocument()
    expect(screen.getByText(`₹${food.price}`)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: food.name })).toHaveAttribute('src', food.imageUrl)
  })

  it('adds the food to the cart and opens the cart page', async () => {
    const { store } = renderWithStore(<FoodDetails />)
    await waitFor(() => expect(screen.getByText(food.name)).toBeInTheDocument())

    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }))

    expect(store.increaseQty).toHaveBeenCalledWith(food.id)
    expect(navigate).toHaveBeenCalledWith('/cart')
  })

  it('reports an error when the food cannot be loaded', async () => {
    fetchFoodDetails.mockRejectedValue(new Error('not found'))

    renderWithStore(<FoodDetails />)

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
