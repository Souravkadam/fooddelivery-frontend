import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Header from './Header'

describe('Header', () => {
  it('renders the hero copy and the primary calls to action', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Order Your/)
    expect(screen.getByRole('link', { name: /explore menu/i })).toHaveAttribute('href', '/explore')
    expect(screen.getByRole('link', { name: /view cart/i })).toHaveAttribute('href', '/cart')
    expect(screen.getByText('500+')).toBeInTheDocument()
  })
})
