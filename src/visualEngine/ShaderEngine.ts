import * as THREE from 'three';

/**
 * ShaderEngine
 * Compiles and manages reusable GLSL shaders for JIVLO VISUAL ENGINE 1.0:
 * - Bright Open Futuristic Jungle Sky Dome (golden sunlight + twilight aurora)
 * - Natural Green Grassy Clearing Terrain + Sunlit Center Path + Shockwave Glow
 * - Volumetric Golden Sunbeams / God-Rays piercing through forest canopy
 * - Royal Sonic Energy Wave (layered electric blue, violet, gold, aurora rings)
 * - Volumetric Thin Forest Mist
 */
export class ShaderEngine {
  /**
   * Bright, majestic open futuristic jungle sky dome with golden sunlight breaking
   * above the forest horizon and luminous aurora ribbons (never dark or boxed-in).
   */
  public createFuturisticSkyMaterial(): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSurge: { value: 0 },
      },
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSurge;
        varying vec3 vWorldDir;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        void main() {
          float h = clamp(vWorldDir.y * 0.5 + 0.5, 0.0, 1.0);
          float elev = clamp(vWorldDir.y, 0.0, 1.0);

          // Bright, airy cinematic sky (cerulean upper vault -> teal-gold sunlit horizon)
          vec3 zenithCol = vec3(0.07, 0.17, 0.36);
          vec3 midSkyCol = vec3(0.14, 0.34, 0.58);
          vec3 horizonCol = vec3(0.32, 0.56, 0.68);
          vec3 goldenSunGlow = vec3(1.0, 0.84, 0.48);

          vec3 sky = mix(horizonCol, midSkyCol, smoothstep(0.0, 0.34, elev));
          sky = mix(sky, zenithCol, smoothstep(0.32, 0.92, elev));

          // Golden sun disk & warm sunlit haze behind center-upper forest vista
          vec3 sunDir = normalize(vec3(0.16, 0.32, -0.93));
          float sunAlign = max(0.0, dot(normalize(vWorldDir), sunDir));
          float sunHalo = pow(sunAlign, 6.0) * 0.65 + pow(sunAlign, 38.0) * 0.85;
          sky += goldenSunGlow * sunHalo * (0.9 + uSurge * 0.45);

          // Warm golden horizon atmospheric glow
          float warmMist = exp(-pow(vWorldDir.x * 1.4, 2.0)) * exp(-pow((elev - 0.06) * 4.2, 2.0));
          sky += vec3(0.82, 0.62, 0.34) * warmMist * (0.48 + uSurge * 0.35);

          // Futuristic iridescent aurora ribbons across upper sky
          vec2 aUv = vec2(vWorldDir.x * 2.5 + uTime * 0.05, elev * 3.4);
          float ribbon1 = sin(aUv.x * 3.0 + noise(aUv * 2.0) * 2.8 + uTime * 0.42);
          float curtain1 = smoothstep(0.32, 0.98, ribbon1) * smoothstep(0.12, 0.36, elev) * (1.0 - smoothstep(0.56, 0.94, elev));

          float ribbon2 = cos(aUv.x * 2.2 - noise(aUv * 1.7 + 3.7) * 2.4 - uTime * 0.3);
          float curtain2 = smoothstep(0.38, 0.96, ribbon2) * smoothstep(0.18, 0.44, elev) * (1.0 - smoothstep(0.62, 0.96, elev));

          vec3 electricCyan = vec3(0.18, 0.86, 0.98);
          vec3 royalViolet = vec3(0.68, 0.42, 0.98);
          vec3 imperialGold = vec3(0.98, 0.78, 0.28);

          sky += electricCyan * curtain1 * (0.24 + uSurge * 0.34);
          sky += royalViolet * curtain2 * (0.22 + uSurge * 0.32);
          sky += imperialGold * curtain1 * curtain2 * (0.18 + uSurge * 0.38);

          // Ground hemisphere natural blend
          sky = mix(vec3(0.12, 0.28, 0.22), sky, smoothstep(0.43, 0.52, h));

          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    });
  }

  /**
   * Natural sunlit green grassy meadow arena with organic earth center clearing,
   * subtle bioluminescent jungle accents, and sonic shockwave illumination.
   */
  public createArenaGroundMaterial(): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWaveProgress: { value: 0 },
        uWaveIntensity: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uWaveProgress;
        uniform float uWaveIntensity;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          vec2 xz = vWorldPos.xz;
          float dist = length(xz);

          // Organic turf micro-texture
          float turf = noise(xz * 1.8) * 0.6 + noise(xz * 5.2) * 0.4;

          // Rich sunlit jungle meadow greens + warm earthy clearing path in center
          vec3 lushGrass = mix(vec3(0.09, 0.29, 0.16), vec3(0.18, 0.44, 0.22), turf);
          vec3 sunlitMeadow = mix(vec3(0.16, 0.40, 0.20), vec3(0.28, 0.54, 0.24), turf);
          vec3 warmEarthPath = mix(vec3(0.24, 0.25, 0.18), vec3(0.36, 0.34, 0.22), turf);

          // Center clearing opening where the Lion walks toward the viewer
          float pathMask = exp(-pow(xz.x * 0.72, 2.0)) * (1.0 - smoothstep(2.5, 9.5, abs(xz.y)));
          float centerSunPool = exp(-dist * dist * 0.055);

          vec3 col = mix(lushGrass, sunlitMeadow, centerSunPool * 0.85);
          col = mix(col, warmEarthPath, pathMask * 0.42);

          // Subtle futuristic bioluminescent cyan-violet soil shimmer on perimeter
          float periMask = smoothstep(2.4, 7.5, dist) * (1.0 - smoothstep(10.0, 20.0, dist));
          float bioSpot = smoothstep(0.66, 0.92, noise(xz * 0.95 + vec2(uTime * 0.04, 0.0)));
          vec3 bioCol = mix(vec3(0.10, 0.68, 0.92), vec3(0.58, 0.32, 0.92), noise(xz * 0.6));
          col += bioCol * bioSpot * periMask * (0.28 + uWaveIntensity * 0.42);

          // Golden sunlight pool warming the central arena
          col += vec3(0.42, 0.34, 0.14) * centerSunPool * (0.42 + uWaveIntensity * 0.35);

          // Expanding Royal Sonic Energy Wave sweep across grass floor
          float waveRadius = uWaveProgress * 15.0;
          float waveBand = exp(-pow((dist - waveRadius) * 0.85, 2.0)) * uWaveIntensity;
          vec3 auroraWave = mix(
            vec3(0.16, 0.82, 1.0),
            mix(vec3(0.68, 0.36, 1.0), vec3(1.0, 0.80, 0.24), 0.5 + 0.5 * sin(dist * 1.8 - uTime * 7.0)),
            0.55
          );
          col += auroraWave * waveBand * 0.95;

          // Smooth horizon distance blend into sunlit jungle haze
          float horizonFade = smoothstep(13.0, 27.0, dist);
          col = mix(col, vec3(0.18, 0.38, 0.36), horizonFade);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  /**
   * Diagonal volumetric golden sunbeams piercing through the upper jungle canopy.
   */
  public createGoldenSunbeamsMaterial(): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSurge: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSurge;
        varying vec2 vUv;

        void main() {
          float beamCenter = exp(-pow((vUv.x - 0.5) * 2.4, 2.0));
          float verticalFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
          float shimmer = 0.78 + 0.22 * sin(vUv.x * 16.0 + uTime * 0.9);
          vec3 goldShaft = mix(vec3(1.0, 0.78, 0.34), vec3(1.0, 0.94, 0.72), beamCenter);
          float alpha = beamCenter * verticalFade * shimmer * (0.16 + uSurge * 0.14);
          gl_FragColor = vec4(goldShaft, alpha);
        }
      `,
    });
  }

  /**
   * ROYAL SONIC ENERGY WAVE GLSL Shader
   * Renders multi-layered transparent circular acoustic shockwaves in electric blue,
   * violet, gold, and aurora iridescence expanding toward the viewer with a hollow center
   * so the reference Lion's face, crown, and body remain crystal clear and unobstructed.
   */
  public createRoyalSonicWaveMaterial(layerIndex: number): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAge: { value: 0 },
        uIntensity: { value: 1.0 },
        uLayerIndex: { value: layerIndex },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uTime;
        uniform float uAge;
        uniform float uLayerIndex;
        varying vec2 vUv;

        void main() {
          vUv = uv;
          vec3 pos = position;

          float angle = atan(pos.y, pos.x);
          float harmonic = sin(angle * (6.0 + uLayerIndex * 2.0) + uTime * 9.5) * 0.045 * (1.0 - uAge * 0.45);
          pos.z += harmonic + cos(angle * 4.0 - uTime * 7.2) * 0.032;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uAge;
        uniform float uIntensity;
        uniform float uLayerIndex;
        varying vec2 vUv;

        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float angle = atan(p.y, p.x);

          // Hollow inner core so rings frame around the lion without covering the lion!
          float innerHole = smoothstep(0.56, 0.73, r);
          float outerCut = 1.0 - smoothstep(0.88, 1.0, r);
          float ringMask = innerHole * outerCut;

          float subRing = exp(-pow((r - 0.69) * 18.0, 2.0)) * 0.55;

          float swirl = 0.5 + 0.5 * sin(angle * 5.0 - uTime * 8.5 + uLayerIndex * 1.4);
          float swirl2 = 0.5 + 0.5 * cos(angle * 3.0 + uTime * 6.0 - r * 10.0);

          vec3 electricBlue = vec3(0.10, 0.84, 1.0);
          vec3 royalViolet = vec3(0.68, 0.34, 1.0);
          vec3 imperialGold = vec3(1.0, 0.82, 0.24);
          vec3 auroraPink = vec3(0.98, 0.46, 0.80);

          vec3 bandCol = mix(electricBlue, royalViolet, swirl);
          bandCol = mix(bandCol, imperialGold, smoothstep(0.52, 0.95, swirl2) * 0.88);
          bandCol = mix(bandCol, auroraPink, smoothstep(0.7, 1.0, swirl * swirl2) * 0.52);

          float coreRidge = exp(-pow((r - 0.81) * 24.0, 2.0));
          bandCol += vec3(1.0, 0.96, 0.82) * coreRidge * 0.88;

          float lifeFade = smoothstep(0.0, 0.12, uAge) * (1.0 - smoothstep(0.52, 1.0, uAge));
          float alpha = clamp((ringMask * 0.82 + subRing * 0.45 + coreRidge * 0.5) * lifeFade * uIntensity, 0.0, 0.95);

          gl_FragColor = vec4(bandCol, alpha);
        }
      `,
    });
  }

  /**
   * Volumetric thin luminous forest mist shader.
   */
  public createVolumetricMistMaterial(): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSurge: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSurge;
        varying vec2 vUv;

        void main() {
          float dx = (vUv.x - 0.5) * 2.0;
          float dy = (vUv.y - 0.5) * 2.0;
          float radial = exp(-(dx * dx * 1.4 + dy * dy * 2.5));
          float wisp = 0.65 + 0.35 * sin(vUv.x * 11.0 + uTime * 0.8) * cos(vUv.y * 7.0 - uTime * 0.5);

          vec3 mistGold = vec3(0.95, 0.84, 0.56);
          vec3 mistCyan = vec3(0.45, 0.86, 0.98);
          vec3 mistViolet = vec3(0.68, 0.52, 0.98);

          vec3 col = mix(mistCyan, mistGold, 0.45 + 0.3 * sin(vUv.x * 3.14));
          col = mix(col, mistViolet, vUv.x * 0.35);

          float alpha = radial * wisp * (0.14 + uSurge * 0.16);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }
}

export const sharedShaderEngine = new ShaderEngine();
