import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import FoodDisplay from './FoodDisplay'
import { makeFood, renderWithStore } from '../../test/utils'

const pizza = makeFood({ id: 'f1', name: 'Margherita Pizza', category: 'Pizza' })
const burger = makeFood({ id: 'f2', name: 'Veg Burger', category: 'Burger' })
const biryani = makeFood({ id: 'f3', name: 'Chicken Biryani', category: 'Biryani' })
const foodList = [pizza, burger, biryani]

const renderDisplay = (props = {}, store = {}) =>
  renderWithStore(<FoodDisplay category="All" {...props} />, { store: { foodList, ...store } })

describe('FoodDisplay', () => {
  it('renders every food item for the "All" category', () => {
    renderDisplay()

    foodList.forEach((food) => expect(screen.getByText(food.name)).toBeInTheDocument())
  })

  it('filters by category, ignoring case', () => {
    renderDisplay({ category: 'pizza' })

    expect(screen.getByText(pizza.name)).toBeInTheDocument()
    expect(screen.queryByText(burger.name)).not.toBeInTheDocument()
  })

  it('filters by search text, ignoring case', () => {
    renderDisplay({ searchText: 'BURGER' })

    expect(screen.getByText(burger.name)).toBeInTheDocument()
    expect(screen.queryByText(pizza.name)).not.toBeInTheDocument()
  })

  it('applies the category and search filters together', () => {
    renderDisplay({ category: 'Pizza', searchText: 'burger' })

    expect(screen.getByText('No food found')).toBeInTheDocument()
  })

  it('shows skeleton placeholders while the food list is loading', () => {
    const { container } = renderDisplay({}, { loading: true })

    expect(container.querySelectorAll('.placeholder-glow').length).toBeGreaterThan(0)
    expect(screen.queryByText(pizza.name)).not.toBeInTheDocument()
  })

  it('reports which search term produced no results', () => {
    renderDisplay({ searchText: 'sushi' })

    expect(screen.getByText('No results for "sushi"')).toBeInTheDocument()
  })

  it('reports an empty category when there is no search term', () => {
    renderDisplay({ category: 'Dessert' })

    expect(screen.getByText('No items in "Dessert" category yet')).toBeInTheDocument()
  })

  it('reports an empty menu when there is no food at all', () => {
    renderWithStore(<FoodDisplay category="All" />, { store: { foodList: [] } })

    expect(
      screen.getByText('No food items available. Check back soon!')
    ).toBeInTheDocument()
  })

  it('keeps items whose category is missing out of category filters', () => {
    renderWithStore(<FoodDisplay category="Pizza" />, {
      store: { foodList: [makeFood({ id: 'f9', name: 'Mystery Dish', category: undefined })] },
    })

    expect(screen.getByText('No food found')).toBeInTheDocument()
  })
})
