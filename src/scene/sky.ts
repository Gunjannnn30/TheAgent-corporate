import * as THREE from 'three';
import type { TimeOfDayPreset } from '../simulation/types';
import type { ProceduralMaterialLibrary } from './materials';

interface SkyTheme {
  zenith: THREE.Color;
  horizon: THREE.Color;
  ground: THREE.Color;
  sunColor: THREE.Color;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  fogColor: THREE.Color;
  fogDensity: number;
  exposure: number;
  windowGlow: number;
  interiorWarmth: number;
}

const SKY_THEMES: Record<TimeOfDayPreset, SkyTheme> = {
  dawn: {
    zenith: new THREE.Color(0x1f2f5c),
    horizon: new THREE.Color(0xf4a27e),
    ground: new THREE.Color(0x282230),
    sunColor: new THREE.Color(0xffbfa0),
    sunIntensity: 2.3,
    sunPos: [26, 9, -24],
    hemiSky: new THREE.Color(0x9fb8e8),
    hemiGround: new THREE.Color(0x3a2e2c),
    hemiIntensity: 0.75,
    fogColor: new THREE.Color(0x504252),
    fogDensity: 0.0085,
    exposure: 1.05,
    windowGlow: 0.7,
    interiorWarmth: 1.15,
  },
  day: {
    zenith: new THREE.Color(0x2563a8),
    horizon: new THREE.Color(0xc5def4),
    ground: new THREE.Color(0x4c5a6a),
    sunColor: new THREE.Color(0xfff4df),
    sunIntensity: 3.1,
    sunPos: [18, 28, -22],
    hemiSky: new THREE.Color(0xdbeafe),
    hemiGround: new THREE.Color(0x4b4238),
    hemiIntensity: 1.05,
    fogColor: new THREE.Color(0x7c97b4),
    fogDensity: 0.006,
    exposure: 1.02,
    windowGlow: 0.12,
    interiorWarmth: 0.55,
  },
  golden: {
    zenith: new THREE.Color(0x243b6b),
    horizon: new THREE.Color(0xf6aa66),
    ground: new THREE.Color(0x2d2420),
    sunColor: new THREE.Color(0xffbb72),
    sunIntensity: 3.2,
    sunPos: [-28, 10.5, -20],
    hemiSky: new THREE.Color(0xffd6a5),
    hemiGround: new THREE.Color(0x3e2d24),
    hemiIntensity: 0.85,
    fogColor: new THREE.Color(0x6b4f48),
    fogDensity: 0.0075,
    exposure: 1.06,
    windowGlow: 0.55,
    interiorWarmth: 1.1,
  },
  dusk: {
    zenith: new THREE.Color(0x0b1530),
    horizon: new THREE.Color(0x4c3c6e),
    ground: new THREE.Color(0x0e131e),
    sunColor: new THREE.Color(0xa6b9ff),
    sunIntensity: 1.15,
    sunPos: [-24, 6, -26],
    hemiSky: new THREE.Color(0x4f68a3),
    hemiGround: new THREE.Color(0x1f1916),
    hemiIntensity: 0.58,
    fogColor: new THREE.Color(0x1a2038),
    fogDensity: 0.009,
    exposure: 1.08,
    windowGlow: 1.15,
    interiorWarmth: 1.55,
  },
  night: {
    zenith: new THREE.Color(0x040711),
    horizon: new THREE.Color(0x142038),
    ground: new THREE.Color(0x05080f),
    sunColor: new THREE.Color(0x7ca7e8),
    sunIntensity: 0.72,
    sunPos: [-16, 22, -26],
    hemiSky: new THREE.Color(0x2d436e),
    hemiGround: new THREE.Color(0x161210),
    hemiIntensity: 0.48,
    fogColor: new THREE.Color(0x0c1324),
    fogDensity: 0.01,
    exposure: 1.12,
    windowGlow: 1.45,
    interiorWarmth: 1.9,
  },
};

export interface SkySystem {
  group: THREE.Group;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  applyPreset: (preset: TimeOfDayPreset, renderer: THREE.WebGLRenderer, scene: THREE.Scene, interiorLights: THREE.PointLight[]) => void;
  update: (elapsedSec: number) => void;
  dispose: () => void;
}

