import React, { useState, useEffect, useRef } from 'react'
import { useStadiumStore } from '../state/useStadiumStore'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts'
import { ChevronDown } from 'lucide-react'

// Custom Dropdown Component
function CustomSelect({ label, value, options, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  const labelId = useRef(`label-${Math.random().toString(36).substr(2, 9)}`).current

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedOption = options.find(opt => opt.value === value)

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setIsOpen(!isOpen)
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!isOpen) {
        setIsOpen(true)
      } else {
        const currentIndex = options.findIndex(opt => opt.value === value)
        const nextIndex = (currentIndex + 1) % options.length
        onChange(options[nextIndex].value)
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!isOpen) {
        setIsOpen(true)
      } else {
        const currentIndex = options.findIndex(opt => opt.value === value)
        const prevIndex = (currentIndex - 1 + options.length) % options.length
        onChange(options[prevIndex].value)
      }
    }
  }

  return (
    <div className="control-group mb-4 relative" ref={dropdownRef}>
      <label 
        id={labelId}
        className="text-[10px] font-hud text-slate-400 uppercase tracking-widest block mb-1.5"
      >
        {label}
      </label>
      
      <button 
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={labelId}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className="w-full bg-black/60 border border-accent-cyan/25 hover:border-accent-cyan/60 rounded px-3 py-2.5 flex justify-between items-center cursor-pointer font-mono text-xs text-white transition-all shadow-[0_4px_10px_rgba(0,0,0,0.3)] text-left focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan"
      >
        <span>{selectedOption ? selectedOption.label : 'Select...'}</span>
        <ChevronDown 
          aria-hidden="true"
          className={`w-3.5 h-3.5 text-accent-cyan transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {isOpen && (
        <div 
          role="listbox"
          aria-labelledby={labelId}
          className="absolute left-0 right-0 mt-1 bg-glass-bg border border-accent-cyan/35 rounded-md shadow-2xl z-[150] overflow-hidden backdrop-blur-md"
        >
          {options.map((opt) => (
            <div
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              tabIndex={0}
              onClick={() => {
                onChange(opt.value)
                setIsOpen(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onChange(opt.value)
                  setIsOpen(false)
                }
              }}
              className={`px-3.5 py-2.5 text-xs font-mono cursor-pointer transition-all focus:outline-none focus:bg-white/10 ${
                opt.value === value 
                  ? 'bg-accent-cyan/15 text-accent-cyan border-l-2 border-accent-cyan font-bold' 
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Custom Slider Component with dynamic floating tooltip
function CustomSlider({ label, min, max, step, value, onChange, formatVal }) {
  const [isFocusedOrHovered, setIsFocusedOrHovered] = useState(false)
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className="control-group mb-4 relative">
      <div className="flex justify-between text-[10px] font-hud text-slate-400 uppercase tracking-widest mb-1.5">
        <span>{label}</span>
        <span className="font-mono text-accent-cyan">{formatVal ? formatVal(value) : value}</span>
      </div>

      <div 
        className="relative py-2"
        onMouseEnter={() => setIsFocusedOrHovered(true)}
        onMouseLeave={() => setIsFocusedOrHovered(false)}
      >
        <input 
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          onFocus={() => setIsFocusedOrHovered(true)}
          onBlur={() => setIsFocusedOrHovered(false)}
          aria-label={label}
          className="custom-range-slider focus:outline-none focus:ring-1 focus:ring-accent-cyan rounded"
          style={{ 
            background: `linear-gradient(to right, #b026ff 0%, #00f0ff ${pct}%, rgba(255, 255, 255, 0.1) ${pct}%, rgba(255, 255, 255, 0.1) 100%)` 
          }}
        />

        {/* Floating Tooltip Bubble */}
        <div 
          className="absolute -top-7 -translate-x-1/2 bg-black/90 border border-accent-cyan/45 text-accent-cyan font-mono text-[9px] px-1.5 py-0.5 rounded shadow-lg pointer-events-none transition-opacity duration-200"
          style={{ 
            left: `${pct}%`,
            opacity: isFocusedOrHovered ? 1 : 0
          }}
        >
          {formatVal ? formatVal(value) : value}
        </div>
      </div>
    </div>
  )
}

export default function OpsConsole() {
  const phase = useStadiumStore((state) => state.phase)
  const setPhase = useStadiumStore((state) => state.setPhase)
  const attendance = useStadiumStore((state) => state.attendance)
  const setAttendance = useStadiumStore((state) => state.setAttendance)
  const shuttleFrequency = useStadiumStore((state) => state.shuttleFrequency)
  const setShuttleFrequency = useStadiumStore((state) => state.setShuttleFrequency)
  const alertLevel = useStadiumStore((state) => state.alertLevel)
  const setAlertLevel = useStadiumStore((state) => state.setAlertLevel)
  const incidents = useStadiumStore((state) => state.incidents)

  const [chartData, setChartData] = useState([
    { time: '10:00', flow: 3200 },
    { time: '10:10', flow: 3800 },
    { time: '10:20', flow: 4100 },
    { time: '10:30', flow: 4600 },
    { time: '10:40', flow: 4800 },
    { time: '10:50', flow: 4700 }
  ])

  const [liveMetrics, setLiveMetrics] = useState({
    flow: 4800,
    wait: 12,
    sustain: 94.2
  })

  useEffect(() => {
    const timer = setInterval(() => {
      const isHighFlow = phase === 'halftime' || phase === 'departure'
      const baseFlow = isHighFlow ? 5800 : 3800
      const flowNoise = Math.floor(Math.random() * 400) - 200
      const currentFlow = Math.max(1200, Math.round(baseFlow + flowNoise))

      const baseWait = incidents.length > 0 ? 16 : 4
      const waitNoise = Math.floor(Math.random() * 4) - 2
      const currentWait = Math.max(2, Math.round(baseWait + waitNoise))

      const sustainFloat = (94.0 + Math.random() * 0.8).toFixed(1)

      setLiveMetrics({
        flow: currentFlow,
        wait: currentWait,
        sustain: parseFloat(sustainFloat)
      })

      setChartData((prev) => {
        const next = [...prev.slice(1), { 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
          flow: currentFlow 
        }]
        return next
      })
    }, 3000)

    return () => clearInterval(timer)
  }, [phase, incidents])

  const getSymptomColors = (val, type) => {
    if (type === 'density') {
      if (attendance > 80000) return { text: 'CRITICAL', style: 'text-accent-red font-bold' }
      if (attendance > 50000) return { text: 'HIGH', style: 'text-accent-yellow font-bold' }
      return { text: 'NOMINAL', style: 'text-accent-green font-bold' }
    }
    if (type === 'transit') {
      if (shuttleFrequency < 3.0) return { text: 'BUSY', style: 'text-accent-yellow font-bold' }
      if (shuttleFrequency < 2.0) return { text: 'CRITICAL', style: 'text-accent-red font-bold' }
      return { text: 'NOMINAL', style: 'text-accent-green font-bold' }
    }
  }

  const phaseOptions = [
    { value: 'arrival', label: 'Pre-Match (Arrival Flow)' },
    { value: 'kickoff', label: 'Match Kickoff / Playtime' },
    { value: 'halftime', label: 'Halftime Concourse Rush' },
    { value: 'departure', label: 'Post-Match (Exit Flow)' }
  ]

  const alertOptions = [
    { value: 'normal', label: 'Standard Operations' },
    { value: 'elevated', label: 'Elevated Alert (High Flow)' },
    { value: 'critical', label: 'Emergency Rerouting Only' }
  ]

  return (
    <section className="glass-panel rounded-md p-4 flex flex-col overflow-hidden h-full">
      <h2 className="card-title mb-4">
        Operations Console <span className="font-mono text-[9px] text-[#00f0ff]/50">Telemetry HUD</span>
      </h2>

      <div className="control-scrollable flex-1 pr-1 overflow-y-auto">
        
        {/* Custom Phase Select */}
        <CustomSelect 
          label="Tournament Phase" 
          value={phase} 
          options={phaseOptions} 
          onChange={setPhase} 
        />

        {/* Custom Attendance Slider */}
        <CustomSlider 
          label="Target Attendance" 
          min={10000} 
          max={95000} 
          step={5000} 
          value={attendance} 
          onChange={setAttendance} 
          formatVal={(v) => v.toLocaleString()}
        />

        {/* Custom Shuttle Slider */}
        <CustomSlider 
          label="Transit Frequency (Shuttles/Min)" 
          min={1.0} 
          max={10.0} 
          step={0.5} 
          value={shuttleFrequency} 
          onChange={setShuttleFrequency} 
          formatVal={(v) => `${v.toFixed(1)}/m`}
        />

        {/* Custom Alert Select */}
        <CustomSelect 
          label="Security Alert Level" 
          value={alertLevel} 
          options={alertOptions} 
          onChange={setAlertLevel} 
        />

        <hr className="border-[#00f0ff]/10 my-4" />

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-black/40 border border-white/5 p-3 rounded text-center relative before:absolute before:top-0 before:left-0 before:w-1 before:h-full before:bg-accent-cyan">
            <div className="font-mono text-xs text-slate-400 uppercase tracking-wide">Density</div>
            <div className={`font-mono text-base mt-1 ${getSymptomColors(attendance, 'density').style}`}>
              {getSymptomColors(attendance, 'density').text}
            </div>
          </div>
          
          <div className="bg-black/40 border border-white/5 p-3 rounded text-center relative before:absolute before:top-0 before:left-0 before:w-1 before:h-full before:bg-accent-green">
            <div className="font-mono text-xs text-slate-400 uppercase tracking-wide">Transit Load</div>
            <div className={`font-mono text-base mt-1 ${getSymptomColors(shuttleFrequency, 'transit').style}`}>
              {getSymptomColors(shuttleFrequency, 'transit').text}
            </div>
          </div>

          <div className="bg-black/40 border border-white/5 p-3 rounded text-center relative before:absolute before:top-0 before:left-0 before:w-1 before:h-full before:bg-accent-red">
            <div className="font-mono text-xs text-slate-400 uppercase tracking-wide">Incidents</div>
            <div className="font-mono text-base text-accent-red mt-1 font-bold">
              {incidents.length}
            </div>
          </div>

          <div className="bg-black/40 border border-white/5 p-3 rounded text-center relative before:absolute before:top-0 before:left-0 before:w-1 before:h-full before:bg-accent-purple">
            <div className="font-mono text-xs text-slate-400 uppercase tracking-wide">Sustain Rate</div>
            <div className="font-mono text-base text-accent-purple mt-1 font-bold">
              {liveMetrics.sustain}%
            </div>
          </div>
        </div>

        {/* Telemetry live graph */}
        <div className="bg-black/45 border border-accent-cyan/10 p-3 rounded-md">
          <div className="flex justify-between font-mono text-[9px] text-slate-400 mb-2">
            <span>REAL-TIME THROUGHPUT</span>
            <span className="text-accent-cyan">{liveMetrics.flow.toLocaleString()}/min</span>
          </div>
          <div className="h-[80px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" hide />
                <YAxis hide domain={['dataMin - 500', 'dataMax + 500']} />
                <Tooltip 
                  contentStyle={{ background: '#070512', border: '1px solid #00f0ff', borderRadius: '4px', fontSize: '9px', fontFamily: 'monospace' }}
                  labelStyle={{ color: '#00f0ff' }}
                />
                <Area type="monotone" dataKey="flow" stroke="#00f0ff" strokeWidth={1.5} fillOpacity={1} fill="url(#colorFlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </section>
  )
}
