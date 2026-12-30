import type {
  ActiveMission,
  AgentId,
  AgentState,
  BoardIssue,
  BoardStatus,
  BoardroomMeeting,
  DataBeamEvent,
  LogEntry,
  MeetingPattern,
  MissionTemplate,
  SimulationSnapshot,
  TelemetryPoint,
} from './types';
import { AGENT_ORDER, calculateCostUsd, createInitialAgents } from './roster';
import { generateMeetingScript } from './scenarios';
import { createInitialBoardIssues } from '../data/initialBoard';
import { soundEngine } from '../audio/sound';

type Listener = (snapshot: SimulationSnapshot) => void;

const MAX_LOGS_PER_AGENT = 60;
const MAX_TELEMETRY_POINTS = 28;
const MAX_EVENT_FEED = 18;
const MAX_BEAMS = 12;

export class CorporateSimulationEngine {
  private agents: Record<AgentId, AgentState>;
  private activeMission: ActiveMission | null = null;
  private missionHistory: SimulationSnapshot['missionHistory'] = [];
  private issues: BoardIssue[];
  private meeting: BoardroomMeeting | null = null;
  private recentBeams: DataBeamEvent[] = [];
  private telemetryHistory: TelemetryPoint[] = [];
  private eventFeed: SimulationSnapshot['eventFeed'] = [];
  private listeners = new Set<Listener>();

  private stepElapsedMs = 0;
  private stepLogCursor = 0;
  private meetingTimerMs = 0;
  private meetingTurnCursor = 0;
  private pendingMeetingTurns: NonNullable<BoardroomMeeting['turns']> = [];
  private pendingMeetingArtifact = '';
  private telemetryAccumMs = 0;
  private idleAmbientMs = 0;
  private counter = 0;

  constructor(now = Date.now()) {
    this.agents = createInitialAgents(now);
    this.issues = createInitialBoardIssues(now);
    this.pushEvent('Holo-Core', 'TheAgent Corporate headquarters online. Ready for missions.', 'info');
    // Seed a sleek initial telemetry baseline so charts look alive immediately
    for (let i = 10; i >= 1; i--) {
      this.telemetryHistory.push({
        ts: now - i * 4000,
        tokensPerSec: 120 + Math.round(Math.sin(i * 0.8) * 55 + i * 8),
        costUsd: this.getTotalCostUsd(),
        activeAgents: 1 + (i % 2),
      });
    }
  }

