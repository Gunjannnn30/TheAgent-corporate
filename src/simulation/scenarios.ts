import type { AgentId, MeetingPattern, MeetingTurn, MissionTemplate } from './types';

export const MISSION_TEMPLATES: MissionTemplate[] = [
  {
    id: 'realtime-auth-rollout',
    title: 'Add two-step login to the customer portal',
    subtitle: 'A full feature, from first sketch to live, with a security check that needs a person',
    category: 'feature',
    estimatedSteps: 6,
    summary:
      'All six agents: agree what to build, design it, write it, check it for security holes, write the docs, then release it to a small slice of traffic first.',
    steps: [
      {
        id: 'step-nova-prd',
        agentId: 'nova',
        handoffFrom: 'core',
        title: 'Agree what done means for sign-in and permissions',
        toolLabel: 'spec.author()',
        durationMs: 3600,
        logs: [
          { level: 'info', text: 'Synthesizing 14 enterprise SSO support tickets...' },
          { level: 'tool', text: 'product.write_prd("zero-trust-rbac-v2.md")' },
          { level: 'success', text: 'Published 6 acceptance criteria + rollback SLA (< 90s)' },
        ],
        tokenDelta: { prompt: 3400, completion: 1180, cached: 6200 },
        boardMove: { issueId: 'iss-101', toStatus: 'in_progress' },
      },
      {
        id: 'step-atlas-arch',
        agentId: 'atlas',
        handoffFrom: 'nova',
        title: 'Design how sign-in tokens and passkeys fit together',
        toolLabel: 'arch.design()',
        durationMs: 3900,
        logs: [
          { level: 'info', text: 'Evaluating Ed25519 asymmetric key rotation across edge PoPs' },
          { level: 'tool', text: 'diagram.emit("docs/adr-014-zero-trust-auth.md")' },
          { level: 'diff', text: '+ Token TTL: 15m access / 7d rotating refresh (HttpOnly, SameSite=Lax)' },
          { level: 'success', text: 'Architecture contract approved internally; handing off to Cipher' },
        ],
        tokenDelta: { prompt: 5800, completion: 1940, cached: 9800 },
      },
      {
        id: 'step-cipher-code',
        agentId: 'cipher',
        handoffFrom: 'atlas',
        title: 'Write the code that checks every request',
        toolLabel: 'code.patch()',
        durationMs: 4400,
        logs: [
          { level: 'tool', text: 'git checkout -b feat/zero-trust-rbac' },
          { level: 'diff', text: 'src/auth/verifyToken.ts  | +142 -28' },
          { level: 'diff', text: 'src/auth/rbacMatrix.ts   | +89  -0' },
          { level: 'tool', text: 'vitest run tests/auth.spec.ts -> 24/24 passed (412ms)' },
          { level: 'success', text: 'PR #48 opened with clean typecheck and zero lint warnings' },
        ],
        tokenDelta: { prompt: 7200, completion: 2850, cached: 14100 },
        boardMove: { issueId: 'iss-101', toStatus: 'in_review' },
      },
      {
        id: 'step-sentinel-gate',
        agentId: 'sentinel',
        handoffFrom: 'cipher',
        title: 'Look for ways around the login, then ask a person to sign off',
        toolLabel: 'sec.audit()',
        durationMs: 3800,
        requiresApproval: {
          title: 'Approve the new sign-in rules before they go live',
          reason:
            'The security check found no critical holes and no way around the login. Because this changes how every request is verified, a person has to sign off before it ships.',
          commandOrAction: 'policy.promote --env=production --strict-csrf --ttl=900s',
          riskLevel: 'high',
        },
        logs: [
          { level: 'tool', text: 'security.fuzz("replay, alg=none, clock-skew, tenant-escape")' },
          { level: 'info', text: 'Verified WebAuthn origin binding & rate limiter (10 req / 5m)' },
          { level: 'approval', text: 'Paused at Human-in-the-Loop Gate awaiting operator approval' },
        ],
        tokenDelta: { prompt: 4600, completion: 1210, cached: 8400 },
      },
      {
        id: 'step-muse-docs',
        agentId: 'muse',
        handoffFrom: 'sentinel',
        title: 'Update the docs and the error messages people will see',
        toolLabel: 'docs.publish()',
        durationMs: 3400,
        logs: [
          { level: 'tool', text: 'docs.update("security-glossary.md", "auth-flow.md")' },
          { level: 'info', text: 'Checked WCAG AA contrast on auth modal (ratio 8.4:1)' },
          { level: 'success', text: 'Developer migration guide & FAQ updated' },
        ],
        tokenDelta: { prompt: 2900, completion: 1060, cached: 5400 },
      },
      {
        id: 'step-relay-ship',
        agentId: 'relay',
        handoffFrom: 'muse',
        title: 'Release to a small slice of traffic and check it holds',
        toolLabel: 'deploy.canary()',
        durationMs: 3700,
        logs: [
          { level: 'tool', text: 'vercel deploy --prod --target=edge-global' },
          { level: 'info', text: 'Canary 10% -> p95 latency 42ms, error rate 0.00%' },
          { level: 'info', text: 'Promoting traffic 100% across 18 edge regions...' },
          { level: 'success', text: 'Mission shipped. Live telemetry nominal.' },
        ],
        tokenDelta: { prompt: 2200, completion: 760, cached: 4100 },
        boardMove: { issueId: 'iss-101', toStatus: 'done' },
      },
    ],
  },
  {
    id: 'gpu-shader-optimization',
    title: 'Make the 3D office run smoothly',
    subtitle: 'Fewer, cheaper draw calls so the scene holds its frame rate',
    category: 'architecture',
    estimatedSteps: 5,
    summary:
      'Measures what is slow in the 3D scene, draws repeated objects in batches, tunes the glow around lights, and checks the frame rate holds.',
    steps: [
      {
        id: 'gpu-atlas',
        agentId: 'atlas',
        handoffFrom: 'core',
        title: 'Measure what the scene draws every frame',
        toolLabel: 'gpu.profile()',
        durationMs: 3500,
        logs: [
          { level: 'info', text: 'Measured baseline: 118 draw calls, 240k triangles, 12.1ms GPU' },
          { level: 'tool', text: 'trace.renderGraph("shadow -> opaque -> transparent -> bloom")' },
          { level: 'success', text: 'Identified 44 duplicate skyline & slat draw calls for instancing' },
        ],
        tokenDelta: { prompt: 4100, completion: 1100, cached: 7300 },
        boardMove: { issueId: 'iss-102', toStatus: 'in_progress' },
      },
      {
        id: 'gpu-cipher',
        agentId: 'cipher',
        handoffFrom: 'atlas',
        title: 'Draw repeated objects in one batch',
        toolLabel: 'webgl.optimize()',
        durationMs: 4200,
        logs: [
          { level: 'diff', text: 'src/scene/architecture.ts | converted 36 oak slats -> 1 InstancedMesh' },
          { level: 'diff', text: 'src/scene/sky.ts          | batched 64 towers -> 1 InstancedMesh' },
          { level: 'info', text: 'Clamped renderer DPR to 2.0 & enabled PMREM reflection cache' },
          { level: 'success', text: 'Draw calls reduced from 118 -> 52 (-56% overhead)' },
        ],
        tokenDelta: { prompt: 6400, completion: 2150, cached: 12200 },
        boardMove: { issueId: 'iss-102', toStatus: 'in_review' },
      },
      {
        id: 'gpu-muse',
        agentId: 'muse',
        handoffFrom: 'cipher',
        title: 'Tune brightness and the glow around lights',
        toolLabel: 'shader.grade()',
        durationMs: 3400,
        logs: [
          { level: 'tool', text: 'bloom.tune(threshold=0.92, strength=0.32, radius=0.45)' },
          { level: 'info', text: 'Verified daylight glare eliminated; night emissives glow cleanly' },
          { level: 'success', text: 'Visual finish gate passed across Dawn, Day, Golden & Night' },
        ],
        tokenDelta: { prompt: 3100, completion: 920, cached: 4800 },
      },
      {
        id: 'gpu-sentinel',
        agentId: 'sentinel',
        handoffFrom: 'muse',
        title: 'Check the page recovers if the graphics card drops',
        toolLabel: 'qa.webgl()',
        durationMs: 3500,
        requiresApproval: {
          title: 'Approve the new default picture quality',
          reason:
            'Tested on a software renderer and on phone graphics. Suggest defaulting to High, dropping to Balanced automatically when frames start taking too long.',
          commandOrAction: 'config.set graphics.defaultPreset=high graphics.autoFallback=true',
          riskLevel: 'low',
        },
        logs: [
          { level: 'tool', text: 'qa.simulate("webglcontextlost -> restore")' },
          { level: 'success', text: 'Renderer gracefully restored with zero memory leaks' },
        ],
        tokenDelta: { prompt: 2600, completion: 780, cached: 4200 },
      },
      {
        id: 'gpu-relay',
        agentId: 'relay',
        handoffFrom: 'sentinel',
        title: 'Check the download size and publish the build',
        toolLabel: 'bundle.ship()',
        durationMs: 3200,
        logs: [
          { level: 'info', text: 'Manual chunks split: three.js isolated for long-term CDN cache' },
          { level: 'success', text: 'Build verified and deployed. Lighthouse perf: 98' },
        ],
        tokenDelta: { prompt: 1800, completion: 620, cached: 3100 },
        boardMove: { issueId: 'iss-102', toStatus: 'done' },
      },
    ],
  },
  {
    id: 'prompt-injection-incident',
    title: 'Stop a hidden instruction reaching the AI tools',
    subtitle: 'Find it, contain it, patch it, write it up',
    category: 'security',
    estimatedSteps: 5,
    summary:
      'Someone hides an instruction inside a tool description the agents trust. The team isolates it, adds a guard, patches the gap and writes up what happened.',
    steps: [
      {
        id: 'sec-sentinel-detect',
        agentId: 'sentinel',
        handoffFrom: 'core',
        title: 'Find and isolate the hidden instruction',
        toolLabel: 'siem.triage()',
        durationMs: 3400,
        logs: [
          { level: 'warn', text: 'Anomaly score 0.94 on external tool schema description' },
          { level: 'tool', text: 'quarantine.tool("external-search-v3")' },
          { level: 'success', text: 'Payload isolated; zero secrets exfiltrated' },
        ],
        tokenDelta: { prompt: 3800, completion: 1120, cached: 6100 },
        boardMove: { issueId: 'iss-103', toStatus: 'in_progress' },
      },
      {
        id: 'sec-atlas-design',
        agentId: 'atlas',
        handoffFrom: 'sentinel',
        title: 'Write a rule that blocks it next time',
        toolLabel: 'policy.spec()',
        durationMs: 3600,
        logs: [
          { level: 'info', text: 'Enforcing deterministic allowlist + schema integrity hash' },
          { level: 'diff', text: '+ Reject hidden instructions in markdown tool docs before LLM context' },
          { level: 'success', text: 'Fail-closed rule specification ready' },
        ],
        tokenDelta: { prompt: 4600, completion: 1480, cached: 7900 },
      },
      {
        id: 'sec-cipher-patch',
        agentId: 'cipher',
        handoffFrom: 'atlas',
        title: 'Patch the check and add tests for it',
        toolLabel: 'code.harden()',
        durationMs: 4000,
        logs: [
          { level: 'tool', text: 'patch src/security/mcpSanitizer.ts' },
          { level: 'tool', text: 'vitest run tests/injection.spec.ts -> 38/38 blocked' },
          { level: 'success', text: 'Guardrail verified across 38 adversarial prompt vectors' },
        ],
        tokenDelta: { prompt: 5400, completion: 1860, cached: 9200 },
        boardMove: { issueId: 'iss-103', toStatus: 'in_review' },
      },
      {
        id: 'sec-relay-approve',
        agentId: 'relay',
        handoffFrom: 'cipher',
        title: 'Replace the exposed keys and deploy the block',
        toolLabel: 'ops.rotate()',
        durationMs: 3300,
        requiresApproval: {
          title: 'Approve replacing the keys before it goes live',
          reason:
            'Replacing the signing keys reconnects the running agents for about two seconds.',
          commandOrAction: 'gateway.rotate-keys --grace-window=30s --enforce-strict-schema',
          riskLevel: 'medium',
        },
        logs: [
          { level: 'warn', text: 'Prepared key rotation manifest with 30s dual-key overlap' },
          { level: 'approval', text: 'Waiting for operator confirmation before rotating keys' },
        ],
        tokenDelta: { prompt: 2300, completion: 720, cached: 3600 },
      },
      {
        id: 'sec-muse-postmortem',
        agentId: 'muse',
        handoffFrom: 'relay',
        title: 'Write up what happened and what changes',
        toolLabel: 'docs.incident()',
        durationMs: 3100,
        logs: [
          { level: 'success', text: 'Published docs/postmortem-mcp-guardrail.md + preventive playbook' },
        ],
        tokenDelta: { prompt: 2500, completion: 980, cached: 4100 },
        boardMove: { issueId: 'iss-103', toStatus: 'done' },
      },
    ],
  },
];

