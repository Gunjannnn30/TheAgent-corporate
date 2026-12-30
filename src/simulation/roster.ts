import type { AgentId, AgentState } from './types';

export interface AgentBlueprint {
  id: AgentId;
  name: string;
  title: string;
  department: string;
  model: string;
  accentHex: string;
  blazerHex: string;
  hairHex: string;
  skinHex: string;
  deskPos: [number, number, number];
  deskRotY: number;
  zoneLabel: string;
  specialties: string[];
  branchName: string;
  idleTask: string;
}

/**
 * Corporate floor desk layout (meters, Y-up).
 * Engineering Bay sits symmetrically on the left (-X) and right (+X) wings
 * flanking the central Glass Command Atrium / Holo-Core at (0, 0, 0.5).
 */
export const AGENT_BLUEPRINTS: AgentBlueprint[] = [
  {
    id: 'atlas',
    name: 'Atlas',
    title: 'Principal Architect',
    department: 'Systems Architecture',
    model: 'gemini-2.5-pro',
    accentHex: '#38bdf8', // Sky
    blazerHex: '#1e293b', // Slate navy
    hairHex: '#27201a',
    skinHex: '#e0b394',
    deskPos: [-6.4, 0, -2.1],
    deskRotY: Math.PI / 2,
    zoneLabel: 'West Wing · Bay A1',
    specialties: ['System Design', 'ADR Specs', 'API Contracts', 'Scalability'],
    branchName: 'feat/arch-spec',
    idleTask: 'Reviewing service boundary contracts & latency budgets',
  },
  {
    id: 'cipher',
    name: 'Cipher',
    title: 'Staff Engineer',
    department: 'Core Engineering',
    model: 'claude-sonnet-4',
    accentHex: '#6366f1', // Indigo
    blazerHex: '#18181b', // Charcoal
    hairHex: '#141316',
    skinHex: '#c68b67',
    deskPos: [-6.4, 0, 1.5],
    deskRotY: Math.PI / 2,
    zoneLabel: 'West Wing · Bay A2',
    specialties: ['TypeScript', 'Three.js', 'Refactoring', 'Unit Testing'],
    branchName: 'feat/core-runtime',
    idleTask: 'Profiling WebGL draw calls and shader compilation times',
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    title: 'Security & QA Auditor',
    department: 'Trust & Verification',
    model: 'gpt-4.1-mini',
    accentHex: '#f59e0b', // Amber
    blazerHex: '#27272a', // Graphite
    hairHex: '#4a3525',
    skinHex: '#d9a484',
    deskPos: [-6.4, 0, 5.1],
    deskRotY: Math.PI / 2,
    zoneLabel: 'West Wing · Bay A3',
    specialties: ['Threat Modeling', 'E2E Verification', 'OWASP Audits', 'HITL Gates'],
    branchName: 'sec/policy-audit',
    idleTask: 'Monitoring runtime guardrails and policy compliance checks',
  },
  {
    id: 'nova',
    name: 'Nova',
    title: 'Product Strategist',
    department: 'Product Intelligence',
    model: 'gemini-2.5-flash',
    accentHex: '#ec4899', // Rose
    blazerHex: '#312e81', // Deep indigo jacket
    hairHex: '#1f1614',
    skinHex: '#e7bea3',
    deskPos: [6.4, 0, -2.1],
    deskRotY: -Math.PI / 2,
    zoneLabel: 'East Wing · Bay B1',
    specialties: ['PRD Authoring', 'RICE Scoring', 'User Synthesis', 'Roadmapping'],
    branchName: 'plan/q1-roadmap',
    idleTask: 'Synthesizing customer telemetry into prioritized sprint issues',
  },
  {
    id: 'relay',
    name: 'Relay',
    title: 'DevOps & Release Lead',
    department: 'Platform Infrastructure',
    model: 'claude-haiku-4',
    accentHex: '#10b981', // Emerald
    blazerHex: '#1e3a34', // Forest charcoal
    hairHex: '#3b2c20',
    skinHex: '#a56e4d',
    deskPos: [6.4, 0, 1.5],
    deskRotY: -Math.PI / 2,
    zoneLabel: 'East Wing · Bay B2',
    specialties: ['CI/CD Pipelines', 'Vercel Edge', 'Canary Rollouts', 'Observability'],
    branchName: 'ops/edge-deploy',
    idleTask: 'Watching CDN edge health, bundle budgets, and build queues',
  },
  {
    id: 'muse',
    name: 'Muse',
    title: 'UX & Docs Specialist',
    department: 'Design Systems',
    model: 'gemini-2.5-flash',
    accentHex: '#a855f7', // Violet
    blazerHex: '#3b2f4a', // Plum charcoal
    hairHex: '#593723',
    skinHex: '#ecc9b2',
    deskPos: [6.4, 0, 5.1],
    deskRotY: -Math.PI / 2,
    zoneLabel: 'East Wing · Bay B3',
    specialties: ['UI Polish', 'Accessibility', 'Technical Writing', 'Design Tokens'],
    branchName: 'docs/architecture-guide',
    idleTask: 'Updating technical glossary, typography scale, and HUD contrast',
  },
];

