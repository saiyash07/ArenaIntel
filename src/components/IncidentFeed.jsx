import React from 'react'
import { useStadiumStore } from '../state/useStadiumStore'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, CheckCircle } from 'lucide-react'

export default function IncidentFeed() {
  const incidents = useStadiumStore((state) => state.incidents)
  const resolveIncident = useStadiumStore((state) => state.resolveIncident)

  const handleResolve = (id) => {
    resolveIncident(id)
  }

  const handleAIDispatch = (zone) => {
    const chatInput = document.getElementById('chat-user-input')
    if (chatInput) {
      // Programmatically trigger React's synthetic onChange listener
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      nativeInputValueSetter.call(chatInput, `Deploy emergency squad to ${zone}`)
      chatInput.dispatchEvent(new Event('input', { bubbles: true }))
      
      const sendBtn = document.getElementById('chat-send-btn')
      if (sendBtn) {
        setTimeout(() => sendBtn.click(), 50)
      }
    }
  }

  return (
    <section className="glass-panel rounded-md p-3 flex flex-row items-center gap-4 overflow-hidden h-full">
      <div className="min-w-[150px] border-r border-white/5 pr-4 flex flex-col justify-center">
        <div className="font-hud text-[10px] text-slate-400 uppercase tracking-wider">Active Incidents</div>
        <div className="font-mono text-2xl font-bold text-accent-red mt-1 flex items-center gap-2">
          <span>{incidents.length}</span>
          <span className="text-[9px] bg-accent-red/20 border border-accent-red text-accent-red px-1.5 py-0.5 rounded font-hud tracking-widest font-normal">
            CRITICAL
          </span>
        </div>
      </div>

      <div className="flex-1 flex gap-3 overflow-x-auto py-1 pr-1 scrollbar-thin">
        <AnimatePresence initial={false}>
          {incidents.map((inc) => (
            <motion.div
              key={inc.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85, y: -20, transition: { duration: 0.25 } }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className={`border p-3 rounded-md min-w-[290px] max-w-[330px] flex flex-col gap-1.5 flex-shrink-0 transition-all ${
                inc.level === 'critical' 
                  ? 'bg-accent-red/5 border-accent-red/30' 
                  : 'bg-accent-yellow/5 border-accent-yellow/30'
              }`}
            >
              <div className="flex justify-between font-mono text-[9px]">
                <span className="text-accent-red font-bold">ID: {inc.id.toUpperCase()} • {inc.zone}</span>
                <span className="text-slate-400 uppercase">{inc.type}</span>
              </div>
              <div className="text-[11px] text-slate-300 font-medium">
                {inc.desc}
              </div>
              <div className="flex gap-2 mt-1">
                <button 
                  onClick={() => handleResolve(inc.id)}
                  className="flex-1 text-[10px] font-hud bg-white/5 hover:bg-accent-green hover:text-black border border-white/10 hover:border-accent-green px-2 py-1 rounded cursor-pointer transition-all flex items-center justify-center gap-1"
                >
                  <CheckCircle aria-hidden="true" className="w-2.5 h-2.5" /> Resolve
                </button>
                <button 
                  onClick={() => handleAIDispatch(inc.zone)}
                  className="flex-1 text-[10px] font-hud bg-accent-red/20 hover:bg-accent-red text-accent-red hover:text-white border border-accent-red/30 hover:border-accent-red px-2 py-1 rounded cursor-pointer transition-all flex items-center justify-center gap-1"
                >
                  <AlertCircle aria-hidden="true" className="w-2.5 h-2.5" /> AI Dispatch
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  )
}
