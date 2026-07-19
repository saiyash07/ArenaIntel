import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import AgentSidebar from './AgentSidebar'

// Mock AIOrb to simplify tests
vi.mock('./AIOrb', () => {
  return {
    default: () => <div data-testid="mock-ai-orb">AI Orb</div>
  }
})

describe('AgentSidebar Component', () => {
  it('renders the header and standby core status', () => {
    render(<AgentSidebar />)
    expect(screen.getByText('ArenaIntel Assistant')).toBeInTheDocument()
    expect(screen.getByText('Multilingual Agent')).toBeInTheDocument()
    expect(screen.getByTestId('mock-ai-orb')).toBeInTheDocument()
  })

  it('renders standard initial message', () => {
    render(<AgentSidebar />)
    expect(screen.getByText(/Hello! I am your/i)).toBeInTheDocument()
  })

  it('allows user to type text and send message', () => {
    render(<AgentSidebar />)
    const input = screen.getByLabelText('Ask ArenaIntel Operations Assistant')
    const sendButton = screen.getByLabelText('Send message')

    fireEvent.change(input, { target: { value: 'How is crowd flow?' } })
    expect(input.value).toBe('How is crowd flow?')

    fireEvent.click(sendButton)
    expect(screen.getByText('How is crowd flow?')).toBeInTheDocument()
    expect(input.value).toBe('')
  })
})
