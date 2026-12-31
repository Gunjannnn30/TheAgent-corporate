import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import type {
  AgentId,
  CameraZoneId,
  GraphicsQuality,
  SimulationSnapshot,
  TimeOfDayPreset,
} from '../simulation/types';
import { AGENT_ORDER } from '../simulation/roster';
import { createProceduralMaterials, type ProceduralMaterialLibrary } from './materials';
import { createSkyAndSkyline, type SkySystem } from './sky';
import { buildArchitecture, type ArchitectureBuild } from './architecture';
import { createHoloCore, type HoloCoreSystem } from './holocore';
import { DynamicScreenManager } from './screens';
import { buildCorporateFurniture, type FurnitureBuild } from './furniture';
import { buildAgentWorkstations, type AgentFloorSystem } from './agents';
import { createIndoorPlants, type PlantsBuild } from './plants';
import { DataBeamSystem } from './dataBeams';

export interface ProjectedAgentLabel {
  id: AgentId;
  x: number;
  y: number;
  visible: boolean;
}

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: Record<Exclude<CameraZoneId, 'walk'>, CameraPreset> = {
  overview: {
    // Slightly raised and eased back from the original seat inside the glass wall, so the
    // desk wings and the holo-core read together without the plinth filling the frame.
    // Keep z inside the floor slab (20.4 m deep) or the camera ends up behind the facade.
    position: [0.3, 4.6, 8.5],
    target: [0, 1.3, -2.0],
  },
  engineering: {
    // Over-the-shoulder angle showcasing live ultrawide monitors + agents + atrium glow
    position: [-9.8, 2.55, 4.2],
    target: [-5.6, 1.05, 0.8],
  },
  atrium: {
    position: [4.2, 3.05, 5.2],
    target: [0, 1.65, 0.8],
  },
  boardroom: {
    // Angled from the near corner so the table reads as a table and the big screen still fits,
    // instead of a dead-on close-up of the tabletop.
    position: [2.7, 2.85, -4.75],
    target: [-1.1, 1.45, -8.8],
  },
  servers: {
    position: [-6.6, 2.55, 4.4],
    target: [-12.2, 1.45, 7.1],
  },
  lounge: {
    position: [6.4, 2.9, 3.8],
    target: [11.1, 0.9, 6.8],
  },
};

export interface SceneEngineCallbacks {
  onSelectAgent: (id: AgentId) => void;
  onProjectedLabels: (labels: ProjectedAgentLabel[]) => void;
  onFpsUpdate: (fps: number) => void;
  onContextLost: () => void;
}