export function createSkyAndSkyline(materials: ProceduralMaterialLibrary): SkySystem {
  const group = new THREE.Group();

  // Custom GLSL atmospheric gradient sky dome
  const skyUniforms = {
    uZenith: { value: SKY_THEMES.golden.zenith.clone() },
    uHorizon: { value: SKY_THEMES.golden.horizon.clone() },
    uGround: { value: SKY_THEMES.golden.ground.clone() },
    uSunDir: { value: new THREE.Vector3(-28, 10.5, -20).normalize() },
    uSunColor: { value: SKY_THEMES.golden.sunColor.clone() },
    uTime: { value: 0 },
  };

  const skyGeo = new THREE.SphereGeometry(140, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uTime;
      varying vec3 vWorldPos;

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, -1.0, 1.0);
        // Clamp pow() bases strictly positive to prevent undefined NaN pixels on strict ANGLE/Metal GPUs
        vec3 col = h >= 0.0
          ? mix(uHorizon, uZenith, pow(max(h, 0.0001), 0.52))
          : mix(uHorizon, uGround, pow(max(-h, 0.0001), 0.55));

        // Soft solar / lunar halo
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0001);
        col += uSunColor * pow(sunAmt, 16.0) * 0.28;
        col += uSunColor * pow(sunAmt, 240.0) * 0.95;

        // Subtle atmospheric shimmering stars near zenith during dark skies
        float darkness = 1.0 - smoothstep(0.05, 0.35, length(uHorizon));
        if (darkness > 0.1 && dir.y > 0.06) {
          float star = fract(sin(dot(floor(dir.xz * 260.0), vec2(12.9898, 78.233))) * 43758.5453);
          if (star > 0.9965) {
            float twinkle = 0.6 + 0.4 * sin(uTime * 1.8 + star * 90.0);
            col += vec3(0.85, 0.92, 1.0) * twinkle * darkness * 0.85;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  group.add(skyDome);

  // Instanced City Skyline around North, East, and West horizon
  const towerCount = 68;
  const towerGeo = new THREE.BoxGeometry(1, 1, 1);
  const towers = new THREE.InstancedMesh(towerGeo, materials.skylineTower, towerCount);
  const dummy = new THREE.Object3D();

  // Deterministic ring of modern high-rises outside the office tower
  let idx = 0;
  for (let i = 0; i < towerCount; i++) {
    const angle = -Math.PI * 0.92 + (i / (towerCount - 1)) * Math.PI * 1.84;
    // Push buildings strictly outside north/east/west panoramic views
    const isBehindSouth = Math.sin(angle) > 0.45;
    const radius = 32 + ((i * 17) % 36) + (isBehindSouth ? 18 : 0);
    const height = 22 + ((i * 29) % 58);
    const width = 4.2 + ((i * 11) % 6);
    const depth = 4.2 + ((i * 13) % 6);

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * (zBias(angle)) - 14;
    dummy.position.set(x, height * 0.5 - 32, z);
    dummy.scale.set(width, height, depth);
    dummy.rotation.set(0, ((i * 7) % 4) * 0.12, 0);
    dummy.updateMatrix();
    towers.setMatrixAt(idx, dummy.matrix);
    idx++;
  }
  towers.instanceMatrix.needsUpdate = true;
  group.add(towers);

  // Subtle distant ground plane beneath the tower so horizon feels grounded
  const groundGeo = new THREE.CircleGeometry(130, 32);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0b1019,
    roughness: 0.95,
    metalness: 0.1,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -28;
  group.add(ground);

  // Primary shadow-casting sunlight / moonlight rig
  const sunLight = new THREE.DirectionalLight(0xffbb72, 3.0);
  sunLight.position.set(-28, 10.5, -20);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 80;
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 18;
  sunLight.shadow.camera.bottom = -18;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  group.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xffd6a5, 0x3e2d24, 0.85);
  group.add(hemiLight);

  const applyPreset = (
    preset: TimeOfDayPreset,
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    interiorLights: THREE.PointLight[]
  ) => {
    const theme = SKY_THEMES[preset];
    skyUniforms.uZenith.value.copy(theme.zenith);
    skyUniforms.uHorizon.value.copy(theme.horizon);
    skyUniforms.uGround.value.copy(theme.ground);
    skyUniforms.uSunColor.value.copy(theme.sunColor);
    skyUniforms.uSunDir.value.set(...theme.sunPos).normalize();

    sunLight.color.copy(theme.sunColor);
    sunLight.intensity = theme.sunIntensity;
    sunLight.position.set(...theme.sunPos);

    hemiLight.color.copy(theme.hemiSky);
    hemiLight.groundColor.copy(theme.hemiGround);
    hemiLight.intensity = theme.hemiIntensity;

    scene.fog = new THREE.FogExp2(theme.fogColor.getHex(), theme.fogDensity);
    renderer.toneMappingExposure = theme.exposure;

    materials.skylineTower.emissiveIntensity = theme.windowGlow;

    // Tint architectural wood slats slightly deeper at night for realistic mood lighting
    const baffleFactor = preset === 'night' ? 0.42 : preset === 'dusk' ? 0.62 : preset === 'dawn' ? 0.85 : 1.0;
    materials.acousticSlat.color.setRGB(
      (0x6f / 255) * baffleFactor,
      (0x4a / 255) * baffleFactor,
      (0x31 / 255) * baffleFactor
    );

    for (const light of interiorLights) {
      const base = (light.userData.baseIntensity as number) ?? 2.2;
      light.intensity = base * theme.interiorWarmth;
    }
  };

  return {
    group,
    sunLight,
    hemiLight,
    applyPreset,
    update: (elapsedSec: number) => {
      skyUniforms.uTime.value = elapsedSec;
    },
    dispose: () => {
      skyGeo.dispose();
      skyMat.dispose();
      towerGeo.dispose();
      groundGeo.dispose();
      groundMat.dispose();
    },
  };
}

function zBias(angle: number): number {
  return Math.sin(angle) < 0 ? 1.0 : 0.78;
}
