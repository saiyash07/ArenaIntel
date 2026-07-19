import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import IncidentFeed from './IncidentFeed'

describe('IncidentFeed Component', () => {
  it('renders incident counts and listing labels', () => {
    render(<IncidentFeed />)
    expect(screen.getByText('Active Incidents')).toBeInTheDocument()
    expect(screen.getByText('CRITICAL')).toBeInTheDocument()
  })

  it('displays mock incidents from the store correctly', () => {
    render(<IncidentFeed />)
    // Checks that the initial incidents from state are rendered
    expect(screen.getByText(/Turnstile failure/i)).toBeInTheDocument()
    expect(screen.getByText(/Elevator near East Concourse/i)).toBeInTheDocument()
  })
})
