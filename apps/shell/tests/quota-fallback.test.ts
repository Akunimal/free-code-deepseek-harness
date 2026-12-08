import { describe, it, expect, vi } from 'vitest';
import { pickQuotaFallbackModel } from '../src/main/quota-fallback.js';

describe('pickQuotaFallbackModel', () => {
  it('picks the largest-context model that returns 200, skipping circuit-breakers and 429s', async () => {
    const probed: string[] = [];
    const fakeFetch = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      const u = String(url);
      if (u.endsWith('/v1/models')) {
        return new Response(
          JSON.stringify({
            data: [
              { id: 'deepseek-v4.1-flash-free', context_window: 1000000, max_output: 32000 },
              { id: 'hy4-flash-free', context_window: 1048576, max_output: 65536 },
              { id: 'tinsel-alpha-free', context_window: 1048576, max_output: 524288 },
              { id: 'flint-40b-free', context_window: 262144, max_output: 65536 },
              { id: 'small-ok-free', context_window: 128000, max_output: 16000 },
            ],
          }),
          { status: 200 },
        );
      }
      if (u.endsWith('/readyz')) {
        return new Response(
          JSON.stringify({
            circuit_breakers: {
              'opencode2api:direct:hy4-flash-free': { remainingMs: 60_000 },
            },
            model_cooldowns: {},
          }),
          { status: 200 },
        );
      }
      const body = JSON.parse(String(init?.body ?? '{}')) as { model?: string };
      probed.push(body.model ?? '');
      if (body.model === 'tinsel-alpha-free') {
        return new Response(JSON.stringify({ error: { message: 'quota' } }), { status: 429 });
      }
      return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200 });
    }) as unknown as typeof fetch;

    const result = await pickQuotaFallbackModel({
      baseUrl: 'http://127.0.0.1:8088',
      currentModelId: 'deepseek-v4.1-flash-free',
      fetchFn: fakeFetch,
    });

    expect(result).toEqual({
      ok: true,
      model: 'flint-40b-free',
      contextWindow: 262144,
      previousModel: 'deepseek-v4.1-flash-free',
    });
    // hy4-flash-free skipped via circuit_breakers; tinsel-alpha-free tried first (1M ctx) -> 429 -> flint-40b-free (262k ctx) -> 200
    expect(probed).toEqual(['tinsel-alpha-free', 'flint-40b-free']);
  });

  it('returns ok: false when all candidate models fail', async () => {
    const fakeFetch = vi.fn(async (url: string | URL | Request) => {
      const u = String(url);
      if (u.endsWith('/v1/models')) {
        return new Response(
          JSON.stringify({ data: [{ id: 'only-other', context_window: 200000 }] }),
          { status: 200 },
        );
      }
      if (u.endsWith('/readyz')) return new Response('{}', { status: 200 });
      return new Response('quota', { status: 429 });
    }) as unknown as typeof fetch;

    const result = await pickQuotaFallbackModel({
      baseUrl: 'http://127.0.0.1:8088',
      currentModelId: 'deepseek-v4.1-flash-free',
      fetchFn: fakeFetch,
    });
    expect(result).toEqual({ ok: false, previousModel: 'deepseek-v4.1-flash-free' });
  });
});
