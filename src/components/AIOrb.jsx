import React, { useRef, useEffect } from 'react'
import { useStadiumStore } from '../state/useStadiumStore'

export default function AIOrb() {
  const canvasRef = useRef(null)
  const isTalkingRef = useRef(false)

  useEffect(() => {
    const chatContainer = document.getElementById('chat-messages')
    if (!chatContainer) return

    const observer = new MutationObserver(() => {
      isTalkingRef.current = true
      setTimeout(() => {
        isTalkingRef.current = false
      }, 3000)
    })

    observer.observe(chatContainer, { childList: true })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId
    let time = 0

    const drawOrb = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      const cx = w / 2
      const cy = h / 2
      
      const speed = isTalkingRef.current ? 0.08 : 0.02
      time += speed

      // 1. Draw glowing background blur radial mesh
      const bgGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24)
      bgGlow.addColorStop(0, 'rgba(0, 240, 255, 0.35)')
      bgGlow.addColorStop(0.5, 'rgba(176, 38, 255, 0.15)')
      bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = bgGlow
      ctx.beginPath()
      ctx.arc(cx, cy, 24, 0, Math.PI * 2)
      ctx.fill()

      // 2. Layer 1: Core noise wave (Cyan)
      ctx.fillStyle = 'rgba(0, 240, 255, 0.7)'
      ctx.beginPath()
      let numPoints = 16
      let baseRadius = 14
      for (let i = 0; i <= numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2
        const noise = Math.sin(time * 2.5 + i * 1.5) * Math.cos(time * 0.9 - i * 0.5)
        const radius = baseRadius + noise * (isTalkingRef.current ? 4.5 : 2.0)
        const x = cx + Math.cos(angle) * radius
        const y = cy + Math.sin(angle) * radius
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()

      // 3. Layer 2: Secondary wave overlay (Purple)
      ctx.fillStyle = 'rgba(176, 38, 255, 0.55)'
      ctx.beginPath()
      for (let i = 0; i <= numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2
        const noise = Math.cos(time * 1.8 - i * 1.2) * Math.sin(time * 1.1 + i * 0.7)
        const radius = baseRadius + noise * (isTalkingRef.current ? 4.0 : 1.8)
        const x = cx + Math.cos(angle + Math.PI / 4) * radius
        const y = cy + Math.sin(angle + Math.PI / 4) * radius
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()

      // 4. Outer rotating scope ring
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, baseRadius + 6 + Math.sin(time * 1.2) * 1.5, 0, Math.PI * 2)
      ctx.stroke()

      // 5. Blinking status coordinate node
      const nodeX = cx + Math.cos(time * 1.5) * (baseRadius + 6)
      const nodeY = cy + Math.sin(time * 1.5) * (baseRadius + 6)
      ctx.fillStyle = '#00f0ff'
      ctx.beginPath()
      ctx.arc(nodeX, nodeY, 1.8, 0, Math.PI * 2)
      ctx.fill()

      animationFrameId = requestAnimationFrame(drawOrb)
    }

    drawOrb()
    return () => cancelAnimationFrame(animationFrameId)
  }, [])

  return (
    <div className="flex items-center gap-4 bg-black/40 p-3 border border-[#00f0ff]/10 rounded-md shadow-inner">
      <canvas ref={canvasRef} width="50" height="50" className="w-[45px] h-[45px]" />
      <div>
        <div className="font-hud text-xs text-accent-cyan font-bold tracking-wider uppercase" style={{ textShadow: '0 0 8px rgba(0,240,255,0.35)' }}>
          ArenaMind Core
        </div>
        <div className="font-mono text-[10px] text-slate-400">
          {isTalkingRef.current ? 'AI ROUTING ACTIVE' : 'STANDBY // NOMINAL'}
        </div>
      </div>
    </div>
  )
}