export class CorporateSceneEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRenderTarget: THREE.WebGLRenderTarget;

  private materials: ProceduralMaterialLibrary;
  private sky: SkySystem;
  private architecture: ArchitectureBuild;
  private holoCore: HoloCoreSystem;
  private screens: DynamicScreenManager;
  private furniture: FurnitureBuild;
  private agentFloor: AgentFloorSystem;
  private plants: PlantsBuild;
  private dataBeams: DataBeamSystem;

  private callbacks: SceneEngineCallbacks;
  private latestSnapshot: SimulationSnapshot;
  private rafId: number | null = null;
  private disposed = false;
  private lastTime = performance.now();
  private elapsedSec = 0;
  private frameCount = 0;
  private fpsAccum = 0;
  private labelAccum = 0;

  // Smooth camera transition target
  private camLerpActive = false;
  private camGoalPos = new THREE.Vector3();
  private camGoalTarget = new THREE.Vector3();

  // First-person walkthrough mode state
  private walkMode = false;
  private keysPressed = new Set<string>();
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };

  private quality: GraphicsQuality = 'high';
  private timeOfDay: TimeOfDayPreset = 'golden';

  private resizeObserver: ResizeObserver;
  private onContextLostBound: (e: Event) => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerUpBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;

  constructor(
    container: HTMLElement,
    initialSnapshot: SimulationSnapshot,
    callbacks: SceneEngineCallbacks
  ) {
    this.container = container;
    this.latestSnapshot = initialSnapshot;
    this.callbacks = callbacks;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    // PCFSoftShadowMap was removed from three.js (r188); asking for it silently falls back.
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    // Physically plausible Image-Based Lighting (IBL) via RoomEnvironment + PMREM
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = this.pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();

    this.camera = new THREE.PerspectiveCamera(50, width / height, 0.15, 220);
    this.camera.position.set(...CAMERA_PRESETS.overview.position);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minPolarAngle = 0.14;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 16.5;
    this.controls.target.set(...CAMERA_PRESETS.overview.target);
    this.controls.update();

    // Stop camera glide when user grabs orbit controls
    this.controls.addEventListener('start', () => {
      this.camLerpActive = false;
    });

    // Build modular architectural PBR world
    this.materials = createProceduralMaterials();
    this.sky = createSkyAndSkyline(this.materials);
    this.architecture = buildArchitecture(this.materials);
    this.holoCore = createHoloCore(this.materials);
    this.screens = new DynamicScreenManager();
    this.furniture = buildCorporateFurniture(this.materials, this.screens);
    this.agentFloor = buildAgentWorkstations(this.materials, this.screens);
    this.plants = createIndoorPlants();

    this.dataBeams = new DataBeamSystem((id) =>
      id === 'core' ? this.holoCore.centerWorld : this.agentFloor.rigs[id].beamAnchor
    );

    this.scene.add(
      this.sky.group,
      this.architecture.group,
      this.holoCore.group,
      this.furniture.group,
      this.agentFloor.group,
      this.plants.group,
      this.dataBeams.group
    );

    // Apply initial lighting mood
    this.sky.applyPreset(this.timeOfDay, this.renderer, this.scene, this.architecture.interiorLights);
    this.screens.update(this.latestSnapshot, performance.now(), true);

    // Post-processing: Selective Bloom strictly on bright emissives (> 0.92 threshold)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.24, // strength — crisp, refined corporate glow
      0.38, // radius
      1.15  // threshold — strictly HDR emissives only (prevents sunlit monitor glare)
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // Event bindings
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLostBound, false);

    this.onKeyDownBound = (e: KeyboardEvent) => {
      if (this.isTypingTarget(e.target)) return;
      this.keysPressed.add(e.code);
    };
    this.onKeyUpBound = (e: KeyboardEvent) => {
      this.keysPressed.delete(e.code);
    };
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);

    this.onPointerDownBound = (e: PointerEvent) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    this.onPointerUpBound = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drags
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.agentFloor.hitMeshes, false);
      if (hits.length > 0) {
        const agentId = hits[0].object.userData.agentId as AgentId | undefined;
        if (agentId) {
          this.callbacks.onSelectAgent(agentId);
          this.focusAgent(agentId);
        }
      }
    };
    this.onPointerMoveBound = (e: PointerEvent) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.agentFloor.hitMeshes, false);
      this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDownBound);
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUpBound);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMoveBound);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.startLoop();
  }

  private isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable;
  }

  public setSnapshot(snapshot: SimulationSnapshot): void {
    if (this.disposed) return;
    this.latestSnapshot = snapshot;
    this.screens.update(snapshot);
  }

  public setTimeOfDay(preset: TimeOfDayPreset): void {
    this.timeOfDay = preset;
    this.sky.applyPreset(preset, this.renderer, this.scene, this.architecture.interiorLights);
  }

  public setQuality(quality: GraphicsQuality): void {
    this.quality = quality;
    const dpr =
      quality === 'ultra'
        ? Math.min(window.devicePixelRatio, 2)
        : quality === 'high'
          ? Math.min(window.devicePixelRatio, 1.5)
          : 1;
    this.renderer.setPixelRatio(dpr);
    this.bloomPass.enabled = quality !== 'balanced';
    this.renderer.shadowMap.enabled = quality !== 'balanced';
    this.handleResize();
  }

  public focusZone(zone: CameraZoneId): void {
    if (zone === 'walk') {
      this.walkMode = true;
      this.camGoalPos.set(0, 1.72, 6.2);
      this.camGoalTarget.set(0, 1.65, 0.8);
      this.camLerpActive = true;
      return;
    }
    this.walkMode = false;
    const p = CAMERA_PRESETS[zone];
    this.camGoalPos.set(...p.position);
    this.camGoalTarget.set(...p.target);
    this.camLerpActive = true;
  }

  public focusAgent(id: AgentId): void {
    const agent = this.latestSnapshot.agents[id];
    const [dx, , dz] = agent.deskPos;
    const sign = dx < 0 ? 1 : -1;
    this.walkMode = false;
    this.camGoalPos.set(dx + sign * 3.8, 2.75, dz + 2.6);
    this.camGoalTarget.set(dx, 1.15, dz);
    this.camLerpActive = true;
  }

  private handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // A tall phone screen would otherwise crop the room to a slice of floor: widen the lens
    // as the viewport gets narrower so the desks stay in frame.
    this.camera.fov = aspect < 0.85 ? 74 : aspect < 1.3 ? 62 : 50;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.resolution.set(w, h);
  }

  private updateWalkMovement(dt: number): void {
    if (!this.walkMode && this.keysPressed.size === 0) return;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() === 0) return;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize();

    const speed = (this.keysPressed.has('ShiftLeft') ? 7.5 : 4.2) * dt;
    const move = new THREE.Vector3();
    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) move.add(forward);
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) move.sub(forward);
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) move.add(right);
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) move.sub(right);

    if (move.lengthSq() > 0) {
      this.camLerpActive = false;
      move.normalize().multiplyScalar(speed);
      this.camera.position.add(move);
      this.controls.target.add(move);
      // Keep camera gently within architectural floor bounds
      this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -12.8, 12.8);
      this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -8.8, 9.0);
    }
  }

  private projectLabels(): void {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const proj = new THREE.Vector3();
    const labels: ProjectedAgentLabel[] = AGENT_ORDER.map((id) => {
      proj.copy(this.agentFloor.rigs[id].labelAnchor).project(this.camera);
      const visible = proj.z > -1 && proj.z < 1 && Math.abs(proj.x) <= 1.05 && Math.abs(proj.y) <= 1.05;
      return {
        id,
        x: (proj.x * 0.5 + 0.5) * w,
        y: (-proj.y * 0.5 + 0.5) * h,
        visible,
      };
    });
    this.callbacks.onProjectedLabels(labels);
  }

  private startLoop(): void {
    const loop = (now: number) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(loop);

      if (document.hidden) {
        this.lastTime = now;
        return;
      }

      const dt = Math.max(0, Math.min(0.05, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.elapsedSec += dt;

      // Smooth damped camera fly-to
      if (this.camLerpActive) {
        const alpha = 1 - Math.exp(-5.2 * dt);
        this.camera.position.lerp(this.camGoalPos, alpha);
        this.controls.target.lerp(this.camGoalTarget, alpha);
        if (
          this.camera.position.distanceTo(this.camGoalPos) < 0.04 &&
          this.controls.target.distanceTo(this.camGoalTarget) < 0.04
        ) {
          this.camLerpActive = false;
        }
      }

      this.updateWalkMovement(dt);
      this.controls.update();

      // Update animated world systems
      const activeCount = AGENT_ORDER.filter((id) =>
        ['working', 'thinking', 'collaborating'].includes(this.latestSnapshot.agents[id].status)
      ).length;
      const approvalPending = this.latestSnapshot.needsAttentionCount > 0;

      this.sky.update(this.elapsedSec);
      this.holoCore.update(this.elapsedSec, activeCount, approvalPending);
      this.agentFloor.update(this.latestSnapshot, this.elapsedSec);
      this.dataBeams.sync(this.latestSnapshot.recentBeams, Date.now());

      // Blink server vault fiber-optic LEDs safely
      const leds = this.architecture.serverLedMeshes;
      if (leds.length > 0) {
        const idx = Math.abs(Math.floor(this.elapsedSec * 9)) % leds.length;
        const led = leds[idx];
        if (led) {
          const m = led.material as THREE.MeshBasicMaterial;
          m.color.setHex(Math.random() > 0.35 ? 0x38bdf8 : 0x10b981);
        }
      }

      // Render through EffectComposer (or direct renderer on balanced mode)
      if (this.quality === 'balanced') {
        this.renderer.render(this.scene, this.camera);
      } else {
        this.composer.render();
      }

      // Throttle HTML label projection (~30 Hz) to save React churn
      this.labelAccum += dt;
      if (this.labelAccum >= 0.033) {
        this.labelAccum = 0;
        this.projectLabels();
      }

      // FPS reporting
      this.frameCount += 1;
      this.fpsAccum += dt;
      if (this.fpsAccum >= 1.0) {
        this.callbacks.onFpsUpdate(Math.round(this.frameCount / this.fpsAccum));
        this.frameCount = 0;
        this.fpsAccum = 0;
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    this.renderer.domElement.removeEventListener('pointerup', this.onPointerUpBound);
    this.renderer.domElement.removeEventListener('pointermove', this.onPointerMoveBound);

    this.controls.dispose();
    this.sky.dispose();
    this.architecture.dispose();
    this.holoCore.dispose();
    this.screens.dispose();
    this.furniture.dispose();
    this.agentFloor.dispose();
    this.plants.dispose();
    this.dataBeams.dispose();
    this.materials.dispose();
    this.envRenderTarget.dispose();
    this.pmremGenerator.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
