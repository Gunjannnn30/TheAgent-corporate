import * as THREE from 'three';
import type { AgentId, AgentState, SimulationSnapshot } from '../simulation/types';
import { AGENT_BLUEPRINTS } from '../simulation/roster';
import type { ProceduralMaterialLibrary } from './materials';
import type { DynamicScreenManager } from './screens';

export interface AgentRig {
  id: AgentId;
  root: THREE.Group;
  charGroup: THREE.Group;
  head: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  haloRing: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  beaconPillar: THREE.Mesh;
  beaconPillarMat: THREE.MeshBasicMaterial;
  beamAnchor: THREE.Vector3;
  labelAnchor: THREE.Vector3;
  hitBox: THREE.Mesh;
}

export interface AgentFloorSystem {
  group: THREE.Group;
  rigs: Record<AgentId, AgentRig>;
  hitMeshes: THREE.Mesh[];
  update: (snapshot: SimulationSnapshot, elapsedSec: number) => void;
  dispose: () => void;
}

const STATUS_COLOR_MAP: Record<AgentState['status'], THREE.Color> = {
  idle: new THREE.Color(0x64748b),
  thinking: new THREE.Color(0xa855f7),
  working: new THREE.Color(0x38bdf8),
  waiting_approval: new THREE.Color(0xf59e0b),
  collaborating: new THREE.Color(0x22d3ee),
  done: new THREE.Color(0x10b981),
  error: new THREE.Color(0xef4444),
};

