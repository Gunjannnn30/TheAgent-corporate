import type { MissionStep, MissionTemplate } from './types';
import { AGENT_ORDER } from './roster';

const STORAGE_KEY = 'theagent_corporate_gemini_key';

export function getSavedGeminiKey(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (!trimmed) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, trimmed);
    }
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

/**
 * Generates a real multi-agent execution plan via Google Gemini REST API
 * directly from the user's browser (BYOK: Bring Your Own Key).
 * No key ever leaves the client except to Google's official endpoint.
 */
export async function generateMissionWithGemini(
  prompt: string,
  apiKey: string
): Promise<MissionTemplate> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey.trim()
  )}`;

  const systemInstruction = `You are the orchestration planner for TheAgent Corporate, a 6-agent AI engineering headquarters.
Agents available (use exact lowercase IDs):
- nova (Product Strategist)
- atlas (Principal Architect)
- cipher (Staff Engineer)
- sentinel (Security & QA Auditor)
- muse (UX & Docs Specialist)
- relay (DevOps & Release Lead)

Return STRICT valid JSON (no markdown fences) matching this shape:
{
  "title": "short mission title (<= 48 chars)",
  "subtitle": "one-line summary",
  "category": "feature" | "security" | "architecture" | "incident",
  "summary": "2-sentence overview",
  "steps": [
    {
      "agentId": "nova" | "atlas" | "cipher" | "sentinel" | "muse" | "relay",
      "title": "concise step title",
      "toolLabel": "module.action()",
      "logs": [
        { "level": "info" | "tool" | "diff" | "warn" | "success", "text": "realistic concise technical log line" }
      ],
      "requiresApproval": false
    }
  ]
}
Create exactly 5 or 6 steps. Set "requiresApproval": true on ONE step led by "sentinel" or "relay".`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: `Plan a multi-agent mission for: ${prompt}` }] }],
      generationConfig: {
        temperature: 0.45,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => response.statusText);
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 180)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response payload.');
  }

  const parsed = JSON.parse(rawText) as {
    title?: string;
    subtitle?: string;
    category?: MissionTemplate['category'];
    summary?: string;
    steps?: Array<{
      agentId?: string;
      title?: string;
      toolLabel?: string;
      logs?: Array<{ level?: string; text?: string }>;
      requiresApproval?: boolean;
    }>;
  };

  const rawSteps = Array.isArray(parsed.steps) && parsed.steps.length > 0 ? parsed.steps : [];
  const validLevels = new Set(['info', 'tool', 'diff', 'warn', 'approval', 'success', 'system']);

  const steps: MissionStep[] = rawSteps.slice(0, 6).map((s, idx) => {
    const agentId = AGENT_ORDER.includes(s.agentId as typeof AGENT_ORDER[number])
      ? (s.agentId as typeof AGENT_ORDER[number])
      : AGENT_ORDER[idx % AGENT_ORDER.length];
    const prevAgent = idx === 0 ? 'core' : undefined;
    return {
      id: `gem-step-${Date.now()}-${idx}`,
      agentId,
      handoffFrom: prevAgent,
      title: s.title?.trim() || `Execute phase ${idx + 1}`,
      toolLabel: s.toolLabel?.trim() || 'agent.run()',
      durationMs: 3600,
      logs:
        Array.isArray(s.logs) && s.logs.length > 0
          ? s.logs.slice(0, 4).map((l) => ({
              level: (validLevels.has(l.level ?? '') ? l.level : 'info') as MissionStep['logs'][number]['level'],
              text: l.text?.trim() || 'Completed subtask.',
            }))
          : [{ level: 'success', text: 'Phase completed via Gemini-generated plan.' }],
      requiresApproval: s.requiresApproval
        ? {
            title: `Approve ${agentId.toUpperCase()} Gate`,
            reason: `Human-in-the-loop verification before advancing past: ${s.title ?? 'phase'}.`,
            commandOrAction: `${agentId}.proceed --mission-live`,
            riskLevel: 'medium',
          }
        : undefined,
      tokenDelta: {
        prompt: 2800 + idx * 650,
        completion: 920 + idx * 240,
        cached: 4200 + idx * 800,
      },
    };
  });

  // Chain handoffs cleanly
  for (let i = 1; i < steps.length; i++) {
    steps[i].handoffFrom = steps[i - 1].agentId;
  }

  return {
    id: `gemini-${Date.now()}`,
    title: parsed.title?.trim() || prompt.slice(0, 45),
    subtitle: parsed.subtitle?.trim() || 'Live BYOK Gemini-planned mission',
    category: parsed.category ?? 'feature',
    estimatedSteps: steps.length,
    summary: parsed.summary?.trim() || `Gemini-generated plan for "${prompt}".`,
    steps,
  };
}
