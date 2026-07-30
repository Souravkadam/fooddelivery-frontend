import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ExploreFood from './ExploreFood'
import { makeFood, renderWithStore } from '../../test/utils'

const pizza = makeFood({ id: 'f1', name: 'Margherita Pizza', category: 'Pizza' })
const burger = makeFood({ id: 'f2', name: 'Veg Burger', category: 'Burger' })
const foodList = [pizza, burger]

const renderPage = (store = {}) => renderWithStore(<ExploreFood />, { store: { foodList, ...store } })

describe('ExploreFood', () => {
  it('builds the category dropdown from the live food list, sorted', () => {
    renderPage()

    const options = screen.getAllByRole('option').map((o) => o.textContent)
    expect(options).toEqual(['All Categories', 'Burger', 'Pizza'])
  })

  it('ignores food items without a category and de-duplicates the rest', () => {
    renderPage({
      foodList: [pizza, makeFood({ id: 'f3', category: 'Pizza' }), makeFood({ id: 'f4', category: null })],
    })

    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'All Categories',
      'Pizza',
    ])
  })

  it('shows all food by default', () => {
    renderPage()

    expect(screen.getByText(pizza.name)).toBeInTheDocument()
    expect(screen.getByText(burger.name)).toBeInTheDocument()
  })

  it('filters the food grid by the selected category', async () => {
    renderPage()

    await userEvent.selectOptions(screen.getByRole('combobox'), 'Burger')

    expect(screen.getByText(burger.name)).toBeInTheDocument()
    expect(screen.queryByText(pizza.name)).not.toBeInTheDocument()
  })

  it('filters the food grid by the search box', async () => {
    renderPage()

    await userEvent.type(screen.getByPlaceholderText(/search your favourite dish/i), 'pizza')

    expect(screen.getByText(pizza.name)).toBeInTheDocument()
    expect(screen.queryByText(burger.name)).not.toBeInTheDocument()
  })

  it('does not reload the page when the search form is submitted', async () => {
    const { container } = renderPage()

    await userEvent.click(container.querySelector('button[type="submit"]'))

    expect(screen.getByText(pizza.name)).toBeInTheDocument()
  })
})