export const AGENT_ORDER: AgentId[] = AGENT_BLUEPRINTS.map((b) => b.id);

export const MODEL_PRICING_PER_1M: Record<
  string,
  { input: number; output: number; cached: number }
> = {
  'gemini-2.5-pro': { input: 1.25, output: 10.0, cached: 0.31 },
  'gemini-2.5-flash': { input: 0.3, output: 2.5, cached: 0.075 },
  'claude-sonnet-4': { input: 3.0, output: 15.0, cached: 0.3 },
  'claude-haiku-4': { input: 0.8, output: 4.0, cached: 0.08 },
  'gpt-4.1-mini': { input: 0.4, output: 1.6, cached: 0.1 },
};

export function calculateCostUsd(
  model: string,
  promptTokens: number,
  completionTokens: number,
  cachedTokens: number
): number {
  const rate = MODEL_PRICING_PER_1M[model] ?? { input: 1.0, output: 3.0, cached: 0.25 };
  const cost =
    (promptTokens * rate.input +
      completionTokens * rate.output +
      cachedTokens * rate.cached) /
    1_000_000;
  return Number(cost.toFixed(6));
}

export function createInitialAgents(now = Date.now()): Record<AgentId, AgentState> {
  const map = {} as Record<AgentId, AgentState>;
  for (const bp of AGENT_BLUEPRINTS) {
    map[bp.id] = {
      ...bp,
      status: 'idle',
      currentTask: bp.idleTask,
      currentTool: 'Standby',
      progress: 0,
      logs: [
        {
          id: `${bp.id}-boot-1`,
          timestamp: now - 45_000,
          level: 'system',
          text: `${bp.name} (${bp.title}) connected to Holo-Core bus`,
        },
        {
          id: `${bp.id}-boot-2`,
          timestamp: now - 20_000,
          level: 'info',
          text: `Workspace ready on branch ${bp.branchName} · model=${bp.model}`,
        },
      ],
      pendingApproval: null,
      metrics: {
        promptTokens: 1200 + bp.id.length * 420,
        completionTokens: 480 + bp.id.length * 160,
        cachedTokens: 3200 + bp.id.length * 510,
        costUsd: calculateCostUsd(
          bp.model,
          1200 + bp.id.length * 420,
          480 + bp.id.length * 160,
          3200 + bp.id.length * 510
        ),
        tasksCompleted: 1,
        toolCalls: 4,
        avgLatencyMs: 680 + bp.id.length * 90,
      },
      activeBeamTarget: null,
      energyLevel: 0.9,
      lastUpdatedAt: now,
      prNumber: null,
    };
  }
  return map;
}