export function buildCustomMission(prompt: string): MissionTemplate {
  const clean = prompt.trim() || 'Build and verify a new corporate AI capability';
  return {
    id: `custom-${Date.now()}`,
    title: clean.length > 48 ? `${clean.slice(0, 45)}...` : clean,
    subtitle: 'Your own job, run by the whole team',
    category: 'feature',
    estimatedSteps: 5,
    summary: `The whole team takes on: "${clean}".`,
    steps: [
      {
        id: 'cust-nova',
        agentId: 'nova',
        handoffFrom: 'core',
        title: 'Agree what this should achieve',
        toolLabel: 'plan.scope()',
        durationMs: 3400,
        logs: [
          { level: 'info', text: `Decomposing goal: "${clean}"` },
          { level: 'success', text: 'Mapped deliverables, constraints, and acceptance criteria' },
        ],
        tokenDelta: { prompt: 2400, completion: 860, cached: 3800 },
      },
      {
        id: 'cust-atlas',
        agentId: 'atlas',
        handoffFrom: 'nova',
        title: 'Decide how it should be built',
        toolLabel: 'arch.sketch()',
        durationMs: 3600,
        logs: [
          { level: 'info', text: 'Drafting minimal, decoupled component architecture' },
          { level: 'diff', text: '+ Defined strict TypeScript contracts & failure modes' },
          { level: 'success', text: 'Blueprint synced to Engineering Bay' },
        ],
        tokenDelta: { prompt: 3800, completion: 1290, cached: 6400 },
      },
      {
        id: 'cust-cipher',
        agentId: 'cipher',
        handoffFrom: 'atlas',
        title: 'Write it and test it',
        toolLabel: 'code.build()',
        durationMs: 4000,
        logs: [
          { level: 'tool', text: 'Applying surgical edits across target modules...' },
          { level: 'tool', text: 'Running typecheck + Vitest regression suite -> GREEN' },
          { level: 'success', text: 'Ready for security audit & documentation pass' },
        ],
        tokenDelta: { prompt: 5600, completion: 2040, cached: 9800 },
      },
      {
        id: 'cust-sentinel',
        agentId: 'sentinel',
        handoffFrom: 'cipher',
        title: 'Check it is safe, then ask a person',
        toolLabel: 'qa.gate()',
        durationMs: 3300,
        requiresApproval: {
          title: 'Approve the release',
          reason: `Checks passed for "${clean}". Confirm to finalize documentation and ship.`,
          commandOrAction: 'release.approve --target=production',
          riskLevel: 'medium',
        },
        logs: [
          { level: 'info', text: 'Verified edge cases, input validation, and performance bounds' },
          { level: 'approval', text: 'Awaiting human approval at Sentinel desk' },
        ],
        tokenDelta: { prompt: 2900, completion: 840, cached: 5100 },
      },
      {
        id: 'cust-relay',
        agentId: 'relay',
        handoffFrom: 'sentinel',
        title: 'Release it and check it is healthy',
        toolLabel: 'deploy.edge()',
        durationMs: 3200,
        logs: [
          { level: 'tool', text: 'Pushing production build to global CDN edge...' },
          { level: 'success', text: `Shipped "${clean}" — all checks nominal.` },
        ],
        tokenDelta: { prompt: 1900, completion: 620, cached: 3200 },
      },
    ],
  };
}