  private nextId(prefix: string): string {
    this.counter += 1;
    return `${prefix}-${this.counter}`;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private getTotalTokens(): number {
    return AGENT_ORDER.reduce((sum, id) => {
      const m = this.agents[id].metrics;
      return sum + m.promptTokens + m.completionTokens + m.cachedTokens;
    }, 0);
  }

  private getTotalCostUsd(): number {
    const total = AGENT_ORDER.reduce((sum, id) => sum + this.agents[id].metrics.costUsd, 0);
    return Number(total.toFixed(5));
  }

  public getSnapshot(): SimulationSnapshot {
    const agentsCopy = {} as Record<AgentId, AgentState>;
    let needsAttentionCount = 0;
    let totalTasksCompleted = 0;

    for (const id of AGENT_ORDER) {
      const a = this.agents[id];
      if (a.status === 'waiting_approval') needsAttentionCount += 1;
      totalTasksCompleted += a.metrics.tasksCompleted;
      agentsCopy[id] = {
        ...a,
        metrics: { ...a.metrics },
        logs: [...a.logs],
        pendingApproval: a.pendingApproval ? { ...a.pendingApproval } : null,
      };
    }

    return {
      agents: agentsCopy,
      activeMission: this.activeMission
        ? { ...this.activeMission, steps: this.activeMission.steps }
        : null,
      missionHistory: [...this.missionHistory],
      issues: this.issues.map((i) => ({ ...i })),
      meeting: this.meeting ? { ...this.meeting, turns: [...this.meeting.turns] } : null,
      recentBeams: [...this.recentBeams],
      telemetryHistory: [...this.telemetryHistory],
      totalTokens: this.getTotalTokens(),
      totalCostUsd: this.getTotalCostUsd(),
      totalTasksCompleted,
      needsAttentionCount,
      eventFeed: [...this.eventFeed],
    };
  }

  private appendLog(
    agentId: AgentId,
    level: LogEntry['level'],
    text: string,
    detail?: string,
    now = Date.now()
  ): void {
    const agent = this.agents[agentId];
    agent.logs.push({
      id: this.nextId('log'),
      timestamp: now,
      level,
      text,
      detail,
    });
    if (agent.logs.length > MAX_LOGS_PER_AGENT) {
      agent.logs.splice(0, agent.logs.length - MAX_LOGS_PER_AGENT);
    }
    agent.lastUpdatedAt = now;
  }

  private pushEvent(actor: string, message: string, tone: 'info' | 'warn' | 'success', now = Date.now()): void {
    this.eventFeed.unshift({
      id: this.nextId('evt'),
      timestamp: now,
      actor,
      message,
      tone,
    });
    if (this.eventFeed.length > MAX_EVENT_FEED) {
      this.eventFeed.length = MAX_EVENT_FEED;
    }
  }

  public spawnBeam(
    from: AgentId | 'core',
    to: AgentId | 'core',
    label: string,
    colorHex?: string,
    now = Date.now()
  ): void {
    const sourceColor =
      colorHex ??
      (from === 'core' ? '#38bdf8' : this.agents[from].accentHex);
    this.recentBeams.push({
      id: this.nextId('beam'),
      from,
      to,
      colorHex: sourceColor,
      startedAt: now,
      durationMs: 2400,
      label,
    });
    if (this.recentBeams.length > MAX_BEAMS) {
      this.recentBeams.splice(0, this.recentBeams.length - MAX_BEAMS);
    }
  }

  public startMission(
    template: MissionTemplate,
    mode: 'simulation' | 'gemini' = 'simulation',
    customPrompt?: string,
    now = Date.now()
  ): void {
    if (template.steps.length === 0) return;

    // Reset agents cleanly to idle before kicking off
    for (const id of AGENT_ORDER) {
      const a = this.agents[id];
      a.status = 'idle';
      a.progress = 0;
      a.pendingApproval = null;
      a.activeBeamTarget = null;
    }

    this.activeMission = {
      id: this.nextId('mission'),
      templateId: template.id,
      title: template.title,
      prompt: customPrompt ?? template.summary,
      mode,
      status: 'running',
      startedAt: now,
      completedAt: null,
      currentStepIndex: 0,
      totalSteps: template.steps.length,
      steps: template.steps,
      summary: template.summary,
    };

    this.stepElapsedMs = 0;
    this.stepLogCursor = 0;
    this.activateStep(0, now);
    this.pushEvent('Mission Control', `Started "${template.title}" (${mode.toUpperCase()})`, 'info', now);
    this.emit();
  }

  private activateStep(index: number, now: number): void {
    if (!this.activeMission) return;
    const step = this.activeMission.steps[index];
    if (!step) return;

    const agent = this.agents[step.agentId];
    agent.status = 'working';
    agent.currentTask = step.title;
    agent.currentTool = step.toolLabel;
    agent.progress = 8;
    agent.activeBeamTarget = 'core';
    agent.metrics.toolCalls += 1;

    if (step.handoffFrom) {
      this.spawnBeam(step.handoffFrom, step.agentId, step.toolLabel, undefined, now);
      if (step.handoffFrom !== 'core') {
        this.agents[step.handoffFrom].activeBeamTarget = step.agentId;
      }
      soundEngine.playHandoff();
    } else {
      this.spawnBeam('core', step.agentId, step.toolLabel, agent.accentHex, now);
    }

    if (step.boardMove) {
      this.moveIssueInternal(step.boardMove.issueId, step.boardMove.toStatus, step.agentId, now);
    }

    this.appendLog(agent.id, 'system', `Phase ${index + 1}/${this.activeMission.totalSteps}: ${step.title}`, undefined, now);
    this.pushEvent(agent.name, step.title, 'info', now);
  }

  public approveRequest(agentId: AgentId, decision: 'approve' | 'reject', note?: string, now = Date.now()): void {
    const agent = this.agents[agentId];
    if (!agent.pendingApproval) return;

    const title = agent.pendingApproval.title;
    agent.pendingApproval = null;

    if (decision === 'approve') {
      this.appendLog(
        agentId,
        'success',
        `Human operator APPROVED: "${title}"${note ? ` — ${note}` : ''}`,
        undefined,
        now
      );
      this.pushEvent('Operator', `Approved ${agent.name}'s gate: ${title}`, 'success', now);
      soundEngine.playHandoff();

      if (this.activeMission && this.activeMission.status === 'paused_approval') {
        const currentStep = this.activeMission.steps[this.activeMission.currentStepIndex];
        agent.metrics.tasksCompleted += 1;
        this.addAgentTokens(agentId, currentStep.tokenDelta);
        agent.progress = 100;
        agent.status = 'done';
        agent.activeBeamTarget = null;
        this.advanceMissionStep(now);
      } else {
        agent.status = 'done';
        agent.progress = 100;
      }
    } else {
      this.appendLog(
        agentId,
        'warn',
        `Human operator REQUESTED CHANGES: "${title}"${note ? ` — ${note}` : ''}`,
        undefined,
        now
      );
      this.pushEvent('Operator', `Requested revisions from ${agent.name}`, 'warn', now);
      agent.status = 'thinking';
      agent.currentTool = 'revising.plan()';
      agent.progress = 35;
      if (this.activeMission && this.activeMission.status === 'paused_approval') {
        this.activeMission.status = 'running';
        this.stepElapsedMs = 0;
        // Re-run step without requiring approval twice
        const step = this.activeMission.steps[this.activeMission.currentStepIndex];
        step.requiresApproval = undefined;
      }
    }

    this.emit();
  }

  public sendDirectPrompt(agentId: AgentId, prompt: string, now = Date.now()): void {
    const clean = prompt.trim();
    if (!clean) return;
    const agent = this.agents[agentId];
    this.appendLog(agentId, 'info', `Operator > ${clean}`, undefined, now);
    this.spawnBeam('core', agentId, 'direct.prompt()', agent.accentHex, now);
    agent.status = 'working';
    agent.currentTask = clean.length > 52 ? `${clean.slice(0, 49)}...` : clean;
    agent.currentTool = 'reasoning()';
    agent.progress = 42;
    this.addAgentTokens(agentId, { prompt: 840, completion: 320, cached: 1200 });
    this.appendLog(
      agentId,
      'tool',
      `${agent.name} queued subtask on branch ${agent.branchName}`,
      undefined,
      now + 1
    );
    this.appendLog(
      agentId,
      'success',
      `Draft response ready. View telemetry or trigger a full Mission for multi-agent handoff.`,
      undefined,
      now + 2
    );
    this.pushEvent(agent.name, `Received direct directive: "${clean.slice(0, 40)}"`, 'info', now);
    soundEngine.playClick();
    this.emit();
  }

  public addBoardIssue(title: string, priority: BoardIssue['priority'], labels: string[], now = Date.now()): BoardIssue {
    const maxNum = this.issues.reduce((max, i) => Math.max(max, i.number), 100);
    const issue: BoardIssue = {
      id: `iss-${maxNum + 1}`,
      number: maxNum + 1,
      title: title.trim(),
      description: 'Created directly from TheAgent Corporate Kanban board.',
      status: 'backlog',
      priority,
      labels: labels.length > 0 ? labels : ['task'],
      assigneeId: null,
      updatedAt: now,
    };
    this.issues.unshift(issue);
    this.pushEvent('Kanban', `Created #${issue.number}: ${issue.title}`, 'info', now);
    this.emit();
    return issue;
  }

  public moveIssue(issueId: string, toStatus: BoardStatus, assigneeId?: AgentId | null, now = Date.now()): void {
    this.moveIssueInternal(issueId, toStatus, assigneeId, now);
    this.emit();
  }

  private moveIssueInternal(
    issueId: string,
    toStatus: BoardStatus,
    assigneeId?: AgentId | null,
    now = Date.now()
  ): void {
    const issue = this.issues.find((i) => i.id === issueId);
    if (!issue) return;
    issue.status = toStatus;
    if (assigneeId !== undefined) issue.assigneeId = assigneeId;
    issue.updatedAt = now;
  }

  public assignIssueToAgent(issueId: string, agentId: AgentId, now = Date.now()): void {
    const issue = this.issues.find((i) => i.id === issueId);
    if (!issue) return;
    issue.assigneeId = agentId;
    issue.status = 'in_progress';
    issue.updatedAt = now;

    const agent = this.agents[agentId];
    agent.status = 'working';
    agent.currentTask = `#${issue.number}: ${issue.title}`;
    agent.currentTool = 'issue.execute()';
    agent.progress = 28;
    agent.prNumber = issue.prNumber ?? null;
    this.spawnBeam('core', agentId, `issue #${issue.number}`, agent.accentHex, now);
    this.appendLog(agentId, 'tool', `Assigned issue #${issue.number}: ${issue.title}`, undefined, now);
    this.pushEvent(agent.name, `Picked up #${issue.number}: ${issue.title}`, 'info', now);
    soundEngine.playHandoff();
    this.emit();
  }

  public startMeeting(pattern: MeetingPattern, topic: string, now = Date.now()): void {
    const script = generateMeetingScript(pattern, topic);
    const participants = Array.from(new Set(script.turns.map((t) => t.agentId)));
    const totalRounds = script.turns.reduce((max, t) => Math.max(max, t.round), 1);

    this.meeting = {
      id: this.nextId('mtg'),
      pattern,
      topic: topic.trim() || 'Architecture of real-time 3D multi-agent observability',
      status: 'active',
      participants,
      currentRound: 1,
      totalRounds,
      turns: [],
      outputArtifact: '',
      startedAt: now,
      completedAt: null,
    };

    this.pendingMeetingTurns = script.turns;
    this.pendingMeetingArtifact = script.outputArtifact;
    this.meetingTurnCursor = 0;
    this.meetingTimerMs = 1800; // emit first turn immediately

    for (const id of participants) {
      if (this.agents[id].status === 'idle') {
        this.agents[id].status = 'collaborating';
        this.agents[id].currentTool = `boardroom.${pattern}()`;
      }
      this.spawnBeam(id, 'core', 'boardroom.join()', undefined, now);
    }
    this.pushEvent('Boardroom', `Convened ${pattern.replace('_', ' ')} on "${this.meeting.topic}"`, 'info', now);
    soundEngine.playHandoff();
    this.emit();
  }

  public clearMeeting(): void {
    if (this.meeting) {
      for (const id of this.meeting.participants) {
        if (this.agents[id].status === 'collaborating') {
          this.agents[id].status = 'idle';
          this.agents[id].currentTool = 'Standby';
        }
      }
    }
    this.meeting = null;
    this.pendingMeetingTurns = [];
    this.pendingMeetingArtifact = '';
    this.emit();
  }

  private addAgentTokens(
    agentId: AgentId,
    delta: { prompt: number; completion: number; cached: number }
  ): void {
    const agent = this.agents[agentId];
    agent.metrics.promptTokens += delta.prompt;
    agent.metrics.completionTokens += delta.completion;
    agent.metrics.cachedTokens += delta.cached;
    agent.metrics.costUsd = calculateCostUsd(
      agent.model,
      agent.metrics.promptTokens,
      agent.metrics.completionTokens,
      agent.metrics.cachedTokens
    );
  }

  private advanceMissionStep(now: number): void {
    if (!this.activeMission) return;
    const nextIdx = this.activeMission.currentStepIndex + 1;
    if (nextIdx >= this.activeMission.steps.length) {
      // Completed!
      this.activeMission.status = 'completed';
      this.activeMission.completedAt = now;
      this.missionHistory.unshift({
        id: this.activeMission.id,
        title: this.activeMission.title,
        mode: this.activeMission.mode,
        completedAt: now,
        totalTokens: this.getTotalTokens(),
        totalCostUsd: this.getTotalCostUsd(),
      });
      for (const id of AGENT_ORDER) {
        const a = this.agents[id];
        if (a.status !== 'waiting_approval') {
          a.status = 'done';
          a.progress = 100;
          a.activeBeamTarget = null;
        }
      }
      this.pushEvent('Mission Control', `Mission shipped: "${this.activeMission.title}"`, 'success', now);
      soundEngine.playMissionComplete();
      return;
    }

    this.activeMission.currentStepIndex = nextIdx;
    this.activeMission.status = 'running';
    this.stepElapsedMs = 0;
    this.stepLogCursor = 0;
    this.activateStep(nextIdx, now);
  }

  public tick(deltaMs: number, now = Date.now()): void {
    let dirty = false;

    // Clean expired beams
    const beforeBeams = this.recentBeams.length;
    this.recentBeams = this.recentBeams.filter((b) => now - b.startedAt < b.durationMs);
    if (this.recentBeams.length !== beforeBeams) dirty = true;

    // Advance active mission
    if (this.activeMission && this.activeMission.status === 'running') {
      const step = this.activeMission.steps[this.activeMission.currentStepIndex];
      if (step) {
        const agent = this.agents[step.agentId];
        this.stepElapsedMs += deltaMs;
        const pct = Math.min(96, Math.round((this.stepElapsedMs / step.durationMs) * 100));
        if (pct !== agent.progress) {
          agent.progress = pct;
          dirty = true;
        }

        // Stream logs progressively
        const expectedLogs = Math.floor(
          (this.stepElapsedMs / step.durationMs) * (step.logs.length + 0.35)
        );
        while (this.stepLogCursor < Math.min(expectedLogs, step.logs.length)) {
          const entry = step.logs[this.stepLogCursor];
          this.appendLog(agent.id, entry.level, entry.text, entry.detail, now);
          this.stepLogCursor += 1;
          dirty = true;
        }

        if (this.stepElapsedMs >= step.durationMs) {
          // Ensure all step logs flushed
          while (this.stepLogCursor < step.logs.length) {
            const entry = step.logs[this.stepLogCursor];
            this.appendLog(agent.id, entry.level, entry.text, entry.detail, now);
            this.stepLogCursor += 1;
          }

          if (step.requiresApproval) {
            agent.status = 'waiting_approval';
            agent.currentTool = 'awaiting_human()';
            agent.pendingApproval = {
              id: this.nextId('appr'),
              agentId: agent.id,
              ...step.requiresApproval,
              createdAt: now,
            };
            this.activeMission.status = 'paused_approval';
            this.pushEvent(agent.name, `NEEDS APPROVAL: ${step.requiresApproval.title}`, 'warn', now);
            soundEngine.playApprovalNeeded();
          } else {
            this.addAgentTokens(agent.id, step.tokenDelta);
            agent.metrics.tasksCompleted += 1;
            agent.progress = 100;
            agent.status = 'done';
            agent.activeBeamTarget = null;
            this.advanceMissionStep(now);
          }
          dirty = true;
        }
      }
    } else {
      // Subtle ambient pulse beams so the corporate office feels alive even at rest
      this.idleAmbientMs += deltaMs;
      if (this.idleAmbientMs >= 4200) {
        this.idleAmbientMs = 0;
        const idx = Math.floor(now / 1000) % AGENT_ORDER.length;
        const a = AGENT_ORDER[idx];
        const b = AGENT_ORDER[(idx + 2) % AGENT_ORDER.length];
        if (this.activeMission?.status !== 'paused_approval') {
          this.spawnBeam(a, 'core', 'heartbeat', undefined, now);
          this.spawnBeam('core', b, 'sync', undefined, now);
          dirty = true;
        }
      }
    }

    // Advance boardroom meeting turns
    if (this.meeting && this.meeting.status === 'active') {
      this.meetingTimerMs += deltaMs;
      if (this.meetingTimerMs >= 2100 && this.meetingTurnCursor < this.pendingMeetingTurns.length) {
        this.meetingTimerMs = 0;
        const turn = this.pendingMeetingTurns[this.meetingTurnCursor];
        this.meeting.turns.push({ ...turn, timestamp: now });
        this.meeting.currentRound = turn.round;
        this.spawnBeam(turn.agentId, 'core', `round ${turn.round}`, undefined, now);
        this.appendLog(turn.agentId, 'info', `[Boardroom · ${turn.stance}] ${turn.content}`, undefined, now);
        this.meetingTurnCursor += 1;

        if (this.meetingTurnCursor >= this.pendingMeetingTurns.length) {
          this.meeting.status = 'completed';
          this.meeting.completedAt = now;
          this.meeting.outputArtifact = this.pendingMeetingArtifact;
          for (const id of this.meeting.participants) {
            if (this.agents[id].status === 'collaborating') {
              this.agents[id].status = 'idle';
              this.agents[id].currentTool = 'Standby';
            }
          }
          this.pushEvent('Boardroom', `Consensus reached: "${this.meeting.topic}"`, 'success', now);
          soundEngine.playMissionComplete();
        }
        dirty = true;
      }
    }

    // Sample telemetry every 3 seconds
    this.telemetryAccumMs += deltaMs;
    if (this.telemetryAccumMs >= 3000) {
      this.telemetryAccumMs = 0;
      const activeCount = AGENT_ORDER.filter((id) =>
        ['working', 'thinking', 'collaborating'].includes(this.agents[id].status)
      ).length;
      const tps =
        activeCount > 0
          ? 240 + activeCount * 145 + Math.round(Math.random() * 90)
          : 48 + Math.round(Math.random() * 35);
      this.telemetryHistory.push({
        ts: now,
        tokensPerSec: tps,
        costUsd: this.getTotalCostUsd(),
        activeAgents: activeCount,
      });
      if (this.telemetryHistory.length > MAX_TELEMETRY_POINTS) {
        this.telemetryHistory.shift();
      }
      dirty = true;
    }

    if (dirty) {
      this.emit();
    }
  }
}
