import React, { useEffect } from 'react'
import { useStadiumStore } from './state/useStadiumStore'
import OpsConsole from './components/OpsConsole'
import StadiumMap3D from './components/StadiumMap3D'
import AgentSidebar from './components/AgentSidebar'
import IncidentFeed from './components/IncidentFeed'
import CCTVModal from './components/CCTVModal'
import gsap from 'gsap'

export default function App() {
  const phase = useStadiumStore((state) => state.phase)
  const attendance = useStadiumStore((state) => state.attendance)
  const alertBroadcastText = useStadiumStore((state) => state.alertBroadcastText)
  const currentLanguage = useStadiumStore((state) => state.currentLanguage)

  // Staged Boot-up sequence on mount
  useEffect(() => {
    const tl = gsap.timeline()
    
    // Initial opacity reset
    gsap.set('.glass-panel', { opacity: 0, y: 30 })
    gsap.set('header', { opacity: 0, y: -20 })

    tl.to('header', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
      .to('.glass-panel', {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.25,
        ease: 'power3.out'
      }, '-=0.4')
  }, [])

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-bg-primary text-slate-100 select-none">
      
      {/* Header bar */}
      <header className="flex justify-between items-center px-7 py-4 bg-black/85 border-b-2 border-accent-cyan/20 z-[100] relative">
        <div className="flex items-center gap-3.5">
          <div className="logo-icon w-[38px] h-[38px] bg-black border-2 border-accent-cyan rounded flex items-center justify-center font-hud font-bold text-accent-cyan select-none">
            Ω
          </div>
          <div>
            <h1 className="font-hud text-lg font-bold uppercase tracking-wider bg-gradient-to-r from-white to-accent-cyan bg-clip-text text-transparent">
              ArenaIntel 2026
            </h1>
            <p className="text-[10px] text-accent-cyan font-mono tracking-[1.5px] uppercase">
              FIFA WORLD CUP TELEMETRY HUD
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="header-stat-badge bg-accent-cyan/5 border border-accent-cyan/15 px-4 py-2 rounded text-[11px] font-mono flex items-center gap-2.5">
            <span className="indicator w-2 h-2 rounded-full bg-accent-green" />
            <span>SYSTEMS: NOMINAL</span>
          </div>

          <div className="header-stat-badge bg-accent-cyan/5 border border-accent-cyan/15 px-4 py-2 rounded text-[11px] font-mono flex items-center gap-2.5">
            <span className="text-accent-cyan font-bold">MATCH:</span>
            <span>USA vs MEX • 45:00 (Halftime)</span>
          </div>

          <div className="header-stat-badge bg-accent-cyan/5 border border-accent-cyan/15 px-4 py-2 rounded text-[11px] font-mono flex items-center gap-2.5">
            <span className="text-accent-yellow font-bold">TOTAL TICKETS:</span>
            <span className="text-accent-cyan font-bold">{attendance.toLocaleString()}</span>
          </div>
        </div>
      </header>

      {/* Broadcast alert bar */}
      <div className="bg-[#b026ff]/5 border-b border-[#b026ff]/20 px-7 py-2 text-[10px] font-mono text-center flex items-center justify-center gap-2.5">
        <span className="w-2 h-2 rounded-full bg-accent-purple animate-pulse" />
        <span className="text-accent-purple font-bold uppercase">GLOBAL ANNOUNCEMENT [{currentLanguage.toUpperCase()}]:</span>
        <span className="text-slate-300 italic">"{alertBroadcastText}"</span>
      </div>

      {/* Operations Grid */}
      <main className="dashboard-grid flex-1 p-4 grid grid-cols-[340px_1fr_380px] grid-rows-[1fr_115px] gap-4 overflow-hidden">
        
        {/* Left Console */}
        <OpsConsole />

        {/* Center WebGL 3D map */}
        <div className="relative">
          <StadiumMap3D />
        </div>

        {/* Right Chat Sidebar */}
        <AgentSidebar />

        {/* Bottom Incidents List */}
        <div className="col-span-3">
          <IncidentFeed />
        </div>

      </main>

      {/* CCTV Monitor Shader Overlay */}
      <CCTVModal />

    </div>
  )
}
