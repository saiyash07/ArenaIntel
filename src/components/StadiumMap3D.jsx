import React, { useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import { useStadiumStore } from '../state/useStadiumStore'
import * as THREE from 'three'
import gsap from 'gsap'

// Camera Rig to smoothly transition positions
function CameraController({ viewMode }) {
  const { camera } = useThree()

  useEffect(() => {
    if (viewMode === '2d') {
      gsap.to(camera.position, { x: 0, y: 15, z: 0.1, duration: 1.5, ease: 'power3.out' })
    } else {
      gsap.to(camera.position, { x: 0, y: 11, z: 13, duration: 1.5, ease: 'power3.out' })
    }
  }, [viewMode, camera])

  return null
}

// Volumetric floodlight tower helper
function LightTower({ position }) {
  const lightRef = useRef()

  return (
    <group position={position}>
      {/* Light Pole */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.08, 0.15, 5, 8]} />
        <meshStandardMaterial color="#2d2b3a" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Light Head Rig */}
      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[0.8, 0.4, 0.4]} />
        <meshStandardMaterial color="#1a1829" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Volumetric Beam Mesh (Translucent Cone) */}
      <mesh position={[0, 2.5, 0.6]} rotation={[0.4, 0, 0]}>
        <coneGeometry args={[1.5, 5.0, 16, 1, true]} />
        <meshBasicMaterial 
          color="#00f0ff" 
          transparent={true} 
          opacity={0.12} 
          blending={THREE.AdditiveBlending} 
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Active Light Sources */}
      <spotLight 
        ref={lightRef}
        position={[0, 5, 0.2]} 
        intensity={2.5} 
        angle={Math.PI / 6} 
        penumbra={0.6}
        color="#00f0ff"
        castShadow
      />
    </group>
  )
}

// Stepped Seating Section Block
function SeatingBlock({ id, startAngle, endAngle, innerRadius, outerRadius, steps, baseHeight, stepHeight, color }) {
  const groupRef = useRef()
  const incidents = useStadiumStore((state) => state.incidents)
  
  // Check if this section has an active congestion incident
  const hasIncident = incidents.some(inc => inc.zone.toLowerCase().includes(id.toLowerCase()))

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    if (hasIncident) {
      // Pulse red emissive glow
      const time = clock.getElapsedTime()
      const pulse = Math.sin(time * 6) * 0.5 + 0.5
      groupRef.current.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.emissive = new THREE.Color('#ff0055')
          child.material.emissiveIntensity = pulse * 0.8
        }
      })
    } else {
      groupRef.current.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.emissive = new THREE.Color(color)
          child.material.emissiveIntensity = 0.1
        }
      })
    }
  })

  // Generate stepped row meshes
  const rows = []
  const widthAngle = endAngle - startAngle - 0.08 // Vomitory gaps

  for (let s = 0; s < steps; s++) {
    const rad = innerRadius + (s * (outerRadius - innerRadius)) / steps
    const rWidth = (outerRadius - innerRadius) / steps
    const h = baseHeight + s * stepHeight

    rows.push(
      <mesh 
        key={s} 
        position={[0, h, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation()
          const chatMsg = document.getElementById('chat-user-input')
          if (chatMsg) {
            // Programmatically trigger React's synthetic onChange listener
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
            nativeInputValueSetter.call(chatMsg, `Status report on ${id}`)
            chatMsg.dispatchEvent(new Event('input', { bubbles: true }))
            
            // Dispatch click with small timeout to allow state cycle to commit
            const sendBtn = document.getElementById('chat-send-btn')
            if (sendBtn) {
              setTimeout(() => sendBtn.click(), 50)
            }
          }
        }}
      >
        <ringGeometry args={[rad, rad + rWidth - 0.05, 32, 1, startAngle + 0.04, widthAngle]} />
        <meshStandardMaterial 
          color={color} 
          metalness={0.1}
          roughness={0.6}
          side={THREE.DoubleSide}
          emissive={color}
          emissiveIntensity={0.1}
        />
      </mesh>
    )
  }

  return (
    <group ref={groupRef}>
      {rows}
    </group>
  )
}

