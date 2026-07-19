import React, { useState, useRef, useEffect } from 'react'
import { useStadiumStore } from '../state/useStadiumStore'
import AIOrb from './AIOrb'
import { Send } from 'lucide-react'
// Safe parser to render basic formatting without dangerouslySetInnerHTML
function parseFormattedText(text) {
  if (!text) return ''
  const parts = text.split(/(<strong>.*?<\/strong>|<br\s*\/?>)/g)
  return parts.map((part, index) => {
    if (part.startsWith('<strong>') && part.endsWith('</strong>')) {
      const innerText = part.substring(8, part.length - 9)
      return <strong key={index}>{innerText}</strong>
    } else if (part.match(/<br\s*\/?>/)) {
      return <br key={index} />
    }
    return part
  })
}

export default function AgentSidebar() {
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: 'Hello! I am your <strong>ArenaIntel 2026 Operations Agent</strong>. I can query tournament guidelines, simulate crowd patterns, trigger access routes, and dispatch resources. How can I assist you?'
    }
  ])
  const [inputText, setInputText] = useState('')
  const [mcpLogs, setMcpLogs] = useState([])
  const messagesEndRef = useRef(null)

  const incidents = useStadiumStore((state) => state.incidents)
  const subAgentLogs = useStadiumStore((state) => state.subAgentLogs)
  const setAccessPathActive = useStadiumStore((state) => state.setAccessPathActive)
  const setActiveCamera = useStadiumStore((state) => state.setActiveCamera)
  const resolveIncident = useStadiumStore((state) => state.resolveIncident)
  const setAlertBroadcast = useStadiumStore((state) => state.setAlertBroadcast)

  useEffect(() => {
    if (messagesEndRef.current && typeof messagesEndRef.current.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, mcpLogs])

  const executeMCPLog = (toolName, params) => {
    const logObj = {
      tool: toolName,
      params: JSON.stringify(params),
      status: 'Success'
    }
    setMcpLogs((prev) => [...prev, logObj])
  }

  const handleSendMessage = (textToSend) => {
    const text = textToSend || inputText
    if (!text.trim()) return

    // User message
    setMessages((prev) => [...prev, { sender: 'user', text }])
    setInputText('')

    // Process GenAI mock reactions
    setTimeout(() => {
      const query = text.toLowerCase()

      // 1. Accessibility routing
      if (query.includes('wheelchair') || query.includes('access') || query.includes('ramp')) {
        executeMCPLog('highlightAccessibilityRoute', { start: 'Gate C', destination: 'Section 105' })
        setAccessPathActive(true)
        setMessages((prev) => [...prev, {
          sender: 'assistant',
          text: '<strong>Priority Wheelchair Route Activated</strong><br/>Priority wheelchair path from <strong>Gate C Access Ramp</strong> to <strong>Section 105</strong> is activated in the 3D telemetry display.'
        }])

      // 2. Security/Access Incident Dispatch
      } else if (query.includes('deploy') || query.includes('triage') || query.includes('congestion') || query.includes('squad') || query.includes('dispatch')) {
        setAccessPathActive(false) // Hide wheelchair route
        // Find which incident zone this query is referring to
        const matchingIncident = incidents.find(inc => 
          query.includes(inc.zone.toLowerCase()) || 
          query.includes(inc.id.toLowerCase()) ||
          inc.zone.toLowerCase().split(' ').some(word => word.length > 2 && query.includes(word))
        )

        if (matchingIncident) {
          executeMCPLog('dispatchSecurityResource', { zone: matchingIncident.zone, squad: 'Operations Response Team' })
          setMessages((prev) => [...prev, {
            sender: 'assistant',
            text: `<strong>Personnel Dispatched.</strong><br/>Emergency units have been sent to <strong>${matchingIncident.zone}</strong> to address the active ${matchingIncident.type} issue. Incident is marked resolved.`
          }])
          // Resolve the correct incident matching the zone
          resolveIncident(matchingIncident.id)
        } else {
          executeMCPLog('dispatchSecurityResource', { zone: 'Gate A', squad: 'Crowd-Control Bravo' })
          setMessages((prev) => [...prev, {
            sender: 'assistant',
            text: '<strong>Personnel Dispatched.</strong><br/>Gate A supervisor squads have opened alternate evacuation pathways. Congestion is predicted to clear within 8 minutes.'
          }])
          resolveIncident('incident-1')
        }

      // 3. CCTV Feed modal trigger
      } else if (query.includes('camera') || query.includes('cctv') || query.includes('feed')) {
        setAccessPathActive(false) // Hide wheelchair route
        let camName = 'CCTV - Gate B Concourse'
        if (query.includes('gate a')) camName = 'CCTV - Gate A Turnstiles'
        if (query.includes('gate c') || query.includes('transit')) camName = 'CCTV - Gate C Transit Area'

        executeMCPLog('fetchCCTVFeed', { cameraId: camName })
        setActiveCamera(camName)
        setMessages((prev) => [...prev, {
          sender: 'assistant',
          text: `<strong>CCTV Monitor Active.</strong> Connected to camera stream: <strong>${camName}</strong>.`
        }])

      // 4. Multilingual announcement translation
      } else if (query.includes('translate') || query.includes('spanish') || query.includes('es')) {
        setAccessPathActive(false) // Hide wheelchair route
        executeMCPLog('translateSecurityBroadcast', { targetLang: 'Spanish', text: 'Please exit via green walkways.' })
        setAlertBroadcast("Por favor, salgan a través de las pasarelas iluminadas de verde. Mantengan la calma.", "es")
        setMessages((prev) => [...prev, {
          sender: 'assistant',
          text: '<strong>Broadcast Translated:</strong><br/>"Por favor, salgan a través de las pasarelas iluminadas de verde. Mantengan la calma."'
        }])

      } else {
        setAccessPathActive(false) // Hide wheelchair route
        setMessages((prev) => [...prev, {
          sender: 'assistant',
          text: 'I parsed your query. Please ask for: "Show wheelchair access route", "Inspect CCTV Gate A", or "Triage Gate A congestion".'
        }])
      }
    }, 1000)
  }

  return (
    <section className="glass-panel rounded-md p-4 flex flex-col h-full overflow-hidden">
      <h2 className="card-title">
        ArenaIntel Assistant <span className="font-mono text-[9px] text-[#00f0ff]/50">Multilingual Agent</span>
      </h2>

      {/* AI Orb Status */}
      <div className="mb-3">
        <AIOrb />
      </div>

      {/* Dynamic collaboration feed ticker */}
      <div className="bg-black/45 border border-accent-purple/15 rounded p-2.5 mb-3 text-[10px] font-mono h-[95px] flex flex-col overflow-hidden">
        <div className="text-accent-purple font-bold border-b border-[#b026ff]/20 pb-1 mb-1.5 flex justify-between">
          <span>ACTIVE SUB-AGENTS</span>
          <span className="text-accent-cyan animate-pulse">● COLLABORATION FEED</span>
        </div>
        <div className="flex-1 overflow-y-auto pr-1">
          {subAgentLogs.map((log, idx) => (
            <div key={idx} className="mb-1 pb-1 border-b border-white/5 last:border-0 text-slate-300">
              <strong className="text-accent-purple">
                {log.split(':')[0]}:
              </strong>
              {log.split(':')[1]}
            </div>
          ))}
        </div>
      </div>

      {/* Chat scroll feed */}
      <div id="chat-messages" className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3 mb-3">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`p-3 rounded text-xs leading-relaxed max-w-[85%] ${
              msg.sender === 'user' 
                ? 'self-end bg-accent-cyan/10 border border-accent-cyan/20 text-white border-r-[3px] border-r-accent-cyan' 
                : 'self-start bg-accent-purple/5 border border-accent-purple/15 text-slate-200 border-l-[3px] border-l-accent-purple'
            }`}
          >
            {parseFormattedText(msg.text)}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts chips */}
      <div className="flex flex-wrap gap-1.5 mb-2.5">
        <button 
          onClick={() => handleSendMessage('Find wheelchair route from Gate C')}
          className="text-[9px] font-mono text-slate-400 bg-white/5 border border-white/10 hover:border-accent-cyan hover:text-white px-2 py-1 rounded cursor-pointer transition-all focus:outline-none focus:ring-1 focus:ring-accent-cyan"
        >
          Wheelchair route Gate C
        </button>
        <button 
          onClick={() => handleSendMessage('Triage Gate A congestion')}
          className="text-[9px] font-mono text-slate-400 bg-white/5 border border-white/10 hover:border-accent-cyan hover:text-white px-2 py-1 rounded cursor-pointer transition-all focus:outline-none focus:ring-1 focus:ring-accent-cyan"
        >
          Triage Gate A
        </button>
        <button 
          onClick={() => handleSendMessage('Inspect CCTV Gate A')}
          className="text-[9px] font-mono text-slate-400 bg-white/5 border border-white/10 hover:border-accent-cyan hover:text-white px-2 py-1 rounded cursor-pointer transition-all focus:outline-none focus:ring-1 focus:ring-accent-cyan"
        >
          Check CCTV Gate A
        </button>
      </div>

      {/* Chat Input */}
      <div className="flex gap-2 border-t border-accent-cyan/20 pt-3">
        <input 
          id="chat-user-input"
          type="text" 
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask ArenaIntel..." 
          aria-label="Ask ArenaIntel Operations Assistant"
          className="flex-1 bg-black/50 border border-accent-cyan/20 rounded p-2 text-xs text-white outline-none focus:border-accent-cyan focus:shadow-[0_0_8px_rgba(0,240,255,0.1)] transition-all focus:ring-1 focus:ring-accent-cyan"
        />
        <button 
          id="chat-send-btn"
          onClick={() => handleSendMessage()}
          aria-label="Send message"
          className="bg-accent-blue hover:bg-accent-cyan hover:text-black text-white p-2 rounded cursor-pointer transition-all flex items-center justify-center focus:outline-none focus:ring-1 focus:ring-accent-cyan"
        >
          <Send aria-hidden="true" className="w-3.5 h-3.5" />
        </button>
      </div>

    </section>
  )
}
