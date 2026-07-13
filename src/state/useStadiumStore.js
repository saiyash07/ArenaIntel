import { create } from 'zustand'

export const useStadiumStore = create((set, get) => ({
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
  viewMode: '2d', // '2d' or '3d' (isometric)
  subAgentLogs: [
    "LogisticsAgent: Verifying Gate B shuttle arrival times...",
    "SecurityAgent: Scanning Gate A perimeter cameras...",
    "AccessAgent: Wheelchair ramp priority flow confirmed."
  ],
  accessPathActive: false,
  alertBroadcastText: "Nominal Operations. Please exit via the nearest illuminated walkways.",
  currentLanguage: 'en',

  setPhase: (phase) => set({ phase }),
  setAttendance: (attendance) => set({ attendance }),
  setShuttleFrequency: (shuttleFrequency) => set({ shuttleFrequency }),
  setAlertLevel: (alertLevel) => set({ alertLevel }),
  setViewMode: (viewMode) => set({ viewMode }),
  
  toggleLayer: (layerName) => set((state) => ({
    layers: { ...state.layers, [layerName]: !state.layers[layerName] }
  })),

  addIncident: (incident) => set((state) => ({
    incidents: [...state.incidents, incident]
  })),

  resolveIncident: (id) => set((state) => ({
    incidents: state.incidents.filter(inc => inc.id !== id)
  })),

  setActiveCamera: (cameraName) => set({ activeCamera: cameraName }),

  setAccessPathActive: (active) => set({ accessPathActive: active }),

  setAlertBroadcast: (text, lang) => set({ alertBroadcastText: text, currentLanguage: lang }),

  logSubAgentMessage: (message) => set((state) => {
    const updated = [...state.subAgentLogs, message];
    if (updated.length > 8) updated.shift();
    return { subAgentLogs: updated };
  })
}));
