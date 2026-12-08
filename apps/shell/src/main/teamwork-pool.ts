import { createHash } from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';

export interface PoolModelSpec {
  id: string;
  contextWindow: number;
  maxOutput: number;
}

export interface TeamworkRouting {
  isPool: boolean;
  agentKey: string;
}

const AFFINITY_TTL_MS = 30 * 60_000;
const AFFINITY_MAX_ENTRIES = 500;
const CATALOG_CACHE_TTL_MS = 15_000;
const COOLDOWN_429_MS = 60_000;
const COOLDOWN_5XX_MS = 30_000;
const COOLDOWN_RETIRED_MS = 30 * 60_000;

const SUBAGENT_MARKERS = [
  'You are a delegated subagent:',
  'You are a teammate',
  '<teammate',
  'agent_team',
  'agent teamwork',
] as const;

function textFromContent(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => (part && typeof part === 'object' && typeof (part as { text?: unknown }).text === 'string'
      ? (part as { text: string }).text
      : ''))
    .join('\n');
}

/**
 * Identify whether a chat completion request belongs to a subagent/Agent-teamwork
 * worker or explicitly targets the virtual `flash-pool` model, and compute a
 * deterministic affinity key per worker.
 */
export function extractTeamworkRouting(
  headers: IncomingHttpHeaders,
  parsedBody: Record<string, unknown> | null,
): TeamworkRouting {
  const model = typeof parsedBody?.model === 'string' ? parsedBody.model.trim() : '';
  const isVirtualPool = model.toLowerCase() === 'flash-pool';

  const headerAgent = headers['x-freecode-agent-id'] ?? headers['x-agent-id'];
  const agentHeaderVal = Array.isArray(headerAgent) ? headerAgent[0] : headerAgent;
  if (typeof agentHeaderVal === 'string' && agentHeaderVal.trim().length > 0) {
    return { isPool: true, agentKey: `agent:${agentHeaderVal.trim()}` };
  }

  const messages = Array.isArray(parsedBody?.messages) ? parsedBody.messages : [];
  let hasSubagentMarker = false;
  let firstUserText = '';

  for (const msg of messages) {
    if (!msg || typeof msg !== 'object') continue;
    const role = (msg as { role?: unknown }).role;
    const txt = textFromContent((msg as { content?: unknown }).content);
    if (!hasSubagentMarker && SUBAGENT_MARKERS.some((marker) => txt.includes(marker))) {
      hasSubagentMarker = true;
    }
    if (!firstUserText && role === 'user' && txt.trim().length > 0) {
      firstUserText = txt.trim().slice(0, 512);
    }
  }

  if (!isVirtualPool && !hasSubagentMarker) {
    return { isPool: false, agentKey: '' };
  }

  const seed = firstUserText || `${model}:${messages.length}`;
  const hash = createHash('sha256').update(seed).digest('hex').slice(0, 16);
  return { isPool: true, agentKey: `task:${hash}` };
}

function collectGatewayBlocked(readyz: unknown): Set<string> {
  const blocked = new Set<string>();
  if (!readyz || typeof readyz !== 'object') return blocked;
  const data = readyz as {
    model_cooldowns?: Record<string, unknown>;
    circuit_breakers?: Record<string, { remainingMs?: number }>;
  };
  if (data.model_cooldowns && typeof data.model_cooldowns === 'object') {
    for (const [k, v] of Object.entries(data.model_cooldowns)) {
      if (v && typeof v === 'object') {
        const rem = Number((v as { remainingMs?: unknown }).remainingMs ?? 1);
        if (Number.isFinite(rem) && rem <= 0) continue;
      }
      blocked.add(k);
    }
  }
  if (data.circuit_breakers && typeof data.circuit_breakers === 'object') {
    for (const [k, v] of Object.entries(data.circuit_breakers)) {
      const rem = Number(v?.remainingMs ?? 0);
      if (!Number.isFinite(rem) || rem <= 0) continue;
      const idx = k.lastIndexOf(':');
      blocked.add(idx >= 0 ? k.slice(idx + 1) : k);
    }
  }
  return blocked;
}

export class TeamworkPoolRouter {
  private readonly affinity = new Map<string, { model: string; expiresAt: number }>();
  private readonly cooldowns = new Map<string, number>();
  private cachedCatalog: { target: string; fetchedAt: number; models: PoolModelSpec[] } | null = null;
  private cursor = 0;

  constructor(private readonly now: () => number = Date.now) {}

  private isCooledDown(model: string): boolean {
    const until = this.cooldowns.get(model);
    if (until === undefined) return false;
    if (until <= this.now()) {
      this.cooldowns.delete(model);
      return false;
    }
    return true;
  }