export const MEETING_PATTERNS: Array<{
  id: MeetingPattern;
  label: string;
  description: string;
  rounds: number;
  participants: AgentId[];
}> = [
  {
    id: 'debate',
    label: 'Debate & Consensus',
    description: 'Everyone proposes, critiques alternatives, and Atlas writes the final ADR.',
    rounds: 2,
    participants: ['atlas', 'cipher', 'sentinel', 'nova'],
  },
  {
    id: 'red_blue',
    label: 'Red / Blue Review',
    description: 'Sentinel stress-tests security assumptions while Cipher hardens the design.',
    rounds: 2,
    participants: ['sentinel', 'cipher', 'atlas'],
  },
  {
    id: 'lead_team',
    label: 'Lead & Team Split',
    description: 'Atlas decomposes an initiative across Engineering, UX, and Release.',
    rounds: 2,
    participants: ['atlas', 'cipher', 'muse', 'relay'],
  },
  {
    id: 'review_panel',
    label: 'PR Review Panel',
    description: 'Multi-lens audit across correctness, security, UX polish, and deploy risk.',
    rounds: 1,
    participants: ['atlas', 'sentinel', 'muse', 'relay'],
  },
];

export function generateMeetingScript(
  pattern: MeetingPattern,
  topic: string
): { turns: MeetingTurn[]; outputArtifact: string } {
  const now = Date.now();
  const clean = topic.trim() || 'Architecture of real-time 3D multi-agent observability';
  const turns: MeetingTurn[] = [];
  const push = (
    round: number,
    agentId: AgentId,
    roleLabel: string,
    stance: MeetingTurn['stance'],
    content: string,
    offset: number
  ) => {
    turns.push({
      id: `turn-${now}-${offset}`,
      round,
      agentId,
      roleLabel,
      stance,
      content,
      timestamp: now + offset * 1000,
    });
  };

  if (pattern === 'debate') {
    push(
      1,
      'nova',
      'Product Lead',
      'proposal',
      `For "${clean}", user trust depends on zero-setup visibility: anyone visiting the link should see agents collaborating within 1 second before configuring API keys.`,
      1
    );
    push(
      1,
      'atlas',
      'System Architect',
      'proposal',
      `Decouple the 3D scene engine from React state. Keep simulation state in a pure deterministic emitter so the same core powers both instant simulation and real BYOK Gemini calls.`,
      2
    );
    push(
      1,
      'cipher',
      'Staff Engineer',
      'proposal',
      `Raw Three.js with procedural PBR CanvasTextures gives us crisp glass, oak, and selective bloom without shipping megabytes of external GLB models.`,
      3
    );
    push(
      2,
      'sentinel',
      'Security Auditor',
      'critique',
      `Good direction, provided BYOK API keys stay strictly in browser session/localStorage and never get logged into telemetry or committed to source control.`,
      4
    );
    push(
      2,
      'atlas',
      'System Architect',
      'decision',
      `Consensus locked: (1) Zero-config live simulation first, (2) Pure decoupled Three.js PBR renderer with InstancedMesh + ACES Filmic, (3) Browser-only BYOK Gemini mode with explicit approval gates.`,
      5
    );
  } else if (pattern === 'red_blue') {
    push(
      1,
      'sentinel',
      'Red Team',
      'critique',
      `Attacking "${clean}": What if an untrusted prompt tries to trigger high-risk actions automatically, or injects script payloads into live markdown logs?`,
      1
    );
    push(
      1,
      'cipher',
      'Blue Team',
      'defense',
      `All log lines render as escaped plain text nodes in React — zero dangerouslySetInnerHTML. High-risk actions pause execution at a strict HITL approval gate.`,
      2
    );
    push(
      2,
      'sentinel',
      'Red Team',
      'critique',
      `Second check: Can repeated beam spawns or high-DPR canvases degrade frame pacing on integrated laptop GPUs?`,
      3
    );
    push(
      2,
      'atlas',
      'Blue Team',
      'decision',
      `Mitigated with DPR clamping (<= 2), capped beam pool, throttled CanvasTexture repaints, and an instant 2D Command Center fallback mode.`,
      4
    );
  } else if (pattern === 'lead_team') {
    push(
      1,
      'atlas',
      'Tech Lead',
      'proposal',
      `Splitting "${clean}" into 3 parallel lanes: Cipher owns shader & instancing pipeline, Muse owns glassmorphic HUD & accessibility, Relay owns Vercel edge build & verification.`,
      1
    );
    push(
      1,
      'cipher',
      'Engineering Lane',
      'proposal',
      `Scene architecture ready: procedural walnut/marble PBR maps, GLSL sky dome, dynamic sun cycle, articulated agents, and animated Bezier data arcs.`,
      2
    );
    push(
      2,
      'muse',
      'UX & Docs Lane',
      'proposal',
      `HUD uses translucent frosted glass leaving 90%+ of the viewport clear, plus Ctrl+K palette, keyboard shortcuts, and an exhaustive technical glossary README.`,
      3
    );
    push(
      2,
      'relay',
      'Release Lane',
      'decision',
      `Vite manual chunks split cleanly, Vitest checks passing, production deployment pipeline verified for Vercel global edge.`,
      4
    );
  } else {
    push(1, 'atlas', 'Architecture Lens', 'finding', `[PASS] Clean boundary between src/scene/, src/simulation/, and src/components/ for "${clean}".`, 1);
    push(1, 'sentinel', 'Security Lens', 'finding', `[PASS] Zero backend credential storage; BYOK key stays client-side with clear warning copy.`, 2);
    push(1, 'muse', 'UX / A11y Lens', 'finding', `[PASS] Reduced-motion respected, high-contrast typography, 2D fallback available.`, 3);
    push(1, 'relay', 'Performance Lens', 'decision', `[APPROVED] Instanced meshes, capped DPR, and throttled CanvasTextures maintain smooth rendering.`, 4);
  }

  const outputArtifact = [
    `# Boardroom Decision Record`,
    `**Pattern:** ${pattern.replace('_', ' ').toUpperCase()}`,
    `**Topic:** ${clean}`,
    `**Participants:** ${turns.map((t) => t.agentId).filter((v, i, a) => a.indexOf(v) === i).join(', ')}`,
    ``,
    `## Key Takeaways`,
    ...turns.slice(-2).map((t) => `- **${t.agentId.toUpperCase()} (${t.stance}):** ${t.content}`),
    ``,
    `## Status`,
    `Approved for execution and archived to floor telemetry.`,
  ].join('\n');

  return { turns, outputArtifact };
}
