import * as THREE from 'three';
import type { ProceduralMaterialLibrary } from './materials';

export interface ArchitectureBuild {
  group: THREE.Group;
  interiorLights: THREE.PointLight[];
  serverLedMeshes: THREE.Mesh[];
  dispose: () => void;
}

export function buildArchitecture(materials: ProceduralMaterialLibrary): ArchitectureBuild {
  const group = new THREE.Group();
  const interiorLights: THREE.PointLight[] = [];
  const serverLedMeshes: THREE.Mesh[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // --- Main Travertine Marble Floor Slab (28m x 20m) ---
  const floorSlab = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(28.4, 0.36, 20.4)),
    materials.travertineFloor
  );
  floorSlab.position.y = -0.18;
  floorSlab.receiveShadow = true;
  group.add(floorSlab);

  // Outer sleek brass floor edge trim
  const trimMat = materials.champagneBrass;
  const trimN = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28.5, 0.04, 0.14)), trimMat);
  trimN.position.set(0, 0.01, -10.12);
  group.add(trimN);

  // Herringbone Walnut Inlays under West & East Engineering Wings + Lounge
  const wingGeo = trackGeo(new THREE.BoxGeometry(7.2, 0.018, 11.4));
  const westWing = new THREE.Mesh(wingGeo, materials.walnutFloor);
  westWing.position.set(-6.8, 0.009, 1.5);
  westWing.receiveShadow = true;
  group.add(westWing);

  const eastWing = new THREE.Mesh(wingGeo, materials.walnutFloor);
  eastWing.position.set(6.8, 0.009, 1.5);
  eastWing.receiveShadow = true;
  group.add(eastWing);

  // Brass inlay borders around the walnut wings
  const addFloorBorder = (cx: number, cz: number, w: number, d: number) => {
    const t = 0.045;
    const h = 0.022;
    const n = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + t, h, t)), trimMat);
    n.position.set(cx, h * 0.5, cz - d * 0.5);
    const s = n.clone();
    s.position.z = cz + d * 0.5;
    const e = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t, h, d + t)), trimMat);
    e.position.set(cx + w * 0.5, h * 0.5, cz);
    const wst = e.clone();
    wst.position.x = cx - w * 0.5;
    group.add(n, s, e, wst);
  };
  addFloorBorder(-6.8, 1.5, 7.2, 11.4);
  addFloorBorder(6.8, 1.5, 7.2, 11.4);

  // Boardroom elevated low-profile walnut carpet plinth
  const boardFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(9.6, 0.05, 5.4)),
    materials.walnutFloor
  );
  boardFloor.position.set(0, 0.025, -7.1);
  boardFloor.receiveShadow = true;
  group.add(boardFloor);

  // --- Ceiling Slab Perimeter Frame (open skylight coffer center for dramatic lighting) ---
  const ceilingY = 5.4;
  const ceilMat = materials.plasterWall;
  const northBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28.4, 0.3, 2.2)), ceilMat);
  northBeam.position.set(0, ceilingY + 0.15, -9.1);
  const southBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28.4, 0.3, 2.6)), ceilMat);
  southBeam.position.set(0, ceilingY + 0.15, 8.9);
  const westBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.3, 20.4)), ceilMat);
  westBeam.position.set(-12.9, ceilingY + 0.15, 0);
  const eastBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.3, 20.4)), ceilMat);
  eastBeam.position.set(12.9, ceilingY + 0.15, 0);
  group.add(northBeam, southBeam, westBeam, eastBeam);

  // Instanced Acoustic Walnut Ceiling Baffle Blades (single draw call!)
  const baffleCount = 17;
  const baffleGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.38, 16.2));
  const baffles = new THREE.InstancedMesh(baffleGeo, materials.acousticSlat, baffleCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < baffleCount; i++) {
    const x = -10.8 + i * 1.35;
    dummy.position.set(x, ceilingY - 0.12, -0.2);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    baffles.setMatrixAt(i, dummy.matrix);
  }
  baffles.instanceMatrix.needsUpdate = true;
  baffles.castShadow = true;
  group.add(baffles);

  // --- Panoramic Curtain Walls (North, East, West-North) ---
  const addCurtainWall = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    bays: number
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dz, dx);

    const glass = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(len, ceilingY)),
      materials.architecturalGlass
    );
    glass.position.set((x1 + x2) * 0.5, ceilingY * 0.5, (z1 + z2) * 0.5);
    glass.rotation.y = -angle;
    group.add(glass);

    // Top & bottom steel transoms
    const railGeo = trackGeo(new THREE.BoxGeometry(len, 0.16, 0.16));
    const bot = new THREE.Mesh(railGeo, materials.charcoalSteel);
    bot.position.set((x1 + x2) * 0.5, 0.08, (z1 + z2) * 0.5);
    bot.rotation.y = -angle;
    const top = bot.clone();
    top.position.y = ceilingY - 0.08;
    group.add(bot, top);

    // Vertical steel mullions
    const mullGeo = trackGeo(new THREE.BoxGeometry(0.11, ceilingY, 0.22));
    for (let i = 0; i <= bays; i++) {
      const t = i / bays;
      const mull = new THREE.Mesh(mullGeo, materials.charcoalSteel);
      mull.position.set(x1 + dx * t, ceilingY * 0.5, z1 + dz * t);
      mull.rotation.y = -angle;
      mull.castShadow = true;
      group.add(mull);
    }
  };

  addCurtainWall(-14, -10, 14, -10, 10); // North skyline curtain wall
  addCurtainWall(14, -10, 14, 10, 7);    // East curtain wall
  addCurtainWall(-14, -10, -14, 4.2, 5); // West curtain wall (north half)

  // --- South Architectural Feature Wall + Instanced Acoustic Walnut Slats ---
  const southWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(28.2, ceilingY, 0.34)),
    materials.plasterWall
  );
  southWall.position.set(0, ceilingY * 0.5, 10.05);
  southWall.receiveShadow = true;
  group.add(southWall);

  // Subtle vertical oak slats flanking the giant Kanban Command Wall
  const slatPositions: number[] = [];
  for (let x = -13.4; x <= -5.2; x += 0.26) slatPositions.push(x);
  for (let x = 5.2; x <= 13.4; x += 0.26) slatPositions.push(x);
  const slatGeo = trackGeo(new THREE.BoxGeometry(0.11, ceilingY - 0.3, 0.14));
  const slatMesh = new THREE.InstancedMesh(slatGeo, materials.acousticSlat, slatPositions.length);
  slatPositions.forEach((sx, idx) => {
    dummy.position.set(sx, ceilingY * 0.5, 9.82);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    slatMesh.setMatrixAt(idx, dummy.matrix);
  });
  slatMesh.instanceMatrix.needsUpdate = true;
  group.add(slatMesh);

  // Warm recessed LED cove strip along top & bottom of south feature wall
  const warmLedMat = trackMat(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.48, 0.85) })
  );
  const skyLedMat = trackMat(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.35, 2.2) })
  );
  const topCove = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(27.2, 0.045, 0.05)), warmLedMat);
  topCove.position.set(0, ceilingY - 0.16, 9.74);
  const botCove = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(27.2, 0.035, 0.05)), skyLedMat);
  botCove.position.set(0, 0.12, 9.74);
  group.add(topCove, botCove);

  // South-west solid back behind Server Vault
  const westVaultWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, ceilingY, 6.0)),
    materials.plasterWall
  );
  westVaultWall.position.set(-14.0, ceilingY * 0.5, 7.1);
  group.add(westVaultWall);

  // --- Glass-Walled Executive Boardroom (North Center) ---
  const brGlassSouthLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.6, 4.1, 0.06)),
    materials.tintedGlass
  );
  brGlassSouthLeft.position.set(-3.0, 2.05, -4.4);
  const brGlassSouthRight = brGlassSouthLeft.clone();
  brGlassSouthRight.position.x = 3.0;
  const brGlassWest = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 4.1, 5.4)),
    materials.tintedGlass
  );
  brGlassWest.position.set(-4.8, 2.05, -7.1);
  const brGlassEast = brGlassWest.clone();
  brGlassEast.position.x = 4.8;
  group.add(brGlassSouthLeft, brGlassSouthRight, brGlassWest, brGlassEast);

  // Boardroom sleek steel door frame & header
  const brHeader = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(9.72, 0.16, 0.16)),
    materials.charcoalSteel
  );
  brHeader.position.set(0, 4.14, -4.4);
  const brDoorLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.1, 4.1, 0.14)),
    materials.charcoalSteel
  );
  brDoorLeft.position.set(-1.18, 2.05, -4.4);
  const brDoorRight = brDoorLeft.clone();
  brDoorRight.position.x = 1.18;
  const brCornerW = brDoorLeft.clone();
  brCornerW.position.x = -4.8;
  const brCornerE = brDoorLeft.clone();
  brCornerE.position.x = 4.8;
  group.add(brHeader, brDoorLeft, brDoorRight, brCornerW, brCornerE);

  // --- Glass-Walled Server Vault Corridor (South-West) ---
  const vaultGroup = new THREE.Group();
  const vaultGlassFront = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 4.1, 5.2)),
    materials.tintedGlass
  );
  vaultGlassFront.position.set(-10.4, 2.05, 7.1);
  const vaultGlassNorth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.6, 4.1, 0.06)),
    materials.tintedGlass
  );
  vaultGlassNorth.position.set(-12.2, 2.05, 4.5);
  vaultGroup.add(vaultGlassFront, vaultGlassNorth);

  const vaultRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.6, 0.14, 0.14)),
    materials.charcoalSteel
  );
  vaultRail.position.set(-12.2, 4.12, 4.5);
  const vaultRailSide = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 4.1, 0.14)),
    materials.charcoalSteel
  );
  vaultRailSide.position.set(-10.4, 2.05, 4.5);
  vaultGroup.add(vaultRail, vaultRailSide);

  // 4 High-Density AI Compute Server Racks inside the Vault
  const rackGeo = trackGeo(new THREE.BoxGeometry(0.88, 2.85, 0.92));
  const ledGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.035, 0.02));
  for (let r = 0; r < 4; r++) {
    const rz = 5.45 + r * 1.18;
    const rack = new THREE.Mesh(rackGeo, materials.charcoalSteel);
    rack.position.set(-12.5, 1.425, rz);
    rack.castShadow = true;
    vaultGroup.add(rack);

    // Glowing fiber-optic blade status LEDs facing East toward the office
    for (let b = 0; b < 7; b++) {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: b % 3 === 0 ? new THREE.Color(0.35, 1.95, 2.5) : new THREE.Color(0.2, 2.2, 1.15),
        })
      );
      const led = new THREE.Mesh(ledGeo, mat);
      led.rotation.y = Math.PI / 2;
      led.position.set(-12.04, 0.55 + b * 0.34, rz + (b % 2 === 0 ? -0.18 : 0.14));
      vaultGroup.add(led);
      serverLedMeshes.push(led);
    }
  }
  const vaultLight = new THREE.PointLight(0x38bdf8, 2.4, 8, 1.8);
  vaultLight.position.set(-11.8, 3.6, 7.2);
  vaultLight.userData.baseIntensity = 2.4;
  vaultGroup.add(vaultLight);
  interiorLights.push(vaultLight);
  group.add(vaultGroup);

  // --- Suspended Linear Architectural Pendant Luminaires ---
  const pendantPositions: Array<[number, number, number, number, number]> = [
    [-6.4, 3.85, 1.5, 0.16, 9.6], // West Wing linear light
    [6.4, 3.85, 1.5, 0.16, 9.6],  // East Wing linear light
    [0, 3.75, -7.1, 4.6, 0.16],   // Boardroom linear fixture
  ];
  pendantPositions.forEach(([x, y, z, w, d]) => {
    const housing = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, 0.09, d)),
      materials.charcoalSteel
    );
    housing.position.set(x, y, z);
    const diffuser = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w * 0.78, 0.025, d * 0.96)),
      warmLedMat
    );
    diffuser.position.set(x, y - 0.048, z);
    group.add(housing, diffuser);

    // Steel suspension cables
    const cableGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, ceilingY - y, 6));
    const offset = w > d ? w * 0.38 : d * 0.38;
    const c1 = new THREE.Mesh(cableGeo, materials.brushedAluminum);
    const c2 = c1.clone();
    if (w > d) {
      c1.position.set(x - offset, (ceilingY + y) * 0.5, z);
      c2.position.set(x + offset, (ceilingY + y) * 0.5, z);
    } else {
      c1.position.set(x, (ceilingY + y) * 0.5, z - offset);
      c2.position.set(x, (ceilingY + y) * 0.5, z + offset);
    }
    group.add(c1, c2);

    const pLight = new THREE.PointLight(0xffdcb2, 1.85, 16, 1.9);
    pLight.position.set(x, y - 0.55, z);
    pLight.userData.baseIntensity = 1.85;
    group.add(pLight);
    interiorLights.push(pLight);
  });

  // Subtle architectural fill near Lounge & South Command Wall
  const loungeLight = new THREE.PointLight(0xffcf99, 2.4, 13, 1.7);
  loungeLight.position.set(10.8, 3.8, 6.8);
  loungeLight.userData.baseIntensity = 2.4;
  group.add(loungeLight);
  interiorLights.push(loungeLight);

  const wallWash = new THREE.PointLight(0xb8dcff, 1.6, 14, 1.6);
  wallWash.position.set(0, 3.9, 6.8);
  wallWash.userData.baseIntensity = 1.6;
  group.add(wallWash);
  interiorLights.push(wallWash);

  // Elegant architectural steel perimeter columns framing the glass skyline
  const colGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, ceilingY, 16));
  const colPositions: Array<[number, number]> = [
    [-13.4, -9.4],
    [13.4, -9.4],
    [-13.4, 4.0],
    [13.4, 9.4],
    [-9.8, 9.4],
    [9.8, 9.4],
  ];
  colPositions.forEach(([cx, cz]) => {
    const col = new THREE.Mesh(colGeo, materials.brushedAluminum);
    col.position.set(cx, ceilingY * 0.5, cz);
    col.castShadow = true;
    group.add(col);
  });

  return {
    group,
    interiorLights,
    serverLedMeshes,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
