export const ThermalShaderMaterial = {
  uniforms: {
    u_time: { value: 0 },
    u_resolution: { value: [400, 230] }
  },
  vertexShader: `
    attribute vec2 position;
    varying vec2 vUv;
    void main() {
      vUv = position * 0.5 + 0.5;
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `,
  fragmentShader: `
    precision mediump float;
    uniform float u_time;
    uniform vec2 u_resolution;
    varying vec2 vUv;

    // Simplex 2D noise algorithm
    vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
    float snoise(vec2 v){
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
               -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy) );
      vec2 x0 = v -   i + dot(i, C.xx) ;
      vec2 i1;
      i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod(i, 289.0);
      vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
      + i.x + vec3(0.0, i1.x, 1.0 ));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
        dot(x12.zw,x12.zw)), 0.0);
      m = m*m ;
      m = m*m ;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 a0 = x - floor(x + 0.5);
      vec3 g = vec3(0.0);
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      vec3 oct = 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
      vec3 r = vec3(0.0);
      r.x = g.x * oct.x;
      r.y = g.y * oct.y;
      r.z = g.z * oct.z;
      return 130.0 * dot(m, r);
    }

    // Thermal Color LUT mapping
    vec3 getThermalColor(float intensity) {
      // Scale intensity
      intensity = clamp(intensity, 0.0, 1.0);
      
      // Color keyframes
      vec3 c0 = vec3(0.02, 0.01, 0.15); // Dark blue / Cold
      vec3 c1 = vec3(0.4, 0.0, 0.6);    // Purple / Warm
      vec3 c2 = vec3(0.9, 0.1, 0.2);    // Red / Hot
      vec3 c3 = vec3(0.95, 0.95, 0.1);  // Yellow / Extremely Hot
      vec3 c4 = vec3(1.0, 1.0, 1.0);    // White / Target Center
      
      if (intensity < 0.25) {
        return mix(c0, c1, intensity / 0.25);
      } else if (intensity < 0.5) {
        return mix(c1, c2, (intensity - 0.25) / 0.25);
      } else if (intensity < 0.75) {
        return mix(c2, c3, (intensity - 0.5) / 0.25);
      } else {
        return mix(c3, c4, (intensity - 0.75) / 0.25);
      }
    }

    void main() {
      vec2 uv = vUv;
      
      // Generate multiple simplex noise frequencies to represent moving heat signatures
      float n1 = snoise(uv * 3.0 + vec2(u_time * 0.4, u_time * 0.2)) * 0.5 + 0.5;
      float n2 = snoise(uv * 7.0 - vec2(u_time * 0.6, -u_time * 0.3)) * 0.5 + 0.5;
      float n3 = snoise(uv * 12.0 + vec2(0.0, u_time * 0.9)) * 0.5 + 0.5;
      
      // Mix layers to create heat centers representing spectators
      float heat = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
      
      // Add artificial hotspot in center representing turnstile bottlenecks
      float distToCenter = distance(uv, vec2(0.5, 0.5 + sin(u_time * 0.7) * 0.15));
      float hotspot = smoothstep(0.35, 0.0, distToCenter);
      heat = clamp(heat * 0.6 + hotspot * 0.6, 0.0, 1.0);
      
      // Get color mapping
      vec3 finalColor = getThermalColor(heat);
      
      // CCTV scanlines
      float scanline = sin(uv.y * 300.0) * 0.04;
      finalColor -= vec3(scanline);
      
      // Horizontal rolling screen bar
      float bar = smoothstep(0.02, 0.0, abs(uv.y - fract(u_time * 0.15)));
      finalColor += vec3(bar * 0.08);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};
