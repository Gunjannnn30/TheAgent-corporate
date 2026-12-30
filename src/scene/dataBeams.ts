import * as THREE from 'three';
import type { AgentId, DataBeamEvent } from '../simulation/types';

interface ActiveBeamVisual {
  id: string;
  curve: THREE.QuadraticBezierCurve3;
  tube: THREE.Mesh;
  packet: THREE.Mesh;
  startedAt: number;
  durationMs: number;
}

export class DataBeamSystem {
  public readonly group = new THREE.Group();
  private visuals = new Map<string, ActiveBeamVisual>();
  private packetGeo = new THREE.SphereGeometry(0.11, 10, 10);
  private anchorLookup: (id: AgentId | 'core') => THREE.Vector3;

  constructor(anchorLookup: (id: AgentId | 'core') => THREE.Vector3) {
    this.anchorLookup = anchorLookup;
  }

  public sync(events: DataBeamEvent[], now: number): void {
    const validIds = new Set(events.map((e) => e.id));

    // Dispose finished beams
    for (const [id, vis] of this.visuals.entries()) {
      if (!validIds.has(id) || now - vis.startedAt > vis.durationMs) {
        this.group.remove(vis.tube, vis.packet);
        vis.tube.geometry.dispose();
        (vis.tube.material as THREE.Material).dispose();
        (vis.packet.material as THREE.Material).dispose();
        this.visuals.delete(id);
      }
    }

    // Spawn new Bezier energy arcs
    for (const evt of events) {
      if (this.visuals.has(evt.id)) continue;
      const start = this.anchorLookup(evt.from).clone();
      const end = this.anchorLookup(evt.to).clone();
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.y += Math.min(2.6, 1.0 + start.distanceTo(end) * 0.16);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const col = new THREE.Color(evt.colorHex);

      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.022, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(col.r * 1.4, col.g * 1.4, col.b * 1.4),
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);

      const packetMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(col.r * 2.2, col.g * 2.2, col.b * 2.2),
        transparent: true,
        opacity: 0.95,
      });
      const packet = new THREE.Mesh(this.packetGeo, packetMat);

      this.group.add(tube, packet);
      this.visuals.set(evt.id, {
        id: evt.id,
        curve,
        tube,
        packet,
        startedAt: evt.startedAt,
        durationMs: evt.durationMs,
      });
    }

    // Animate traveling data packets along each curve
    for (const vis of this.visuals.values()) {
      const tRaw = (now - vis.startedAt) / vis.durationMs;
      const t = Math.max(0, Math.min(1, tRaw));
      const pos = vis.curve.getPoint(t);
      vis.packet.position.copy(pos);

      const fade = t < 0.15 ? t / 0.15 : t > 0.8 ? (1 - t) / 0.2 : 1;
      (vis.tube.material as THREE.MeshBasicMaterial).opacity = 0.55 * fade;
      (vis.packet.material as THREE.MeshBasicMaterial).opacity = Math.max(0.1, fade);
    }
  }

  public dispose(): void {
    for (const vis of this.visuals.values()) {
      vis.tube.geometry.dispose();
      (vis.tube.material as THREE.Material).dispose();
      (vis.packet.material as THREE.Material).dispose();
    }
    this.visuals.clear();
    this.packetGeo.dispose();
  }
}
