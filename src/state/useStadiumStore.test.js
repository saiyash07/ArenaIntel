import { describe, it, expect, beforeEach } from 'vitest'
import { useStadiumStore } from './useStadiumStore'

describe('useStadiumStore', () => {
  beforeEach(() => {
    // Reset state to initial values before each test
    useStadiumStore.setState({
      phase: 'kickoff',
      attendance: 85000,
      shuttleFrequency: 4.0,
      alertLevel: 'normal',
      incidents: [
        { id: 'incident-1', type: 'congestion', zone: 'Gate A', desc: 'Turnstile failure causing crowd backup at Gate A entrance. Flow rate decreased by 40%.', level: 'critical' },
        { id: 'incident-2', type: 'access', zone: 'Section 203', desc: 'Elevator near East Concourse reported offline. Alternate ramp route required for section entry.', level: 'medium' }
      ],
      layers: {
        heatmap: true,
        access: true,
        cameras: true
      },
      activeCamera: null,
      viewMode: '2d',
      subAgentLogs: [
        "LogisticsAgent: Verifying Gate B shuttle arrival times...",
        "SecurityAgent: Scanning Gate A perimeter cameras...",
        "AccessAgent: Wheelchair ramp priority flow confirmed."
      ],
      accessPathActive: false,
      alertBroadcastText: "Nominal Operations. Please exit via the nearest illuminated walkways.",
      currentLanguage: 'en'
    })
  })

  it('should initialize with default state values', () => {
    const state = useStadiumStore.getState()
    expect(state.phase).toBe('kickoff')
    expect(state.attendance).toBe(85000)
    expect(state.shuttleFrequency).toBe(4.0)
    expect(state.alertLevel).toBe('normal')
    expect(state.incidents.length).toBe(2)
  })

  it('should update phase correctly', () => {
    useStadiumStore.getState().setPhase('halftime')
    expect(useStadiumStore.getState().phase).toBe('halftime')
  })

  it('should update attendance correctly', () => {
    useStadiumStore.getState().setAttendance(90000)
    expect(useStadiumStore.getState().attendance).toBe(90000)
  })

  it('should update shuttle frequency correctly', () => {
    useStadiumStore.getState().setShuttleFrequency(3.5)
    expect(useStadiumStore.getState().shuttleFrequency).toBe(3.5)
  })

  it('should update alert level correctly', () => {
    useStadiumStore.getState().setAlertLevel('elevated')
    expect(useStadiumStore.getState().alertLevel).toBe('elevated')
  })

  it('should update view mode correctly', () => {
    useStadiumStore.getState().setViewMode('3d')
    expect(useStadiumStore.getState().viewMode).toBe('3d')
  })

  it('should toggle layers correctly', () => {
    useStadiumStore.getState().toggleLayer('heatmap')
    expect(useStadiumStore.getState().layers.heatmap).toBe(false)
    useStadiumStore.getState().toggleLayer('heatmap')
    expect(useStadiumStore.getState().layers.heatmap).toBe(true)
  })

  it('should add a new incident', () => {
    const newIncident = { id: 'incident-3', type: 'security', zone: 'Gate B', desc: 'Suspicious bag found.', level: 'critical' }
    useStadiumStore.getState().addIncident(newIncident)
    expect(useStadiumStore.getState().incidents.length).toBe(3)
    expect(useStadiumStore.getState().incidents[2]).toEqual(newIncident)
  })

  it('should resolve an incident', () => {
    useStadiumStore.getState().resolveIncident('incident-1')
    expect(useStadiumStore.getState().incidents.length).toBe(1)
    expect(useStadiumStore.getState().incidents[0].id).toBe('incident-2')
  })

  it('should set active camera', () => {
    useStadiumStore.getState().setActiveCamera('CCTV - Gate B Concourse')
    expect(useStadiumStore.getState().activeCamera).toBe('CCTV - Gate B Concourse')
  })

  it('should set access path active', () => {
    useStadiumStore.getState().setAccessPathActive(true)
    expect(useStadiumStore.getState().accessPathActive).toBe(true)
  })

  it('should set alert broadcast correctly', () => {
    useStadiumStore.getState().setAlertBroadcast('Test Broadcast', 'es')
    expect(useStadiumStore.getState().alertBroadcastText).toBe('Test Broadcast')
    expect(useStadiumStore.getState().currentLanguage).toBe('es')
  })

  it('should log subagent messages and limit the log size to 8', () => {
    const store = useStadiumStore.getState()
    // Currently has 3 logs
    expect(store.subAgentLogs.length).toBe(3)
    
    // Add 6 logs to exceed the maximum of 8
    useStadiumStore.getState().logSubAgentMessage("Log 1")
    useStadiumStore.getState().logSubAgentMessage("Log 2")
    useStadiumStore.getState().logSubAgentMessage("Log 3")
    useStadiumStore.getState().logSubAgentMessage("Log 4")
    useStadiumStore.getState().logSubAgentMessage("Log 5")
    useStadiumStore.getState().logSubAgentMessage("Log 6")

    const updatedLogs = useStadiumStore.getState().subAgentLogs
    expect(updatedLogs.length).toBe(8)
    expect(updatedLogs[7]).toBe("Log 6")
    // Check that first log was shifted out
    expect(updatedLogs[0]).toBe("SecurityAgent: Scanning Gate A perimeter cameras...")
  })
})