export default function StadiumMap3D() {
  const viewMode = useStadiumStore((state) => state.viewMode)
  const setViewMode = useStadiumStore((state) => state.setViewMode)
  const activeCamera = useStadiumStore((state) => state.activeCamera)
  const setActiveCamera = useStadiumStore((state) => state.setActiveCamera)
  const layers = useStadiumStore((state) => state.layers)
  const toggleLayer = useStadiumStore((state) => state.toggleLayer)
  const accessPathActive = useStadiumStore((state) => state.accessPathActive)
  const incidents = useStadiumStore((state) => state.incidents)

  // Mow stripe grid coordinates
  const grassStripes = []
  for (let i = 0; i < 9; i++) {
    const isEven = i % 2 === 0
    const col = isEven ? '#12401f' : '#0c2d13'
    grassStripes.push(
      <mesh key={i} position={[-3.6 + i * 0.8 + 0.4, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.8, 4.6]} />
        <meshStandardMaterial color={col} roughness={0.8} />
      </mesh>
    )
  }

  // Seating sector parameters
  const sectors = []
  const numSectors = 8
  const innerRadiusLower = 2.4
  const outerRadiusLower = 3.3
  const innerRadiusUpper = 3.6
  const outerRadiusUpper = 4.8

  for (let i = 0; i < numSectors; i++) {
    const startAngle = (i / numSectors) * Math.PI * 2
    const endAngle = ((i + 1) / numSectors) * Math.PI * 2
    const secId = `Gate ${String.fromCharCode(65 + (i % 4))}` // Maps to Gate A, B, C, D

    // Color logic
    let col = '#00f0ff' // Default Cyan
    if (i % 4 === 1) col = '#b026ff' // Purple
    if (i % 4 === 2) col = '#39ff14' // Green

    sectors.push(
      <group key={i}>
        {/* Lower Seating Bowl (3 tiers) */}
        <SeatingBlock 
          id={secId}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={innerRadiusLower}
          outerRadius={outerRadiusLower}
          steps={3}
          baseHeight={0.15}
          stepHeight={0.25}
          color={col}
        />
        {/* Upper Seating Bowl (4 tiers) */}
        <SeatingBlock 
          id={secId}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={innerRadiusUpper}
          outerRadius={outerRadiusUpper}
          steps={4}
          baseHeight={1.15}
          stepHeight={0.35}
          color={col}
        />
      </group>
    )
  }

  return (
    <div className="relative flex-1 w-full h-full bg-[#030207] rounded-md border border-[#00f0ff]/10 overflow-hidden">
      
      {/* HUD borders */}
      <div className="hud-crosshair top-left"></div>
      <div className="hud-crosshair top-right"></div>
      <div className="hud-crosshair bottom-left"></div>
      <div className="hud-crosshair bottom-right"></div>

      {/* Layer selector */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <button 
          onClick={() => toggleLayer('heatmap')}
          className={`layer-btn text-[11px] border border-accent-cyan/30 px-3 py-1.5 rounded bg-black/60 font-mono text-left cursor-pointer transition-all ${layers.heatmap ? 'text-accent-cyan border-accent-cyan bg-accent-cyan/10' : 'text-slate-400'}`}
        >
          <span className="inline-block w-2 h-2 rounded-full mr-2 bg-accent-red"></span>
          FLOW HEATMAP
        </button>
        <button 
          onClick={() => toggleLayer('access')}
          className={`layer-btn text-[11px] border border-accent-cyan/30 px-3 py-1.5 rounded bg-black/60 font-mono text-left cursor-pointer transition-all ${layers.access ? 'text-accent-cyan border-accent-cyan bg-accent-cyan/10' : 'text-slate-400'}`}
        >
          <span className="inline-block w-2 h-2 rounded-full mr-2 bg-accent-green"></span>
          ACCESSIBILITY NODES
        </button>
        <button 
          onClick={() => toggleLayer('cameras')}
          className={`layer-btn text-[11px] border border-accent-cyan/30 px-3 py-1.5 rounded bg-black/60 font-mono text-left cursor-pointer transition-all ${layers.cameras ? 'text-accent-cyan border-accent-cyan bg-accent-cyan/10' : 'text-slate-400'}`}
        >
          <span className="inline-block w-2 h-2 rounded-full mr-2 bg-accent-cyan"></span>
          CCTV FEEDS
        </button>
      </div>

      {/* Camera triggers */}
      <div className="absolute bottom-4 right-4 z-10 flex gap-2">
        <button 
          onClick={() => setViewMode('2d')}
          className={`px-3 py-1.5 text-[11px] font-hud rounded border transition-all cursor-pointer ${viewMode === '2d' ? 'bg-accent-cyan text-black border-accent-cyan' : 'bg-black/85 text-accent-cyan border-accent-cyan'}`}
        >
          Flat 2D
        </button>
        <button 
          onClick={() => setViewMode('3d')}
          className={`px-3 py-1.5 text-[11px] font-hud rounded border transition-all cursor-pointer ${viewMode === '3d' ? 'bg-accent-cyan text-black border-accent-cyan' : 'bg-black/85 text-accent-cyan border-accent-cyan'}`}
        >
          Isometric 3D
        </button>
      </div>

      {/* Canvas */}
      <Canvas
        camera={{ position: [0, 11, 13], fov: 45 }}
        gl={{ antialias: true }}
        shadows
      >
        <ambientLight intensity={0.25} />
        
        {/* Pitch spotlights */}
        <LightTower position={[-6, 0, -6]} />
        <LightTower position={[6, 0, -6]} />
        <LightTower position={[-6, 0, 6]} />
        <LightTower position={[6, 0, 6]} />

        <fog attach="fog" args={['#030207', 10, 30]} />

        {/* Outer stadium outline shadow ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[25, 25]} />
          <meshStandardMaterial color="#030207" roughness={1.0} />
        </mesh>

        {/* Pitch Mow-stripes group */}
        <group>
          {grassStripes}
        </group>

        {/* Pitch boundary lines */}
        <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.2, 4.6]} />
          <meshStandardMaterial color="#ffffff" wireframe={true} />
        </mesh>

        {/* Dynamic seating bowl */}
        <group>
          {sectors}
        </group>

        {/* Steel roof canopy ring */}
        <group position={[0, 2.7, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[4.85, 0.15, 12, 64]} />
            <meshStandardMaterial color="#2d2b3a" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Canopy support columns */}
          {Array.from({ length: 8 }).map((_, idx) => {
            const angle = (idx / 8) * Math.PI * 2
            return (
              <mesh key={idx} position={[Math.cos(angle) * 4.8, -1.35, Math.sin(angle) * 4.8]}>
                <cylinderGeometry args={[0.04, 0.04, 2.7, 8]} />
                <meshStandardMaterial color="#1f1d2b" metalness={0.8} roughness={0.2} />
              </mesh>
            )
          })}
        </group>

        {/* Access route priority visualizer */}
        {layers.access && accessPathActive && (
          <mesh position={[0, 0.12, 0]}>
            <tubeGeometry args={[
              new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, 0, 5.0),  // Gate C
                new THREE.Vector3(0, 0, 3.0),
                new THREE.Vector3(-1.8, 0, 2.0),
                new THREE.Vector3(-2.6, 0, 0.0) // Sec 107
              ]),
              64, 0.08, 8, false
            ]} />
            <meshStandardMaterial 
              color="#39ff14" 
              emissive="#39ff14"
              emissiveIntensity={2.0}
            />
          </mesh>
        )}

        {/* Pinned 3D HTML Gates with Transform/Occlude */}
        <Html position={[0, 1.5, -5.2]} transform occlude>
          <div className="font-hud font-bold text-[9px] text-accent-cyan tracking-wider whitespace-nowrap bg-black/85 px-1.5 py-0.5 border border-accent-cyan/45 select-none">
            GATE A
          </div>
        </Html>
        {layers.cameras && (
          <Html position={[0, 2.0, -5.0]}>
            <div 
              onClick={() => setActiveCamera('CCTV - Gate A Turnstiles')}
              className="w-4.5 h-4.5 rounded-full bg-accent-cyan border border-white cursor-pointer shadow-[0_0_12px_#00f0ff] animate-ping"
            />
          </Html>
        )}

        <Html position={[5.2, 1.5, 0]} transform occlude>
          <div className="font-hud font-bold text-[9px] text-accent-cyan tracking-wider whitespace-nowrap bg-black/85 px-1.5 py-0.5 border border-accent-cyan/45 select-none">
            GATE B
          </div>
        </Html>
        {layers.cameras && (
          <Html position={[5.0, 2.0, 0]}>
            <div 
              onClick={() => setActiveCamera('CCTV - Gate B Concourse')}
              className="w-4.5 h-4.5 rounded-full bg-accent-cyan border border-white cursor-pointer shadow-[0_0_12px_#00f0ff] animate-ping"
            />
          </Html>
        )}

        <Html position={[0, 1.5, 5.2]} transform occlude>
          <div className="font-hud font-bold text-[9px] text-accent-cyan tracking-wider whitespace-nowrap bg-black/85 px-1.5 py-0.5 border border-accent-cyan/45 select-none">
            GATE C
          </div>
        </Html>
        {layers.cameras && (
          <Html position={[0, 2.0, 5.0]}>
            <div 
              onClick={() => setActiveCamera('CCTV - Gate C Transit Area')}
              className="w-4.5 h-4.5 rounded-full bg-accent-cyan border border-white cursor-pointer shadow-[0_0_12px_#00f0ff] animate-ping"
            />
          </Html>
        )}

        <Html position={[-5.2, 1.5, 0]} transform occlude>
          <div className="font-hud font-bold text-[9px] text-accent-cyan tracking-wider whitespace-nowrap bg-black/85 px-1.5 py-0.5 border border-accent-cyan/45 select-none">
            GATE D
          </div>
        </Html>

        <CameraController viewMode={viewMode} />
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          minDistance={6}
          maxDistance={25}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>
    </div>
  )
}
