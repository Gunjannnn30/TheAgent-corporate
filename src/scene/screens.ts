import * as THREE from 'three';
import type { AgentId, SimulationSnapshot } from '../simulation/types';
import { AGENT_ORDER } from '../simulation/roster';

const STATUS_COLORS: Record<string, string> = {
  idle: '#64748b',
  thinking: '#a855f7',
  working: '#38bdf8',
  waiting_approval: '#f59e0b',
  collaborating: '#22d3ee',
  done: '#10b981',
  error: '#ef4444',
};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

export class DynamicScreenManager {
  public readonly deskTextures: Record<AgentId, THREE.CanvasTexture>;
  public readonly boardroomTexture: THREE.CanvasTexture;
  public readonly kanbanWallTexture: THREE.CanvasTexture;

  private deskCtx: Record<AgentId, CanvasRenderingContext2D>;
  private boardroomCtx: CanvasRenderingContext2D;
  private kanbanCtx: CanvasRenderingContext2D;
  private lastDrawAt = 0;

  constructor() {
    this.deskTextures = {} as Record<AgentId, THREE.CanvasTexture>;
    this.deskCtx = {} as Record<AgentId, CanvasRenderingContext2D>;

    for (const id of AGENT_ORDER) {
      const [c, ctx] = makeCanvas(512, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.deskTextures[id] = tex;
      this.deskCtx[id] = ctx;
    }

    const [brC, brCtx] = makeCanvas(1024, 512);
    this.boardroomCtx = brCtx;
    this.boardroomTexture = new THREE.CanvasTexture(brC);
    this.boardroomTexture.colorSpace = THREE.SRGBColorSpace;

    const [kbC, kbCtx] = makeCanvas(1024, 512);
    this.kanbanCtx = kbCtx;
    this.kanbanWallTexture = new THREE.CanvasTexture(kbC);
    this.kanbanWallTexture.colorSpace = THREE.SRGBColorSpace;
  }

  public update(snapshot: SimulationSnapshot, now = performance.now(), force = false): void {
    // Throttle dynamic canvas uploads (~4 Hz) to keep 60 FPS effortless
    if (!force && now - this.lastDrawAt < 250) return;
    this.lastDrawAt = now;

    this.drawDeskScreens(snapshot);
    this.drawBoardroomScreen(snapshot);
    this.drawKanbanWall(snapshot);
  }

  private drawDeskScreens(snapshot: SimulationSnapshot): void {
    for (const id of AGENT_ORDER) {
      const agent = snapshot.agents[id];
      const ctx = this.deskCtx[id];
      const w = 512;
      const h = 256;

      ctx.fillStyle = '#070b13';
      ctx.fillRect(0, 0, w, h);

      // Subtle header strip
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, 34);
      ctx.fillStyle = agent.accentHex;
      ctx.fillRect(0, 0, w, 3);

      const stCol = STATUS_COLORS[agent.status] ?? '#64748b';
      ctx.fillStyle = stCol;
      ctx.beginPath();
      ctx.arc(20, 18, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 16px Inter, system-ui, sans-serif';
      ctx.fillText(`${agent.name.toUpperCase()}  ·  ${agent.status.replace('_', ' ').toUpperCase()}`, 34, 24);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px monospace';
      ctx.fillText(agent.branchName, 360, 23);

      // Terminal lines
      const lines = agent.logs.slice(-6);
      let y = 62;
      ctx.font = '14px "JetBrains Mono", monospace';
      for (const line of lines) {
        ctx.fillStyle =
          line.level === 'success'
            ? '#34d399'
            : line.level === 'warn' || line.level === 'approval'
              ? '#fbbf24'
              : line.level === 'diff'
                ? '#38bdf8'
                : line.level === 'tool'
                  ? '#c084fc'
                  : '#cbd5e1';
        const txt = line.text.length > 56 ? `${line.text.slice(0, 53)}...` : line.text;
        ctx.fillText(`› ${txt}`, 18, y);
        y += 24;
      }

      // Progress bar at bottom
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(18, h - 28, w - 36, 10);
      ctx.fillStyle = stCol;
      ctx.fillRect(18, h - 28, ((w - 36) * Math.max(4, agent.progress)) / 100, 10);

      this.deskTextures[id].needsUpdate = true;
    }
  }

  private drawBoardroomScreen(snapshot: SimulationSnapshot): void {
    const ctx = this.boardroomCtx;
    const w = 1024;
    const h = 512;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#080e1a');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Top accent bar
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px Inter, system-ui, sans-serif';
    ctx.fillText('THEAGENT CORPORATE  //  EXECUTIVE BOARDROOM', 42, 54);

    if (snapshot.meeting) {
      const m = snapshot.meeting;
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px Inter, system-ui, sans-serif';
      ctx.fillText(m.topic.slice(0, 48), 42, 108);

      ctx.fillStyle = m.status === 'active' ? '#22d3ee' : '#10b981';
      ctx.font = '600 20px monospace';
      ctx.fillText(
        `PATTERN: ${m.pattern.toUpperCase()}  |  ROUND ${m.currentRound}/${m.totalRounds}  |  ${m.status.toUpperCase()}`,
        42,
        146
      );

      let y = 196;
      for (const turn of m.turns.slice(-4)) {
        const agent = snapshot.agents[turn.agentId];
        ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
        ctx.fillRect(42, y - 24, w - 84, 62);
        ctx.fillStyle = agent.accentHex;
        ctx.fillRect(42, y - 24, 5, 62);

        ctx.font = 'bold 18px Inter, system-ui, sans-serif';
        ctx.fillText(`${agent.name.toUpperCase()} (${turn.stance})`, 62, y);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '18px Inter, system-ui, sans-serif';
        ctx.fillText(turn.content.slice(0, 78), 62, y + 26);
        y += 74;
      }
    } else if (snapshot.activeMission) {
      const am = snapshot.activeMission;
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 38px Inter, system-ui, sans-serif';
      ctx.fillText(am.title, 42, 114);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '22px Inter, system-ui, sans-serif';
      ctx.fillText(`Active Mission · ${am.mode.toUpperCase()} · Phase ${Math.min(am.currentStepIndex + 1, am.totalSteps)} of ${am.totalSteps}`, 42, 156);

      // Phase pipeline boxes
      const gap = 16;
      const bw = (w - 84 - gap * (am.steps.length - 1)) / am.steps.length;
      am.steps.forEach((step, idx) => {
        const bx = 42 + idx * (bw + gap);
        const done = idx < am.currentStepIndex || am.status === 'completed';
        const cur = idx === am.currentStepIndex && am.status !== 'completed';
        ctx.fillStyle = done ? 'rgba(16,185,129,0.2)' : cur ? 'rgba(56,189,248,0.24)' : 'rgba(30,41,59,0.6)';
        ctx.fillRect(bx, 220, bw, 150);
        ctx.strokeStyle = done ? '#10b981' : cur ? '#38bdf8' : '#334155';
        ctx.lineWidth = cur ? 3 : 1.5;
        ctx.strokeRect(bx, 220, bw, 150);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 19px Inter, system-ui, sans-serif';
        ctx.fillText(step.agentId.toUpperCase(), bx + 12, 258);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '13px monospace';
        const tLabel = step.toolLabel.length > 14 ? `${step.toolLabel.slice(0, 12)}…` : step.toolLabel;
        ctx.fillText(tLabel, bx + 12, 294);
        ctx.fillStyle = done ? '#34d399' : cur ? '#38bdf8' : '#64748b';
        ctx.font = 'bold 15px Inter, system-ui, sans-serif';
        ctx.fillText(done ? 'DONE' : cur ? (am.status === 'paused_approval' ? 'APPROVAL' : 'ACTIVE') : 'QUEUED', bx + 12, 344);
      });
    } else {
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 44px Inter, system-ui, sans-serif';
      ctx.fillText('Multi-Agent Command Center Ready', 42, 220);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '24px Inter, system-ui, sans-serif';
      ctx.fillText('Launch a Mission or convene a Boardroom Debate from the top bar.', 42, 270);
    }

    // Bottom ticker
    ctx.fillStyle = 'rgba(15,23,42,0.9)';
    ctx.fillRect(0, h - 52, w, 52);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '18px monospace';
    ctx.fillText(
      `TOKENS: ${snapshot.totalTokens.toLocaleString()}   |   COST: $${snapshot.totalCostUsd.toFixed(4)}   |   COMPLETED: ${snapshot.totalTasksCompleted}   |   NEEDS YOU: ${snapshot.needsAttentionCount}`,
      42,
      h - 20
    );

    this.boardroomTexture.needsUpdate = true;
  }

  private drawKanbanWall(snapshot: SimulationSnapshot): void {
    const ctx = this.kanbanCtx;
    const w = 1024;
    const h = 512;

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    ctx.fillText('SPRINT KANBAN & LIVE TELEMETRY', 36, 48);

    const cols: Array<{ key: string; label: string; color: string }> = [
      { key: 'backlog', label: 'BACKLOG', color: '#94a3b8' },
      { key: 'in_progress', label: 'IN PROGRESS', color: '#38bdf8' },
      { key: 'in_review', label: 'IN REVIEW', color: '#f59e0b' },
      { key: 'done', label: 'DONE', color: '#10b981' },
    ];

    const colW = 228;
    const gap = 16;
    cols.forEach((col, ci) => {
      const x = 32 + ci * (colW + gap);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(x, 78, colW, 276);
      ctx.fillStyle = col.color;
      ctx.fillRect(x, 78, colW, 4);
      ctx.font = 'bold 16px monospace';
      ctx.fillText(col.label, x + 12, 106);

      const items = snapshot.issues.filter((i) => i.status === col.key).slice(0, 3);
      items.forEach((iss, ii) => {
        const iy = 122 + ii * 72;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 10, iy, colW - 20, 62);
        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 14px Inter, system-ui, sans-serif';
        ctx.fillText(`#${iss.number} ${iss.title.slice(0, 20)}`, x + 18, iy + 24);
        ctx.fillStyle = col.color;
        ctx.font = '12px monospace';
        ctx.fillText((iss.assigneeId ?? 'unassigned').toUpperCase(), x + 18, iy + 46);
      });
    });

    // Bottom live sparkline chart of tokens/sec
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(32, 372, w - 64, 114);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('REAL-TIME THROUGHPUT (TOKENS / SEC)', 48, 398);

    const pts = snapshot.telemetryHistory;
    if (pts.length > 1) {
      const maxV = Math.max(400, ...pts.map((p) => p.tokensPerSec));
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const px = 48 + (idx / (pts.length - 1)) * (w - 96);
        const py = 468 - (p.tokensPerSec / maxV) * 58;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    this.kanbanWallTexture.needsUpdate = true;
  }

  public dispose(): void {
    for (const id of AGENT_ORDER) {
      this.deskTextures[id].dispose();
    }
    this.boardroomTexture.dispose();
    this.kanbanWallTexture.dispose();
  }
}
