import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper for repeatable organic textures
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ProceduralMaterialLibrary {
  travertineFloor: THREE.MeshStandardMaterial;
  walnutFloor: THREE.MeshStandardMaterial;
  walnutFurniture: THREE.MeshStandardMaterial;
  basaltPlinth: THREE.MeshStandardMaterial;
  acousticSlat: THREE.MeshStandardMaterial;
  charcoalSteel: THREE.MeshStandardMaterial;
  brushedAluminum: THREE.MeshStandardMaterial;
  champagneBrass: THREE.MeshStandardMaterial;
  architecturalGlass: THREE.MeshPhysicalMaterial;
  tintedGlass: THREE.MeshPhysicalMaterial;
  boucleFabric: THREE.MeshStandardMaterial;
  darkLeather: THREE.MeshStandardMaterial;
  plasterWall: THREE.MeshStandardMaterial;
  skylineTower: THREE.MeshStandardMaterial;
  skylineWindowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function buildTravertineTextures(repeatX: number, repeatY: number) {
  const size = 512;
  const [cColor, ctx] = createCanvas(size, size);
  const [cRough, rCtx] = createCanvas(size, size);
  const [cBump, bCtx] = createCanvas(size, size);
  const rng = mulberry32(101);

  ctx.fillStyle = '#252932';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#606060';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const shade = 40 + Math.floor(rng() * 14);
      const warm = Math.floor(rng() * 5);
      ctx.fillStyle = `rgb(${shade + warm + 4}, ${shade + warm + 2}, ${shade + 8})`;
      ctx.fillRect(tx * step + 2, ty * step + 2, step - 4, step - 4);

      const rough = 52 + Math.floor(rng() * 34);
      rCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
      rCtx.fillRect(tx * step + 2, ty * step + 2, step - 4, step - 4);

      // Subtle mineral veining
      for (let v = 0; v < 5; v++) {
        ctx.strokeStyle = `rgba(180, 175, 165, ${0.03 + rng() * 0.045})`;
        ctx.lineWidth = 1 + rng() * 2.2;
        ctx.beginPath();
        const sy = ty * step + 10 + rng() * (step - 20);
        ctx.moveTo(tx * step + 2, sy);
        ctx.bezierCurveTo(
          tx * step + step * 0.3,
          sy + (rng() - 0.5) * 28,
          tx * step + step * 0.7,
          sy + (rng() - 0.5) * 28,
          (tx + 1) * step - 2,
          sy + (rng() - 0.5) * 16
        );
        ctx.stroke();
      }

      // Grout recession in bump & roughness
      bCtx.strokeStyle = '#383838';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(tx * step, ty * step, step, step);
      rCtx.strokeStyle = '#dcdcdc';
      rCtx.lineWidth = 4;
      rCtx.strokeRect(tx * step, ty * step, step, step);
    }
  }

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    roughnessMap: finalizeTexture(cRough, repeatX, repeatY, false),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
}

function buildWalnutTextures(repeatX: number, repeatY: number, herringbone = false) {
  const size = 512;
  const [cColor, ctx] = createCanvas(size, size);
  const [cRough, rCtx] = createCanvas(size, size);
  const [cBump, bCtx] = createCanvas(size, size);
  const rng = mulberry32(herringbone ? 202 : 303);

  ctx.fillStyle = '#4c3222';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  if (herringbone) {
    // Sleek wide-plank architectural smoked European oak (muted, cohesive, non-busy)
    const plankH = 32;
    const plankW = 128;
    for (let row = 0; row < size / plankH; row++) {
      const y = row * plankH;
      const offsetX = (row % 2 === 0 ? 0 : plankW * 0.5) + ((row * 37) % 48);
      for (let col = -1; col < size / plankW + 2; col++) {
        const x = col * plankW + offsetX;
        // Very cohesive, refined warm walnut-oak tones (no jarring rainbow variance)
        const v = Math.floor(rng() * 11) - 5;
        const r = 68 + v;
        const g = 51 + Math.round(v * 0.78);
        const b = 40 + Math.round(v * 0.62);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

        // Delicate longitudinal grain fibers
        for (let f = 0; f < 5; f++) {
          ctx.fillStyle = `rgba(22, 14, 9, ${0.06 + rng() * 0.08})`;
          ctx.fillRect(x + 1, y + 3 + rng() * (plankH - 6), plankW - 2, 1 + rng() * 0.8);
        }

        // Satin-matte oak roughness (avoids harsh circular glare hotspots)
        const rv = 148 + Math.floor(rng() * 24);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

        // Fine hairline bevel seam
        bCtx.strokeStyle = '#525252';
        bCtx.lineWidth = 1.5;
        bCtx.strokeRect(x, y, plankW, plankH);
      }
    }
  } else {
    // Long furniture walnut planks
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * size;
      const h = size / 42 + 1;
      const r = 84 + Math.floor(rng() * 22);
      const g = 53 + Math.floor(rng() * 14);
      const b = 34 + Math.floor(rng() * 10);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, y, size, h);
      ctx.fillStyle = `rgba(20, 10, 5, ${0.08 + rng() * 0.14})`;
      ctx.fillRect(0, y + rng() * h, size, 1 + rng() * 1.5);
      const rv = 68 + Math.floor(rng() * 28);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(0, y, size, h);
      bCtx.fillStyle = `rgb(${115 + Math.floor(rng() * 30)},${115 + Math.floor(rng() * 30)},${115 + Math.floor(rng() * 30)})`;
      bCtx.fillRect(0, y, size, h);
    }
  }

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    roughnessMap: finalizeTexture(cRough, repeatX, repeatY, false),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
}

function buildSkylineWindowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 512);
  const rng = mulberry32(909);

  ctx.fillStyle = '#0c1320';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 10;
  const rows = 36;
  const cw = 256 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = rng();
      if (lit > 0.62) {
        const warm = rng() > 0.42;
        ctx.fillStyle = warm
          ? `rgba(255, 224, 170, ${0.45 + rng() * 0.45})`
          : `rgba(148, 214, 255, ${0.4 + rng() * 0.45})`;
      } else {
        ctx.fillStyle = `rgba(24, 34, 52, 0.9)`;
      }
      ctx.fillRect(c * cw + 4, r * rh + 3, cw - 8, rh - 6);
    }
  }

  return finalizeTexture(canvas, 1, 2, true);
}

function buildBoucleTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  const rng = mulberry32(515);
  ctx.fillStyle = '#cfc7bb';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const shade = 185 + Math.floor(rng() * 42);
    ctx.fillStyle = `rgba(${shade}, ${shade - 6}, ${shade - 15}, 0.55)`;
    ctx.fillRect(rng() * 256, rng() * 256, 2 + rng() * 3, 2 + rng() * 3);
  }
  return finalizeTexture(canvas, 3, 3, true);
}

export function createProceduralMaterials(): ProceduralMaterialLibrary {
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const track = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = (t: THREE.Texture) => {
    textures.push(t);
    return t;
  };

  const trav = buildTravertineTextures(6, 4);
  trackTex(trav.map);
  trackTex(trav.roughnessMap);
  trackTex(trav.bumpMap);

  const walnutF = buildWalnutTextures(3, 3, true);
  trackTex(walnutF.map);
  trackTex(walnutF.roughnessMap);
  trackTex(walnutF.bumpMap);

  const walnutD = buildWalnutTextures(1, 1, false);
  trackTex(walnutD.map);
  trackTex(walnutD.roughnessMap);
  trackTex(walnutD.bumpMap);

  const skylineWindowMap = trackTex(buildSkylineWindowTexture()) as THREE.CanvasTexture;
  const boucleMap = trackTex(buildBoucleTexture());

  const travertineFloor = track(
    new THREE.MeshStandardMaterial({
      map: trav.map,
      roughnessMap: trav.roughnessMap,
      bumpMap: trav.bumpMap,
      bumpScale: 0.012,
      roughness: 0.54,
      metalness: 0.06,
    })
  );

  const walnutFloor = track(
    new THREE.MeshStandardMaterial({
      map: walnutF.map,
      roughnessMap: walnutF.roughnessMap,
      bumpMap: walnutF.bumpMap,
      bumpScale: 0.012,
      roughness: 0.68,
      metalness: 0.02,
    })
  );

  const walnutFurniture = track(
    new THREE.MeshStandardMaterial({
      map: walnutD.map,
      roughnessMap: walnutD.roughnessMap,
      bumpMap: walnutD.bumpMap,
      bumpScale: 0.01,
      roughness: 0.36,
      metalness: 0.06,
    })
  );

  const basaltPlinth = track(
    new THREE.MeshStandardMaterial({
      color: 0x161a22,
      roughness: 0.28,
      metalness: 0.22,
    })
  );

  const acousticSlat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6f4a31,
      roughness: 0.58,
      metalness: 0.02,
    })
  );

  const charcoalSteel = track(
    new THREE.MeshStandardMaterial({
      color: 0x1d222b,
      roughness: 0.42,
      metalness: 0.78,
    })
  );

  const brushedAluminum = track(
    new THREE.MeshStandardMaterial({
      color: 0xb9c3cf,
      roughness: 0.26,
      metalness: 0.88,
    })
  );

  const champagneBrass = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4b278,
      roughness: 0.24,
      metalness: 0.92,
    })
  );

  const architecturalGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.2,
      roughness: 0.06,
      metalness: 0.05,
      transmission: 0.25,
      ior: 1.5,
      reflectivity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const tintedGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.36,
      roughness: 0.08,
      metalness: 0.12,
      reflectivity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const boucleFabric = track(
    new THREE.MeshStandardMaterial({
      map: boucleMap,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const darkLeather = track(
    new THREE.MeshStandardMaterial({
      color: 0x1d1c20,
      roughness: 0.48,
      metalness: 0.08,
    })
  );

  const plasterWall = track(
    new THREE.MeshStandardMaterial({
      color: 0x1f242e,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const skylineTower = track(
    new THREE.MeshStandardMaterial({
      color: 0x162030,
      emissive: 0xffffff,
      emissiveMap: skylineWindowMap,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.65,
    })
  );

  return {
    travertineFloor,
    walnutFloor,
    walnutFurniture,
    basaltPlinth,
    acousticSlat,
    charcoalSteel,
    brushedAluminum,
    champagneBrass,
    architecturalGlass,
    tintedGlass,
    boucleFabric,
    darkLeather,
    plasterWall,
    skylineTower,
    skylineWindowMap,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
