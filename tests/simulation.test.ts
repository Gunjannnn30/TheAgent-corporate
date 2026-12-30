import { describe, expect, it } from 'vitest';
import { CorporateSimulationEngine } from '../src/simulation/engine';
import { MISSION_TEMPLATES } from '../src/simulation/scenarios';
import { calculateCostUsd, AGENT_ORDER } from '../src/simulation/roster';

describe('CorporateSimulationEngine', () => {
  it('initializes all 6 specialized agents with valid metrics', () => {
    const engine = new CorporateSimulationEngine(1_000_000);
    const snap = engine.getSnapshot();
    expect(Object.keys(snap.agents)).toHaveLength(6);
    for (const id of AGENT_ORDER) {
      expect(snap.agents[id].status).toBe('idle');
      expect(snap.agents[id].metrics.costUsd).toBeGreaterThan(0);
    }
    expect(snap.issues.length).toBeGreaterThanOrEqual(4);
  });

  it('pauses at human-in-the-loop approval gate and resumes on approve', () => {
    const engine = new CorporateSimulationEngine(1_000_000);
    const tpl = MISSION_TEMPLATES[0];
    engine.startMission(tpl, 'simulation', undefined, 1_000_000);

    // Advance through the first 3 non-approval steps + into Sentinel approval gate
    let now = 1_000_000;
    for (let i = 0; i < 40; i++) {
      now += 1000;
      engine.tick(1000, now);
      if (engine.getSnapshot().activeMission?.status === 'paused_approval') break;
    }

    const paused = engine.getSnapshot();
    expect(paused.activeMission?.status).toBe('paused_approval');
    expect(paused.needsAttentionCount).toBe(1);
    expect(paused.agents.sentinel.pendingApproval).not.toBeNull();

    engine.approveRequest('sentinel', 'approve', 'Looks clean', now + 500);
    const resumed = engine.getSnapshot();
    expect(resumed.needsAttentionCount).toBe(0);
    expect(resumed.activeMission?.status).toBe('running');

    // Finish remaining steps
    for (let i = 0; i < 25; i++) {
      now += 1000;
      engine.tick(1000, now);
      if (engine.getSnapshot().activeMission?.status === 'completed') break;
    }
    expect(engine.getSnapshot().activeMission?.status).toBe('completed');
    expect(engine.getSnapshot().missionHistory.length).toBe(1);
  });

  it('computes token pricing accurately including cached tokens', () => {
    const cost = calculateCostUsd('gemini-2.5-pro', 1_000_000, 100_000, 1_000_000);
    // 1.25 + 1.00 + 0.31 = 2.56
    expect(cost).toBeCloseTo(2.56, 4);
  });

  it('creates board issues and dispatches them to an agent', () => {
    const engine = new CorporateSimulationEngine(1_000_000);
    const iss = engine.addBoardIssue('Add dark-glass audit badge', 'high', ['ui']);
    expect(iss.status).toBe('backlog');
    engine.assignIssueToAgent(iss.id, 'muse', 1_001_000);
    const snap = engine.getSnapshot();
    const updated = snap.issues.find((i) => i.id === iss.id);
    expect(updated?.status).toBe('in_progress');
    expect(updated?.assigneeId).toBe('muse');
    expect(snap.agents.muse.status).toBe('working');
  });

  it('runs a boardroom debate meeting through completion with decision artifact', () => {
    const engine = new CorporateSimulationEngine(1_000_000);
    engine.startMeeting('debate', 'PBR rendering budget', 1_000_000);
    let now = 1_000_000;
    for (let i = 0; i < 20; i++) {
      now += 2500;
      engine.tick(2500, now);
    }
    const snap = engine.getSnapshot();
    expect(snap.meeting?.status).toBe('completed');
    expect(snap.meeting?.turns.length).toBeGreaterThanOrEqual(4);
    expect(snap.meeting?.outputArtifact).toContain('Boardroom Decision Record');
  });
});
