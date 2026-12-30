export type AgentStatus =
  | 'idle'
  | 'thinking'
  | 'working'
  | 'waiting_approval'
  | 'collaborating'
  | 'done'
  | 'error';

export type AgentId = 'atlas' | 'cipher' | 'sentinel' | 'nova' | 'relay' | 'muse';

export type TimeOfDayPreset = 'dawn' | 'day' | 'golden' | 'dusk' | 'night';

export type GraphicsQuality = 'ultra' | 'high' | 'balanced';

export type CameraZoneId =
  | 'overview'
  | 'engineering'
  | 'atrium'
  | 'boardroom'
  | 'servers'
  | 'lounge'
  | 'walk';

export interface LogEntry {
  id: string;
  timestamp: number;
  level: 'info' | 'tool' | 'diff' | 'warn' | 'approval' | 'success' | 'system';
  text: string;
  detail?: string;
}

export interface ApprovalRequest {
  id: string;
  agentId: AgentId;
  title: string;
  reason: string;
  commandOrAction: string;
  riskLevel: 'low' | 'medium' | 'high';
  createdAt: number;
}

export interface AgentMetrics {
  promptTokens: number;
  completionTokens: number;
  cachedTokens: number;
  costUsd: number;
  tasksCompleted: number;
  toolCalls: number;
  avgLatencyMs: number;
}

export interface AgentState {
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
  status: AgentStatus;
  currentTask: string;
  currentTool: string;
  progress: number; // 0..100
  logs: LogEntry[];
  pendingApproval: ApprovalRequest | null;
  metrics: AgentMetrics;
  activeBeamTarget: AgentId | 'core' | null;
  energyLevel: number;
  lastUpdatedAt: number;
  branchName: string;
  prNumber: number | null;
}

export interface MissionStep {
  id: string;
  agentId: AgentId;
  handoffFrom?: AgentId | 'core';
  title: string;
  toolLabel: string;
  durationMs: number;
  requiresApproval?: {
    title: string;
    reason: string;
    commandOrAction: string;
    riskLevel: 'low' | 'medium' | 'high';
  };
  logs: Array<{
    level: LogEntry['level'];
    text: string;
    detail?: string;
  }>;
  tokenDelta: {
    prompt: number;
    completion: number;
    cached: number;
  };
  boardMove?: {
    issueId: string;
    toStatus: BoardStatus;
  };
}

export interface MissionTemplate {
  id: string;
  title: string;
  subtitle: string;
  category: 'feature' | 'security' | 'architecture' | 'incident';
  estimatedSteps: number;
  summary: string;
  steps: MissionStep[];
}

export interface ActiveMission {
  id: string;
  templateId: string;
  title: string;
  prompt: string;
  mode: 'simulation' | 'gemini';
  status: 'running' | 'paused_approval' | 'completed';
  startedAt: number;
  completedAt: number | null;
  currentStepIndex: number;
  totalSteps: number;
  steps: MissionStep[];
  summary: string;
}

export type BoardStatus = 'backlog' | 'in_progress' | 'in_review' | 'done';

export interface BoardIssue {
  id: string;
  number: number;
  title: string;
  description: string;
  status: BoardStatus;
  priority: 'critical' | 'high' | 'medium' | 'low';
  labels: string[];
  assigneeId: AgentId | null;
  prNumber?: number;
  diffStat?: { added: number; removed: number; files: number };
  ciStatus?: 'passing' | 'pending' | 'failing';
  updatedAt: number;
}

export type MeetingPattern = 'debate' | 'lead_team' | 'red_blue' | 'review_panel';

export interface MeetingTurn {
  id: string;
  round: number;
  agentId: AgentId;
  roleLabel: string;
  stance: 'proposal' | 'critique' | 'defense' | 'decision' | 'finding';
  content: string;
  timestamp: number;
}

export interface BoardroomMeeting {
  id: string;
  pattern: MeetingPattern;
  topic: string;
  status: 'idle' | 'active' | 'completed';
  participants: AgentId[];
  currentRound: number;
  totalRounds: number;
  turns: MeetingTurn[];
  outputArtifact: string;
  startedAt: number;
  completedAt: number | null;
}

export interface DataBeamEvent {
  id: string;
  from: AgentId | 'core';
  to: AgentId | 'core';
  colorHex: string;
  startedAt: number;
  durationMs: number;
  label: string;
}

export interface TelemetryPoint {
  ts: number;
  tokensPerSec: number;
  costUsd: number;
  activeAgents: number;
}

export interface SimulationSnapshot {
  agents: Record<AgentId, AgentState>;
  activeMission: ActiveMission | null;
  missionHistory: Array<{
    id: string;
    title: string;
    mode: 'simulation' | 'gemini';
    completedAt: number;
    totalTokens: number;
    totalCostUsd: number;
  }>;
  issues: BoardIssue[];
  meeting: BoardroomMeeting | null;
  recentBeams: DataBeamEvent[];
  telemetryHistory: TelemetryPoint[];
  totalTokens: number;
  totalCostUsd: number;
  totalTasksCompleted: number;
  needsAttentionCount: number;
  eventFeed: Array<{
    id: string;
    timestamp: number;
    actor: string;
    message: string;
    tone: 'info' | 'warn' | 'success';
  }>;
}
