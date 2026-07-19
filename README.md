# ArenaIntel 2026 🏟️
### GenAI-Enabled FIFA World Cup 2026 Stadium Operations Console
> **Developed for the Google Prompt Wars Competition**

---

ArenaIntel 2026 is a cinematic, broadcast-grade, real-time command center dashboard designed for modern stadium operations. Built utilizing React 18, Vite, and React Three Fiber (R3F), the application visualizes live operations telemetry, security incident dispatch logs, and dynamic spectator flows.

---

## ⚡ Tech Stack Architecture
- **Front-End Core**: React 18 + Vite
- **3D Visualization**: React Three Fiber + three.js + @react-three/drei
- **Motion & Transitions**: Framer Motion + GSAP
- **State Management**: Zustand
- **Real-Time Telemetry Plots**: Recharts
- **Iconography**: Lucide React
- **Styling**: Tailwind CSS (Glassmorphism & Cyberpunk HUD color system)

---

## 🚀 Key Features

### 1. Stepped Seating Bowls & Volumetric Night Lighting
- Rendered realistic stepped radial seating tiers separated by vomitory walkway cuts.
- Volumetric floodlight beams constructed via semi-transparent cone meshes utilizing additive blend parameters, housing active spotLight sources.
- Metallic support beams and steel roof canopy structures providing scale and depth.

### 2. Custom Glassmorphic Options & Controls
- Custom state-controlled dropdown selectors replacing native HTML components.
- Native CSS-styled range sliders (`::-webkit-slider-thumb`) paired with dynamic React inline background gradients.
- Hover-triggered floating tooltip bubbles tracking exact metrics values.

### 3. Procedural CCTV Shader Modal
- Dedicated camera stream modal drawing a procedural WebGL noise shader mapping real-time thermal heat signatures of turnstile bottlenecks.
- Restructured vertex shaders compatible with raw WebGL contexts, avoiding Three.js template dependencies to ensure 100% stability.

### 4. Interactive Telemetry Click Routing
- Mesh click handlers mapping directly to the AI Operations Assistant chat input using native property setters.
- Triggers automated status checks and deploys response teams dynamically.

---

## 🛠️ Installation & Setup

1. Clone the repository:
   ```bash
   git clone git@github.com:saiyash07/ArenaIntel.git
   cd ArenaIntel
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch local development server:
   ```bash
   npm run dev
   ```

4. Compile production bundles:
   ```bash
   npm run build
   ```

5. Run automated test suites:
   ```bash
   npm run test
   ```

---

## 📄 License
This project is licensed under the MIT License. See the [LICENSE](file:///Users/saiyashpoojari/Desktop/Prompt%20wars/LICENSE) file for details.
