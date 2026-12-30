import * as THREE from 'three';
import type { ProceduralMaterialLibrary } from './materials';
import type { DynamicScreenManager } from './screens';

export interface FurnitureBuild {
  group: THREE.Group;
  dispose: () => void;
}

export function buildCorporateFurniture(
  materials: ProceduralMaterialLibrary,
  screens: DynamicScreenManager
): FurnitureBuild {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // --- Executive Boardroom Conference Table (x=0, z=-7.1) ---
  const brGroup = new THREE.Group();
  brGroup.position.set(0, 0.05, -7.1);

  const tableTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.8, 0.1, 1.85)),
    materials.walnutFurniture
  );
  tableTop.position.y = 0.78;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  brGroup.add(tableTop);

  // Brass recessed table inlay
  const tableInlay = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.1, 0.015, 0.06)),
    materials.champagneBrass
  );
  tableInlay.position.y = 0.835;
  brGroup.add(tableInlay);

  // Twin architectural pedestal bases
  const pedGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.38, 0.74, 18));
  const pedL = new THREE.Mesh(pedGeo, materials.charcoalSteel);
  pedL.position.set(-1.55, 0.37, 0);
  pedL.castShadow = true;
  const pedR = pedL.clone();
  pedR.position.x = 1.55;
  brGroup.add(pedL, pedR);

  // 6 Executive Leather Conference Chairs
  const chairSeatGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.09, 0.56));
  const chairBackGeo = trackGeo(new THREE.BoxGeometry(0.54, 0.56, 0.08));
  const chairStemGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8));
  const chairFootGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 12));

  const addConfChair = (cx: number, cz: number, rotY: number) => {
    const ch = new THREE.Group();
    ch.position.set(cx, 0, cz);
    ch.rotation.y = rotY;
    const seat = new THREE.Mesh(chairSeatGeo, materials.darkLeather);
    seat.position.y = 0.46;
    seat.castShadow = true;
    const back = new THREE.Mesh(chairBackGeo, materials.darkLeather);
    back.position.set(0, 0.76, -0.25);
    back.rotation.x = -0.1;
    back.castShadow = true;
    const stem = new THREE.Mesh(chairStemGeo, materials.brushedAluminum);
    stem.position.y = 0.23;
    const foot = new THREE.Mesh(chairFootGeo, materials.charcoalSteel);
    foot.position.y = 0.02;
    ch.add(seat, back, stem, foot);
    brGroup.add(ch);
  };

  for (const x of [-1.45, 0, 1.45]) {
    addConfChair(x, 1.25, Math.PI);
    addConfChair(x, -1.25, 0);
  }

  // Boardroom Giant Presentation LED Screen (facing South so visible from Overview & Boardroom)
  const brScreenFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.6, 2.75, 0.14)),
    materials.charcoalSteel
  );
  brScreenFrame.position.set(0, 2.45, -2.5);
  brScreenFrame.castShadow = true;
  brGroup.add(brScreenFrame);

  const brScreenMat = trackMat(
    new THREE.MeshBasicMaterial({ map: screens.boardroomTexture })
  );
  const brScreen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.32, 2.52)), brScreenMat);
  brScreen.position.set(0, 2.45, -2.42);
  brGroup.add(brScreen);

  group.add(brGroup);

  // --- South Wall Giant Kanban & Telemetry Command Display (facing North) ---
  const kbGroup = new THREE.Group();
  kbGroup.position.set(0, 2.65, 9.72);
  kbGroup.rotation.y = Math.PI;

  const kbFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(8.6, 4.2, 0.18)),
    materials.charcoalSteel
  );
  kbFrame.castShadow = true;
  kbGroup.add(kbFrame);

  const kbBrassRim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(8.72, 4.32, 0.08)),
    materials.champagneBrass
  );
  kbBrassRim.position.z = -0.06;
  kbGroup.add(kbBrassRim);

  const kbScreenMat = trackMat(
    new THREE.MeshBasicMaterial({ map: screens.kanbanWallTexture })
  );
  const kbScreen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(8.2, 3.88)), kbScreenMat);
  kbScreen.position.z = 0.1;
  kbGroup.add(kbScreen);

  group.add(kbGroup);

  // --- Executive Lounge & Espresso Bar (South-East corner) ---
  const lounge = new THREE.Group();
  lounge.position.set(11.1, 0, 6.8);

  // Subtle area rug beneath lounge seating
  const rugMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x262a34, roughness: 0.96, metalness: 0 })
  );
  const rug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.025, 4.2)), rugMat);
  rug.position.y = 0.012;
  rug.receiveShadow = true;
  lounge.add(rug);

  // Curved Boucle Lounge Sofa (L-profile)
  const sofaBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.8, 0.44, 0.92)),
    materials.boucleFabric
  );
  sofaBase.position.set(0, 0.24, 1.35);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  const sofaBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.8, 0.48, 0.24)),
    materials.boucleFabric
  );
  sofaBack.position.set(0, 0.62, 1.69);
  sofaBack.castShadow = true;
  const sofaArmL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.44, 0.92)),
    materials.boucleFabric
  );
  sofaArmL.position.set(-1.32, 0.52, 1.35);
  const sofaArmR = sofaArmL.clone();
  sofaArmR.position.x = 1.32;
  lounge.add(sofaBase, sofaBack, sofaArmL, sofaArmR);

  // Sculptural Travertine & Brass Coffee Table
  const coffeeBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 0.36, 20)),
    materials.champagneBrass
  );
  coffeeBase.position.set(0, 0.18, 0.25);
  const coffeeTop = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.72, 0.72, 0.06, 28)),
    materials.basaltPlinth
  );
  coffeeTop.position.set(0, 0.39, 0.25);
  coffeeTop.castShadow = true;
  coffeeTop.receiveShadow = true;
  lounge.add(coffeeBase, coffeeTop);

  // Espresso Bar Counter + Brass Machine
  const barCounter = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.6, 0.96, 0.72)),
    materials.walnutFurniture
  );
  barCounter.position.set(0, 0.48, -1.65);
  barCounter.castShadow = true;
  barCounter.receiveShadow = true;
  const barTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.68, 0.06, 0.8)),
    materials.basaltPlinth
  );
  barTop.position.set(0, 0.99, -1.65);
  lounge.add(barCounter, barTop);

  const espressoBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.58, 0.42, 0.38)),
    materials.brushedAluminum
  );
  espressoBody.position.set(-0.4, 1.23, -1.65);
  espressoBody.castShadow = true;
  const espressoAccent = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.58, 0.08, 0.39)),
    materials.champagneBrass
  );
  espressoAccent.position.set(-0.4, 1.4, -1.65);
  lounge.add(espressoBody, espressoAccent);

  // Tiny ceramic cups
  const cupMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.05 })
  );
  const cupGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 12));
  for (let c = 0; c < 3; c++) {
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.set(0.35 + c * 0.16, 1.07, -1.62);
    lounge.add(cup);
  }

  group.add(lounge);

  return {
    group,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