  recordFailure(model: string, status: number): void {
    const ttl = status === 404 || status === 410
      ? COOLDOWN_RETIRED_MS
      : status === 429
        ? COOLDOWN_429_MS
        : COOLDOWN_5XX_MS;
    this.cooldowns.set(model, this.now() + ttl);
    for (const [key, entry] of this.affinity.entries()) {
      if (entry.model === model) this.affinity.delete(key);
    }
  }

  async getHealthyModels(targetBase: string): Promise<PoolModelSpec[]> {
    const root = targetBase.replace(/\/+$/u, '').replace(/\/v1$/u, '');
    const t = this.now();
    if (this.cachedCatalog && this.cachedCatalog.target === root && (t - this.cachedCatalog.fetchedAt) < CATALOG_CACHE_TTL_MS) {
      return this.cachedCatalog.models.filter((m) => !this.isCooledDown(m.id));
    }

    let rawModels: Array<Record<string, unknown>> = [];
    try {
      const res = await fetch(`${root}/v1/models`, { signal: AbortSignal.timeout(2_500) });
      if (res.ok) {
        const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
        rawModels = Array.isArray(json?.data) ? json.data : [];
      }
    } catch {
      return this.cachedCatalog?.models.filter((m) => !this.isCooledDown(m.id)) ?? [];
    }

    let gatewayBlocked = new Set<string>();
    try {
      const r = await fetch(`${root}/readyz`, { signal: AbortSignal.timeout(1_500) });
      if (r.ok) gatewayBlocked = collectGatewayBlocked(await r.json());
    } catch {
      // /readyz is optional
    }

    const parsed: PoolModelSpec[] = [];
    for (const item of rawModels) {
      const id = typeof item?.id === 'string' ? item.id.trim() : '';
      if (!id || id === 'flash-pool' || gatewayBlocked.has(id)) continue;
      const meta = (item.metadata && typeof item.metadata === 'object' ? item.metadata : {}) as Record<string, unknown>;
      const contextWindow = Number(item.context_window ?? item.context_length ?? meta.context_window ?? 0) || 0;
      const maxOutput = Number(item.max_output ?? meta.max_output ?? 0) || 0;
      parsed.push({ id, contextWindow, maxOutput });
    }
    parsed.sort((a, b) => (b.contextWindow - a.contextWindow) || (b.maxOutput - a.maxOutput));
    this.cachedCatalog = { target: root, fetchedAt: t, models: parsed };
    return parsed.filter((m) => !this.isCooledDown(m.id));
  }

  async pickModel(targetBase: string, agentKey: string, excluded: ReadonlySet<string>): Promise<string | null> {
    const healthy = (await this.getHealthyModels(targetBase)).filter((m) => !excluded.has(m.id));
    if (healthy.length === 0) return null;

    if (agentKey) {
      const existing = this.affinity.get(agentKey);
      if (existing && existing.expiresAt > this.now() && !excluded.has(existing.model) && !this.isCooledDown(existing.model)) {
        if (healthy.some((m) => m.id === existing.model)) return existing.model;
      }
    }

    const chosen = healthy[this.cursor % healthy.length]!;
    this.cursor = (this.cursor + 1) % 1_000_000;

    if (agentKey) {
      if (this.affinity.size >= AFFINITY_MAX_ENTRIES) {
        const oldest = this.affinity.keys().next().value;
        if (oldest !== undefined) this.affinity.delete(oldest);
      }
      this.affinity.set(agentKey, { model: chosen.id, expiresAt: this.now() + AFFINITY_TTL_MS });
    }
    return chosen.id;
  }

  injectFlashPoolModel(payload: unknown): boolean {
    if (!payload || typeof payload !== 'object') return false;
    const data = (payload as { data?: unknown }).data;
    if (!Array.isArray(data) || data.length === 0) return false;
    if (data.some((m) => m && typeof m === 'object' && (m as { id?: unknown }).id === 'flash-pool')) return false;

    let maxCtx = 262144;
    let maxOut = 65536;
    for (const m of data) {
      if (!m || typeof m !== 'object') continue;
      const item = m as Record<string, unknown>;
      const ctx = Number(item.context_window ?? item.context_length ?? 0) || 0;
      const out = Number(item.max_output ?? 0) || 0;
      if (ctx > maxCtx) maxCtx = ctx;
      if (out > maxOut) maxOut = out;
    }

    data.push({
      id: 'flash-pool',
      object: 'model',
      owned_by: 'freecode',
      context_window: maxCtx,
      context_length: maxCtx,
      max_output: maxOut,
      reasoning: true,
      supports_reasoning: true,
      tool_call: true,
      supported_endpoints: ['/v1/chat/completions'],
    });
    return true;
  }
}
