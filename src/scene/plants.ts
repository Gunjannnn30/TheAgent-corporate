import * as THREE from 'three';

/**
 * Procedural indoor architectural greenery (sculptural fiddle-leaf figs & planters).
 */
export function createIndoorPlants(): THREE.Group {
  const group = new THREE.Group();

  const planterMat = new THREE.MeshStandardMaterial({
    color: 0x20252f,
    roughness: 0.72,
    metalness: 0.08,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xc8a974,
    roughness: 0.28,
    metalness: 0.85,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x2b2018,
    roughness: 0.95,
  });
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x4b3828,
    roughness: 0.88,
  });
  const leafMatA = new THREE.MeshStandardMaterial({
    color: 0x2d5e3b,
    roughness: 0.48,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const leafMatB = new THREE.MeshStandardMaterial({
    color: 0x3b784b,
    roughness: 0.52,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const potGeo = new THREE.CylinderGeometry(0.42, 0.34, 0.62, 16);
  const rimGeo = new THREE.TorusGeometry(0.42, 0.02, 8, 24);
  const soilGeo = new THREE.CircleGeometry(0.39, 16);
  const leafGeo = new THREE.SphereGeometry(0.22, 8, 6);
  leafGeo.scale(0.85, 0.14, 1.35);

  const positions: Array<[number, number, number, number]> = [
    [-11.8, 0, -7.8, 1.15],
    [-11.8, 0, 1.8, 0.95],
    [11.8, 0, -7.8, 1.18],
    [11.8, 0, 2.2, 0.98],
    [-5.8, 0, -8.5, 0.9],
    [5.8, 0, -8.5, 0.92],
    [-4.2, 0, 8.2, 1.0],
    [4.2, 0, 8.2, 1.0],
  ];

  positions.forEach(([x, y, z, scale], pIdx) => {
    const plant = new THREE.Group();
    plant.position.set(x, y, z);
    plant.scale.setScalar(scale);

    const pot = new THREE.Mesh(potGeo, planterMat);
    pot.position.y = 0.31;
    pot.castShadow = true;
    pot.receiveShadow = true;
    plant.add(pot);

    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.62;
    plant.add(rim);

    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.61;
    plant.add(soil);

    // Sculptural branching trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.052, 1.45, 7), stemMat);
    trunk.position.y = 1.2;
    trunk.castShadow = true;
    plant.add(trunk);

    const leafCount = 14;
    for (let i = 0; i < leafCount; i++) {
      const ang = (i / leafCount) * Math.PI * 2 * 2.1 + pIdx;
      const tier = i / leafCount;
      const r = 0.16 + Math.sin(tier * Math.PI) * 0.34;
      const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? leafMatA : leafMatB);
      leaf.position.set(
        Math.cos(ang) * r,
        1.15 + tier * 0.95,
        Math.sin(ang) * r
      );
      leaf.rotation.set(
        (Math.random() - 0.5) * 0.55 - 0.25,
        ang + Math.PI / 2,
        (Math.random() - 0.5) * 0.25
      );
      const ls = 0.72 + Math.sin(tier * Math.PI) * 0.55;
      leaf.scale.setScalar(ls);
      leaf.castShadow = true;
      plant.add(leaf);
    }

    group.add(plant);
  });

  return group;
}
