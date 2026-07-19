import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import OpsConsole from './OpsConsole'

// Mock Recharts to avoid layout/ResizeObserver errors in JSDOM
vi.mock('recharts', () => {
  return {
    ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
    AreaChart: ({ children, data }) => <div data-testid="area-chart" data-data-len={data.length}>{children}</div>,
    Area: () => <div data-testid="area" />,
    XAxis: () => <div data-testid="xaxis" />,
    YAxis: () => <div data-testid="yaxis" />,
    Tooltip: () => <div data-testid="tooltip" />
  }
})

describe('OpsConsole Component', () => {
  it('renders title and sections correctly', () => {
    render(<OpsConsole />)
    expect(screen.getByText('Operations Console')).toBeInTheDocument()
    expect(screen.getByText('Telemetry HUD')).toBeInTheDocument()
    expect(screen.getByText('Tournament Phase')).toBeInTheDocument()
    expect(screen.getByText('Transit Frequency (Shuttles/Min)')).toBeInTheDocument()
  })

  it('displays the chart container', () => {
    render(<OpsConsole />)
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    expect(screen.getByTestId('area-chart')).toBeInTheDocument()
  })
})
