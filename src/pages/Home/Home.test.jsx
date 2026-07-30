import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Home from './Home'
import { makeFood, renderWithStore } from '../../test/utils'

const pizza = makeFood({ id: 'f1', name: 'Margherita Pizza', category: 'Pizza' })
const burger = makeFood({ id: 'f2', name: 'Veg Burger', category: 'Burger' })

const renderHome = () => renderWithStore(<Home />, { store: { foodList: [pizza, burger] } })

const categoryItem = (container, name) =>
  [...container.querySelectorAll('.explore-menu-list-item')].find(
    (item) => item.textContent.trim() === name
  )

describe('Home', () => {
  it('renders the hero, the category strip and the full food grid', () => {
    const { container } = renderHome()

    expect(container.querySelector('.header-title')).toBeInTheDocument()
    expect(screen.getByText('Explore Our Menu')).toBeInTheDocument()
    expect(screen.getByText(pizza.name)).toBeInTheDocument()
    expect(screen.getByText(burger.name)).toBeInTheDocument()
  })

  it('filters the food grid when a category is picked', async () => {
    const { container } = renderHome()

    await userEvent.click(categoryItem(container, 'Pizza'))

    expect(screen.getByText(pizza.name)).toBeInTheDocument()
    expect(screen.queryByText(burger.name)).not.toBeInTheDocument()
  })

  it('clears the filter when the active category is clicked again', async () => {
    const { container } = renderHome()
    await userEvent.click(categoryItem(container, 'Pizza'))

    await userEvent.click(categoryItem(container, 'Pizza'))

    expect(screen.getByText(pizza.name)).toBeInTheDocument()
    expect(screen.getByText(burger.name)).toBeInTheDocument()
  })
})
