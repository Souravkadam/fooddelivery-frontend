import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ExploreMenu from './ExploreMenu'
import { makeFood, renderWithStore } from '../../test/utils'

const pizza = makeFood({ id: 'f1', category: 'Pizza', imageUrl: 'https://img/pizza.jpg' })
const burger = makeFood({ id: 'f2', category: 'Burger', imageUrl: 'https://img/burger.jpg' })
const sushi = makeFood({ id: 'f3', category: 'Sushi', imageUrl: '' })
const tacos = makeFood({ id: 'f4', category: 'Tacos', imageUrl: '' })

const renderMenu = (foodList, props = {}) =>
  renderWithStore(<ExploreMenu category="All" setCategory={vi.fn()} {...props} />, {
    store: { foodList },
  })

const categoryLabels = (container) =>
  [...container.querySelectorAll('.explore-menu-list-item p')].map((el) => el.textContent)

describe('ExploreMenu', () => {
  it('lists only the categories that actually have food', () => {
    const { container } = renderMenu([pizza, burger])

    expect(categoryLabels(container)).toEqual(['Burger', 'Pizza'])
  })

  it('renders no categories when there is no food', () => {
    const { container } = renderMenu([])

    expect(categoryLabels(container)).toEqual([])
    expect(screen.getByText('Explore Our Menu')).toBeInTheDocument()
  })

  it('puts known categories first and sorts unknown ones alphabetically', () => {
    const { container } = renderMenu([tacos, sushi, pizza])

    expect(categoryLabels(container)).toEqual(['Pizza', 'Sushi', 'Tacos'])
  })

  it('de-duplicates categories shared by several food items', () => {
    const { container } = renderMenu([pizza, makeFood({ id: 'f9', category: 'Pizza' })])

    expect(categoryLabels(container)).toEqual(['Pizza'])
  })

  it('skips food items that have no category', () => {
    const { container } = renderMenu([makeFood({ id: 'f9', category: null })])

    expect(categoryLabels(container)).toEqual([])
  })

  it('uses the first food image it finds as the category icon', () => {
    renderMenu([pizza, makeFood({ id: 'f9', category: 'Pizza', imageUrl: 'https://img/other.jpg' })])

    expect(screen.getByRole('img', { name: 'Pizza' })).toHaveAttribute('src', pizza.imageUrl)
  })

  it('falls back to the bundled icon for a known category without an image', () => {
    renderMenu([makeFood({ id: 'f9', category: 'Salad', imageUrl: '' })])

    expect(screen.getByRole('img', { name: 'Salad' })).toBeInTheDocument()
  })

  it('renders an emoji placeholder for an unknown category without an image', () => {
    renderMenu([sushi])

    expect(screen.queryByRole('img', { name: 'Sushi' })).not.toBeInTheDocument()
    expect(screen.getByText('🍽️')).toBeInTheDocument()
  })

  it('selects a category that is not currently active', async () => {
    const setCategory = vi.fn()
    renderMenu([pizza], { setCategory })

    await userEvent.click(screen.getByText('Pizza'))

    expect(setCategory).toHaveBeenCalledTimes(1)
    expect(setCategory.mock.calls[0][0]('All')).toBe('Pizza')
  })

  it('toggles back to "All" when the active category is clicked again', async () => {
    const setCategory = vi.fn()
    renderMenu([pizza], { setCategory, category: 'Pizza' })

    await userEvent.click(screen.getByText('Pizza'))

    expect(setCategory.mock.calls[0][0]('pizza')).toBe('All')
  })

  it('marks the active category regardless of case', () => {
    const { container } = renderMenu([pizza, burger], { category: 'pizza' })

    const active = container.querySelectorAll('.active')
    expect(active).toHaveLength(1)
    expect(active[0]).toHaveAttribute('alt', 'Pizza')
  })

  it('scrolls the category strip in both directions', async () => {
    const scrollBy = vi.fn()
    const { container } = renderMenu([pizza])
    container.querySelector('.explore-menu-list').scrollBy = scrollBy

    await userEvent.click(container.querySelector('.bi-arrow-left-circle'))
    await userEvent.click(container.querySelector('.bi-arrow-right-circle'))

    expect(scrollBy).toHaveBeenNthCalledWith(1, { left: -200, behavior: 'smooth' })
    expect(scrollBy).toHaveBeenNthCalledWith(2, { left: 200, behavior: 'smooth' })
  })
})
