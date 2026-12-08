import type { QuotaFallbackResult } from '@freecode/shared-types';
import { readHarnessSettings, writeHarnessSettings } from './harness-settings.js';
import { OPENCODE_PROVIDER } from './provider-seeder.js';

export interface QuotaFallbackOptions {
  baseUrl: string;
  currentModelId: string;
  homeDir?: string;
  authHeader?: string;
  fetchFn?: typeof fetch;
  listTimeoutMs?: number;
  probeTimeoutMs?: number;
}

interface CandidateModel {
  id: string;
  contextWindow: number;
  maxOutput: number;
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/u, '').replace(/\/v1$/u, '');
}

function collectBlockedModels(readyz: unknown): Set<string> {
  const blocked = new Set<string>();
  if (!readyz || typeof readyz !== 'object') return blocked;
  const data = readyz as {
    model_cooldowns?: Record<string, unknown>;
    circuit_breakers?: Record<string, { remainingMs?: number }>;
  };

  if (data.model_cooldowns && typeof data.model_cooldowns === 'object') {
    for (const [key, val] of Object.entries(data.model_cooldowns)) {
      if (val && typeof val === 'object') {
        const rem = Number((val as { remainingMs?: unknown }).remainingMs ?? 1);
        if (Number.isFinite(rem) && rem <= 0) continue;
      }
      blocked.add(key);
    }
  }

  if (data.circuit_breakers && typeof data.circuit_breakers === 'object') {
    for (const [key, val] of Object.entries(data.circuit_breakers)) {
      const remaining = Number(val?.remainingMs ?? 0);
      if (!Number.isFinite(remaining) || remaining <= 0) continue;
      // Keys look like "opencode2api:direct:deepseek-v4.1-flash-free" or raw modelId
      const lastColon = key.lastIndexOf(':');
      blocked.add(lastColon >= 0 ? key.slice(lastColon + 1) : key);
    }
  }

  return blocked;
}

/**
 * Pick the available model with the largest context window that currently
 * responds HTTP 200 (has quota), skipping models in active cooldown/circuit-breaker.
 */
export async function pickQuotaFallbackModel(options: QuotaFallbackOptions): Promise<QuotaFallbackResult> {
  const fetchFn = options.fetchFn ?? fetch;
  const root = normalizeBaseUrl(options.baseUrl);
  const authHeader = options.authHeader ?? 'Bearer local';
  const listTimeoutMs = options.listTimeoutMs ?? 3_000;
  const probeTimeoutMs = options.probeTimeoutMs ?? 6_000;
  const currentModelId = options.currentModelId;

  let rawModels: Array<Record<string, unknown>> = [];
  try {
    const res = await fetchFn(`${root}/v1/models`, {
      headers: { Authorization: authHeader },
      signal: AbortSignal.timeout(listTimeoutMs),
    });
    if (!res.ok) return { ok: false, previousModel: currentModelId };
    const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
    rawModels = Array.isArray(json?.data) ? json.data : [];
  } catch {
    return { ok: false, previousModel: currentModelId };
  }

  let blocked = new Set<string>();
  try {
    const readyRes = await fetchFn(`${root}/readyz`, {
      signal: AbortSignal.timeout(2_000),
    });
    if (readyRes.ok) {
      blocked = collectBlockedModels(await readyRes.json());
    }
  } catch {
    // /readyz is optional; probing below still verifies quota directly
  }

  const candidates: CandidateModel[] = [];
  for (const item of rawModels) {
    const id = typeof item?.id === 'string' ? item.id.trim() : '';
    if (!id || id === currentModelId || blocked.has(id)) continue;
    const meta = (item.metadata && typeof item.metadata === 'object' ? item.metadata : {}) as Record<string, unknown>;
    const contextWindow = Number(item.context_window ?? item.context_length ?? meta.context_window ?? 0) || 0;
    const maxOutput = Number(item.max_output ?? meta.max_output ?? 0) || 0;
    candidates.push({ id, contextWindow, maxOutput });
  }

  // Largest context window first; tie-break by max_output descending
  candidates.sort((a, b) => (b.contextWindow - a.contextWindow) || (b.maxOutput - a.maxOutput));
  const deadModels = new Set<string>();

  for (const candidate of candidates) {
    try {
      const probe = await fetchFn(`${root}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
        body: JSON.stringify({
          model: candidate.id,
          messages: [{ role: 'user', content: 'hi' }],
          max_tokens: 1,
          stream: false,
        }),
        signal: AbortSignal.timeout(probeTimeoutMs),
      });
      if (probe.status === 200) {
        if (options.homeDir) {
          try {
            const settings = readHarnessSettings(options.homeDir);
            const providers = (settings['llm-pi-ai']?.providers ?? {}) as Record<string, { models?: Array<{ id: string }> }>;
            const currentProvider = providers[OPENCODE_PROVIDER];
            if (currentProvider) {
              // Sync live /v1/models minus any model confirmed 404/410 during this probe
              const liveIds = rawModels
                .map((m) => (typeof m?.id === 'string' ? m.id.trim() : ''))
                .filter((id) => id.length > 0 && !deadModels.has(id));
              if (liveIds.length > 0) {
                currentProvider.models = liveIds.map((id) => ({ id }));
              }
            }
            settings['agent-default-model'] = { provider: OPENCODE_PROVIDER, model: candidate.id };
            writeHarnessSettings(options.homeDir, settings);
          } catch {
            // Non-fatal: active session still switches via selectModel
          }
        }
        return {
          ok: true,
          model: candidate.id,
          contextWindow: candidate.contextWindow,
          previousModel: currentModelId,
        };
      }
      if (probe.status === 404 || probe.status === 410) {
        deadModels.add(candidate.id);
      }
    } catch {
      // Try next candidate
    }
  }

  return { ok: false, previousModel: currentModelId };
}