export function buildAgentWorkstations(
  materials: ProceduralMaterialLibrary,
  screens: DynamicScreenManager
): AgentFloorSystem {
  const group = new THREE.Group();
  const rigs = {} as Record<AgentId, AgentRig>;
  const hitMeshes: THREE.Mesh[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Soft vertical alpha gradient texture for refined translucent approval beacon
  const beaconCanvas = document.createElement('canvas');
  beaconCanvas.width = 16;
  beaconCanvas.height = 128;
  const bCtx = beaconCanvas.getContext('2d')!;
  const bGrad = bCtx.createLinearGradient(0, 0, 0, 128);
  bGrad.addColorStop(0, 'rgba(255,255,255,0.85)');
  bGrad.addColorStop(0.55, 'rgba(255,255,255,0.22)');
  bGrad.addColorStop(1, 'rgba(255,255,255,0.0)');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 16, 128);
  const beaconAlphaTex = new THREE.CanvasTexture(beaconCanvas);
  disposables.push(beaconAlphaTex);

  // Soft radial grounding contact shadow texture under desks & chairs
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(0,0,0,0.48)');
  sGrad.addColorStop(0.58, 'rgba(0,0,0,0.20)');
  sGrad.addColorStop(1, 'rgba(0,0,0,0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = new THREE.CanvasTexture(shadowCanvas);
  disposables.push(contactShadowTex);
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  const contactShadowGeo = trackGeo(new THREE.PlaneGeometry(3.15, 2.35));

  // Shared workstation geometries
  const deskTopGeo = trackGeo(new THREE.BoxGeometry(2.35, 0.075, 1.02));
  const deskLegGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.74, 0.86));
  const deskCrossGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.08, 0.06));
  const monitorStandGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.34, 0.032));
  const monitorBaseGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.018, 0.2));
  const mainScreenHousingGeo = trackGeo(new THREE.BoxGeometry(1.24, 0.56, 0.032));
  const mainScreenFaceGeo = trackGeo(new THREE.PlaneGeometry(1.18, 0.5));
  const sideScreenHousingGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.58, 0.03));
  const keyboardGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.02, 0.2));
  const laptopBaseGeo = trackGeo(new THREE.BoxGeometry(0.4, 0.018, 0.28));
  const laptopLidGeo = trackGeo(new THREE.BoxGeometry(0.4, 0.26, 0.014));
  const mugGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.04, 0.095, 12));
  const lampBaseGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.1, 0.02, 16));
  const lampStemGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 8));
  const lampShadeGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.12, 14, 1, true));
  const haloGeo = trackGeo(new THREE.TorusGeometry(0.4, 0.014, 10, 48));
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.39, 0.54, 1.95, 28, 1, true));
  const hitGeo = trackGeo(new THREE.BoxGeometry(2.4, 2.5, 1.8));
  const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

  // Shared chair geometries
  const chSeatGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.08, 0.54));
  const chBackGeo = trackGeo(new THREE.BoxGeometry(0.52, 0.62, 0.07));
  const chStemGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 8));
  const chBaseGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12));

  // Shared articulated agent geometries
  const torsoGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.58, 0.26));
  const headGeo = trackGeo(new THREE.SphereGeometry(0.165, 18, 16));
  const hairGeo = trackGeo(new THREE.SphereGeometry(0.174, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58));
  const visorGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.055, 0.06));
  const armGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.048, 0.42, 10));
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.07, 0.058, 0.44, 10));

  for (const bp of AGENT_BLUEPRINTS) {
    const root = new THREE.Group();
    root.position.set(bp.deskPos[0], bp.deskPos[1], bp.deskPos[2]);
    root.rotation.y = bp.deskRotY;

    // Grounded soft contact shadow under desk & chair
    const cShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    cShadow.rotation.x = -Math.PI / 2;
    cShadow.position.set(0, 0.022, 0.08);
    root.add(cShadow);

    // --- Executive Desk ---
    const deskTop = new THREE.Mesh(deskTopGeo, materials.walnutFurniture);
    deskTop.position.set(0, 0.76, 0.34);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    root.add(deskTop);

    const legL = new THREE.Mesh(deskLegGeo, materials.charcoalSteel);
    legL.position.set(-1.05, 0.37, 0.34);
    legL.castShadow = true;
    const legR = legL.clone();
    legR.position.x = 1.05;
    const cross = new THREE.Mesh(deskCrossGeo, materials.charcoalSteel);
    cross.position.set(0, 0.26, 0.62);
    root.add(legL, legR, cross);

    // Subtle accent LED strip along front edge of desk (faces Holo-Core!)
    const accentColor = new THREE.Color(bp.accentHex);
    const deskStripMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(accentColor.r * 1.35, accentColor.g * 1.35, accentColor.b * 1.35),
      })
    );
    const deskStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.15, 0.02, 0.025)),
      deskStripMat
    );
    deskStrip.position.set(0, 0.73, 0.84);
    root.add(deskStrip);

    // Ultrawide Primary Monitor (faces agent at -Z)
    const stand = new THREE.Mesh(monitorStandGeo, materials.brushedAluminum);
    stand.position.set(0, 0.95, 0.62);
    const base = new THREE.Mesh(monitorBaseGeo, materials.brushedAluminum);
    base.position.set(0, 0.81, 0.62);
    const mHousing = new THREE.Mesh(mainScreenHousingGeo, materials.charcoalSteel);
    mHousing.position.set(0, 1.18, 0.56);
    mHousing.castShadow = true;

    // Sleek Pro-Display rear accent light bar facing the atrium
    const rearBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.68, 0.018, 0.01)),
      deskStripMat
    );
    rearBar.position.set(0, 1.42, 0.578);
    root.add(rearBar);

    const screenMat = trackMat(new THREE.MeshBasicMaterial({ map: screens.deskTextures[bp.id] }));
    const mFace = new THREE.Mesh(mainScreenFaceGeo, screenMat);
    mFace.position.set(0, 1.18, 0.537);
    mFace.rotation.y = Math.PI;
    root.add(stand, base, mHousing, mFace);

    // Secondary Vertical Code Monitor (angled inward)
    const sHousing = new THREE.Mesh(sideScreenHousingGeo, materials.charcoalSteel);
    sHousing.position.set(0.84, 1.19, 0.52);
    sHousing.rotation.y = -0.32;
    const sFace = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.41, 0.52)),
      screenMat
    );
    sFace.position.set(0.832, 1.19, 0.5);
    sFace.rotation.y = Math.PI - 0.32;
    root.add(sHousing, sFace);

    // Keyboard & Sleek Aluminum Laptop
    const kb = new THREE.Mesh(keyboardGeo, materials.charcoalSteel);
    kb.position.set(0, 0.808, 0.16);
    const lBase = new THREE.Mesh(laptopBaseGeo, materials.brushedAluminum);
    lBase.position.set(-0.78, 0.808, 0.24);
    lBase.rotation.y = 0.38;
    const lLid = new THREE.Mesh(laptopLidGeo, materials.brushedAluminum);
    lLid.position.set(-0.82, 0.92, 0.36);
    lLid.rotation.set(-0.35, 0.38, 0);
    root.add(kb, lBase, lLid);

    // Architectural Brass Desk Lamp + Ceramic Mug
    const lampBase = new THREE.Mesh(lampBaseGeo, materials.champagneBrass);
    lampBase.position.set(0.95, 0.81, 0.12);
    const lampStem = new THREE.Mesh(lampStemGeo, materials.champagneBrass);
    lampStem.position.set(0.95, 1.03, 0.12);
    const lampShade = new THREE.Mesh(lampShadeGeo, materials.champagneBrass);
    lampShade.position.set(0.95, 1.24, 0.12);
    const mug = new THREE.Mesh(
      mugGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 }))
    );
    mug.position.set(-0.48, 0.845, 0.12);
    root.add(lampBase, lampStem, lampShade, mug);

    // --- Ergonomic Executive Chair (at z = -0.35) ---
    const chair = new THREE.Group();
    chair.position.set(0, 0, -0.36);
    const cSeat = new THREE.Mesh(chSeatGeo, materials.darkLeather);
    cSeat.position.y = 0.48;
    cSeat.castShadow = true;
    const cBack = new THREE.Mesh(chBackGeo, materials.darkLeather);
    cBack.position.set(0, 0.82, -0.25);
    cBack.rotation.x = -0.12;
    cBack.castShadow = true;
    const cStem = new THREE.Mesh(chStemGeo, materials.brushedAluminum);
    cStem.position.y = 0.24;
    const cBase = new THREE.Mesh(chBaseGeo, materials.charcoalSteel);
    cBase.position.y = 0.02;
    chair.add(cSeat, cBack, cStem, cBase);
    root.add(chair);

    // --- Articulated Corporate AI Agent Character ---
    const charGroup = new THREE.Group();
    charGroup.position.set(0, 0.52, -0.34);

    const blazerMat = trackMat(
      new THREE.MeshStandardMaterial({ color: bp.blazerHex, roughness: 0.62, metalness: 0.08 })
    );
    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: bp.skinHex, roughness: 0.58, metalness: 0.02 })
    );
    const hairMat = trackMat(
      new THREE.MeshStandardMaterial({ color: bp.hairHex, roughness: 0.72, metalness: 0.05 })
    );
    const visorMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(accentColor.r * 1.4, accentColor.g * 1.4, accentColor.b * 1.4),
      })
    );

    const torso = new THREE.Mesh(torsoGeo, blazerMat);
    torso.position.y = 0.34;
    torso.castShadow = true;
    charGroup.add(torso);

    // Subtle pocket-square / collar glow in agent accent color
    const collar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.04)),
      visorMat
    );
    collar.position.set(0, 0.54, 0.13);
    charGroup.add(collar);

    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 0.81;
    head.castShadow = true;
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.set(0, 0.02, -0.01);
    head.add(hair);
    const visor = new THREE.Mesh(visorGeo, visorMat);
    visor.position.set(0, 0.02, 0.155);
    head.add(visor);
    charGroup.add(head);

    // Articulated arms reaching forward onto the keyboard
    const leftArm = new THREE.Mesh(armGeo, blazerMat);
    leftArm.position.set(-0.29, 0.41, 0.16);
    leftArm.rotation.x = Math.PI * 0.4;
    leftArm.rotation.z = -0.18;
    leftArm.castShadow = true;

    const rightArm = new THREE.Mesh(armGeo, blazerMat);
    rightArm.position.set(0.29, 0.41, 0.16);
    rightArm.rotation.x = Math.PI * 0.4;
    rightArm.rotation.z = 0.18;
    rightArm.castShadow = true;
    charGroup.add(leftArm, rightArm);

    // Seated legs
    const agentLegL = new THREE.Mesh(legGeo, materials.charcoalSteel);
    agentLegL.position.set(-0.12, -0.06, 0.22);
    agentLegL.rotation.x = Math.PI * 0.46;
    const agentLegR = agentLegL.clone();
    agentLegR.position.x = 0.12;
    charGroup.add(agentLegL, agentLegR);

    root.add(charGroup);

    // --- Overhead Diegetic Status Halo & Soft Gradient Approval Light Cone ---
    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: accentColor.clone(),
        transparent: true,
        opacity: 0.78,
      })
    );
    const haloRing = new THREE.Mesh(haloGeo, haloMat);
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.set(0, 2.08, -0.32);
    root.add(haloRing);

    const beaconPillarMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        alphaMap: beaconAlphaTex,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const beaconPillar = new THREE.Mesh(pillarGeo, beaconPillarMat);
    beaconPillar.position.set(0, 1.1, -0.32);
    root.add(beaconPillar);

    // Invisible raycast hit box for effortless click-to-inspect
    const hitBox = new THREE.Mesh(hitGeo, hitMat);
    hitBox.position.set(0, 1.25, 0.05);
    hitBox.userData = { agentId: bp.id };
    root.add(hitBox);
    hitMeshes.push(hitBox);

    group.add(root);

    // World anchors for beams & projected HTML nameplates
    const beamAnchor = new THREE.Vector3(0, 1.5, 0.56)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), bp.deskRotY)
      .add(new THREE.Vector3(...bp.deskPos));
    const labelAnchor = new THREE.Vector3(0, 2.34, -0.32)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), bp.deskRotY)
      .add(new THREE.Vector3(...bp.deskPos));

    rigs[bp.id] = {
      id: bp.id,
      root,
      charGroup,
      head,
      leftArm,
      rightArm,
      haloRing,
      haloMat,
      beaconPillar,
      beaconPillarMat,
      beamAnchor,
      labelAnchor,
      hitBox,
    };
  }

  const update = (snapshot: SimulationSnapshot, elapsedSec: number) => {
    for (const bp of AGENT_BLUEPRINTS) {
      const rig = rigs[bp.id];
      const st = snapshot.agents[bp.id];
      const phase = bp.deskPos[2] * 0.7;

      const baseCol = STATUS_COLOR_MAP[st.status];
      const glowMult = st.status === 'waiting_approval' ? 2.2 : st.status === 'working' ? 1.8 : 1.05;
      rig.haloMat.color.setRGB(baseCol.r * glowMult, baseCol.g * glowMult, baseCol.b * glowMult);

      if (st.status === 'working') {
        rig.charGroup.position.y = 0.52 + Math.sin(elapsedSec * 3.8 + phase) * 0.015;
        rig.head.rotation.x = 0.14 + Math.sin(elapsedSec * 5.2 + phase) * 0.05;
        rig.head.rotation.y = Math.sin(elapsedSec * 2.1 + phase) * 0.16;
        rig.leftArm.rotation.x = Math.PI * 0.38 + Math.sin(elapsedSec * 16 + phase) * 0.08;
        rig.rightArm.rotation.x = Math.PI * 0.38 + Math.cos(elapsedSec * 15 + phase) * 0.08;
        rig.haloRing.position.y = 2.08 + Math.sin(elapsedSec * 3.0) * 0.035;
        rig.haloMat.opacity = 0.9;
        rig.beaconPillarMat.opacity = 0.09;
        rig.beaconPillarMat.color.setHex(0x38bdf8);
      } else if (st.status === 'waiting_approval') {
        const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 5.2);
        rig.charGroup.position.y = 0.52 + pulse * 0.05;
        rig.head.rotation.y = Math.sin(elapsedSec * 2.6) * 0.22;
        rig.head.rotation.x = -0.15;
        rig.leftArm.rotation.x = Math.PI * 0.24;
        rig.rightArm.rotation.x = Math.PI * 0.24;
        rig.haloRing.position.y = 2.08 + pulse * 0.04;
        rig.haloRing.scale.setScalar(1 + pulse * 0.12);
        rig.haloMat.opacity = 0.96;
        rig.beaconPillarMat.color.setHex(0xf59e0b);
        rig.beaconPillarMat.opacity = 0.2 + pulse * 0.16;
      } else if (st.status === 'collaborating') {
        rig.charGroup.position.y = 0.52 + Math.sin(elapsedSec * 2.5 + phase) * 0.025;
        rig.head.rotation.y = Math.sin(elapsedSec * 1.4 + phase) * 0.32;
        rig.head.rotation.x = -0.05;
        rig.haloRing.scale.setScalar(1 + Math.sin(elapsedSec * 2.6) * 0.05);
        rig.haloMat.opacity = 0.82;
        rig.beaconPillarMat.color.setHex(0x22d3ee);
        rig.beaconPillarMat.opacity = 0.05;
      } else if (st.status === 'done') {
        rig.charGroup.position.y = 0.52 + Math.max(0, Math.sin(elapsedSec * 2.4 + phase)) * 0.03;
        rig.head.rotation.x = 0;
        rig.head.rotation.y = Math.sin(elapsedSec * 1.1 + phase) * 0.12;
        rig.haloRing.scale.setScalar(1);
        rig.haloMat.opacity = 0.72;
        rig.beaconPillarMat.opacity = 0;
      } else {
        // Calm breathing idle
        rig.charGroup.position.y = 0.52 + Math.sin(elapsedSec * 1.3 + phase) * 0.009;
        rig.head.rotation.x = 0.05 + Math.sin(elapsedSec * 0.8 + phase) * 0.03;
        rig.head.rotation.y = Math.sin(elapsedSec * 0.5 + phase) * 0.1;
        rig.leftArm.rotation.x = Math.PI * 0.4;
        rig.rightArm.rotation.x = Math.PI * 0.4;
        rig.haloRing.scale.setScalar(1);
        rig.haloMat.opacity = 0.38;
        rig.beaconPillarMat.opacity = 0;
      }
    }
  };

  return {
    group,
    rigs,
    hitMeshes,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
