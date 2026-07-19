import React from 'react'
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CCTVModal from './CCTVModal'
import { useStadiumStore } from '../state/useStadiumStore'

describe('CCTVModal Component', () => {
  beforeEach(() => {
    useStadiumStore.setState({ activeCamera: null })
  })

  it('renders nothing when activeCamera is null', () => {
    const { container } = render(<CCTVModal />)
    expect(container.firstChild).toBeNull()
  })

  it('renders CCTV modal when activeCamera is set', () => {
    useStadiumStore.setState({ activeCamera: 'CCTV - Gate A Turnstiles' })
    render(<CCTVModal />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('CCTV - Gate A Turnstiles')).toBeInTheDocument()
    expect(screen.getByLabelText('Close CCTV feed')).toBeInTheDocument()
  })

  it('closes when close button is clicked', () => {
    useStadiumStore.setState({ activeCamera: 'CCTV - Gate A Turnstiles' })
    render(<CCTVModal />)
    const closeBtn = screen.getByLabelText('Close CCTV feed')
    fireEvent.click(closeBtn)
    expect(useStadiumStore.getState().activeCamera).toBeNull()
  })
})
