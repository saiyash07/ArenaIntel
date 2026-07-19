import React, { useRef, useEffect } from 'react'
import { useStadiumStore } from '../state/useStadiumStore'
import { ThermalShaderMaterial } from '../shaders/thermalShader'

export default function CCTVModal() {
  const activeCamera = useStadiumStore((state) => state.activeCamera)
  const setActiveCamera = useStadiumStore((state) => state.setActiveCamera)
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!activeCamera) return

    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl')
    if (!gl) {
      console.error('WebGL not supported')
      return
    }

    // Compile Shader Helpers
    const createShader = (gl, type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader))
        gl.deleteShader(shader)
        return null
      }
      return shader
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, ThermalShaderMaterial.vertexShader)
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, ThermalShaderMaterial.fragmentShader)

    const program = gl.createProgram()
    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Shader linking failed')
      return
    }

    gl.useProgram(program)

    // Set up geometry (fullscreen quad)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1.0, -1.0,  1.0, -1.0, -1.0,  1.0,
        -1.0,  1.0,  1.0, -1.0,  1.0,  1.0,
      ]),
      gl.STATIC_DRAW
    )

    const positionLoc = gl.getAttribLocation(program, 'position')
    gl.enableVertexAttribArray(positionLoc)
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0)

    // Uniform locations
    const timeLoc = gl.getUniformLocation(program, 'u_time')
    const resLoc = gl.getUniformLocation(program, 'u_resolution')

    gl.uniform2f(resLoc, canvas.width, canvas.height)

    let animationFrameId
    const startTime = Date.now()

    const render = () => {
      const elapsed = (Date.now() - startTime) / 1000
      gl.uniform1f(timeLoc, elapsed)

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 6)

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationFrameId)
      gl.deleteProgram(program)
      gl.deleteBuffer(buffer)
    }
  }, [activeCamera])

  useEffect(() => {
    if (!activeCamera) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveCamera(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeCamera, setActiveCamera])

  if (!activeCamera) return null

  return (
    <div 
      role="dialog"
      aria-modal="true"
      aria-labelledby="cctv-modal-title"
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[200] flex items-center justify-center transition-all duration-300"
    >
      <div className="bg-[#0c0a1a] border-2 border-accent-cyan rounded-md p-6 w-[450px] max-w-[90vw] shadow-[0_0_30px_rgba(0,240,255,0.3)]">
        <div className="flex justify-between items-center mb-4">
          <h3 
            id="cctv-modal-title"
            className="font-hud text-sm font-bold text-accent-cyan tracking-wider uppercase"
          >
            {activeCamera}
          </h3>
          <button 
            onClick={() => setActiveCamera(null)}
            aria-label="Close CCTV feed"
            className="text-slate-400 hover:text-white font-bold text-lg cursor-pointer focus:outline-none focus:text-white"
          >
            &times;
          </button>
        </div>
        
        <div className="w-full h-[230px] border border-[#00f0ff]/30 overflow-hidden relative flex items-center justify-center">
          {/* Recording indicators */}
          <div className="absolute top-3 left-3 text-accent-red font-mono font-bold text-[10px] tracking-wider z-10 flex items-center gap-1.5">
            REC <span className="w-2 h-2 rounded-full bg-accent-red animate-pulse" />
          </div>
          
          <canvas 
            ref={canvasRef} 
            width="400" 
            height="230" 
            className="w-full h-full object-cover"
          />

          <div className="absolute bottom-3 right-3 font-mono text-[9px] bg-black/60 border border-accent-cyan/30 text-accent-cyan px-2 py-1 rounded">
            1080p // THERMAL
          </div>
        </div>
      </div>
    </div>
  )
}
