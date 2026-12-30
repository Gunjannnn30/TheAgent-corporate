import * as THREE from 'three';
import type { ProceduralMaterialLibrary } from './materials';

export interface HoloCoreSystem {
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  update: (elapsedSec: number, activeAgents: number, hasApprovalPending: boolean) => void;
  dispose: () => void;
}

export function createHoloCore(materials: ProceduralMaterialLibrary): HoloCoreSystem {
  const group = new THREE.Group();
  const basePos = new THREE.Vector3(0, 0, 0.8);
  group.position.copy(basePos);

  const disposables: Array<{ dispose: () => void }> = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Stepped honed basalt plinth with brass bevel rim
  const lowerStep = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.65, 2.8, 0.14, 48)),
    materials.basaltPlinth
  );
  lowerStep.position.y = 0.07;
  lowerStep.receiveShadow = true;
  group.add(lowerStep);

  const brassRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.66, 0.025, 10, 64)),
    materials.champagneBrass
  );
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = 0.14;
  group.add(brassRim);

  const corePedestal = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.15, 1.38, 0.62, 48)),
    materials.basaltPlinth
  );
  corePedestal.position.y = 0.45;
  corePedestal.castShadow = true;
  corePedestal.receiveShadow = true;
  group.add(corePedestal);

  // Luminous emissive ring inlaid on pedestal top (blooms delicately)
  const ringMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.35, 1.6, 2.5),
      transparent: true,
      opacity: 0.92,
    })
  );
  const topLedRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.12, 0.028, 12, 64)),
    ringMat
  );
  topLedRing.rotation.x = Math.PI / 2;
  topLedRing.position.y = 0.77;
  group.add(topLedRing);

  const floorLedRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.2, 0.018, 8, 64)),
    ringMat
  );
  floorLedRing.rotation.x = Math.PI / 2;
  floorLedRing.position.y = 0.15;
  group.add(floorLedRing);

  // Floating holographic multi-agent core assembly
  const floatGroup = new THREE.Group();
  floatGroup.position.y = 2.05;
  group.add(floatGroup);

  const innerGeo = trackGeo(new THREE.IcosahedronGeometry(0.42, 0));
  const innerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.65,
      roughness: 0.12,
      metalness: 0.8,
      transparent: true,
      opacity: 0.92,
    })
  );
  const innerCore = new THREE.Mesh(innerGeo, innerMat);
  floatGroup.add(innerCore);

  const outerWireGeo = trackGeo(new THREE.IcosahedronGeometry(0.76, 1));
  const outerWireMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    })
  );
  const outerWire = new THREE.Mesh(outerWireGeo, outerWireMat);
  floatGroup.add(outerWire);

  // Two precision orbital gyro rings
  const gyroMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.65, 1.5, 2.3),
      transparent: true,
      opacity: 0.62,
    })
  );
  const gyroA = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.95, 0.012, 8, 64)), gyroMat);
  gyroA.rotation.x = Math.PI / 3;
  const gyroB = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.12, 0.01, 8, 64)), gyroMat);
  gyroB.rotation.y = Math.PI / 4;
  gyroB.rotation.x = -Math.PI / 5;
  floatGroup.add(gyroA, gyroB);

  // Orbiting subtle telemetry particle halo
  const particleCount = 64;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const a = (i / particleCount) * Math.PI * 2;
    const rad = 1.2 + (i % 5) * 0.18;
    pPos[i * 3] = Math.cos(a) * rad;
    pPos[i * 3 + 1] = ((i % 7) - 3) * 0.14;
    pPos[i * 3 + 2] = Math.sin(a) * rad;
  }
  const pGeo = trackGeo(new THREE.BufferGeometry());
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.055,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const particles = new THREE.Points(pGeo, pMat);
  floatGroup.add(particles);

  const coreLight = new THREE.PointLight(0x38bdf8, 3.2, 11, 1.5);
  coreLight.position.set(0, 2.05, 0);
  group.add(coreLight);

  const targetColor = new THREE.Color();
  const baseSky = new THREE.Color(0x38bdf8);
  const activeCyan = new THREE.Color(0x22d3ee);
  const alertAmber = new THREE.Color(0xf59e0b);

  return {
    group,
    centerWorld: new THREE.Vector3(basePos.x, 2.05, basePos.z),
    update: (elapsedSec: number, activeAgents: number, hasApprovalPending: boolean) => {
      const speed = 0.45 + activeAgents * 0.25;
      floatGroup.position.y = 2.05 + Math.sin(elapsedSec * 1.4) * 0.08;
      innerCore.rotation.y = elapsedSec * speed;
      innerCore.rotation.x = elapsedSec * speed * 0.45;
      outerWire.rotation.y = -elapsedSec * speed * 0.35;
      outerWire.rotation.z = elapsedSec * 0.18;
      gyroA.rotation.z = elapsedSec * 0.55;
      gyroB.rotation.x = -Math.PI / 5 + Math.sin(elapsedSec * 0.6) * 0.28;
      gyroB.rotation.y = elapsedSec * 0.38;
      particles.rotation.y = elapsedSec * 0.24;

      const scalePulse = 1 + Math.sin(elapsedSec * (hasApprovalPending ? 5.2 : 2.1)) * (hasApprovalPending ? 0.08 : 0.03);
      innerCore.scale.setScalar(scalePulse);

      targetColor.copy(hasApprovalPending ? alertAmber : activeAgents > 0 ? activeCyan : baseSky);
      innerMat.color.lerp(targetColor, 0.08);
      innerMat.emissive.lerp(targetColor, 0.08);
      outerWireMat.color.lerp(targetColor, 0.08);
      coreLight.color.lerp(targetColor, 0.08);
      coreLight.intensity = 2.6 + activeAgents * 0.55 + (hasApprovalPending ? Math.sin(elapsedSec * 6) * 0.9 + 1.0 : 0);

      ringMat.color.setRGB(
        targetColor.r * 1.9,
        targetColor.g * 1.9,
        targetColor.b * 1.9
      );
      gyroMat.color.setRGB(
        targetColor.r * 1.75,
        targetColor.g * 1.75,
        targetColor.b * 1.75
      );
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
