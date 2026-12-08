import { afterEach, describe, expect, it } from 'vitest';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { startToolNameBridge } from '../src/main/tool-name-bridge.js';
import { extractTeamworkRouting } from '../src/main/teamwork-pool.js';

const cleanups: Array<() => Promise<unknown>> = [];
afterEach(async () => {
  for (const fn of cleanups.splice(0).reverse()) await fn();
});

async function startMockGateway(handler: (req: IncomingMessage, body: string, res: ServerResponse) => void) {
  const seenModels: string[] = [];
  const server: Server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks).toString('utf8');
      if (req.url === '/v1/models') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({
          data: [
            { id: 'model-a', context_window: 1000000, max_output: 64000 },
            { id: 'model-b', context_window: 262144, max_output: 64000 },
          ],
        }));
        return;
      }
      if (req.url === '/readyz') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ circuit_breakers: {}, model_cooldowns: {} }));
        return;
      }
      if (body) {
        try {
          const parsed = JSON.parse(body) as { model?: string };
          if (parsed.model) seenModels.push(parsed.model);
        } catch {
          // ignore
        }
      }
      handler(req, body, res);
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const port = (server.address() as AddressInfo).port;
  cleanups.push(() => new Promise<void>((r) => { server.closeAllConnections(); server.close(() => r()); }));
  return { url: `http://127.0.0.1:${port}`, seenModels };
}

describe('teamwork-pool routing via tool-name-bridge', () => {
  it('detects subagents, header agent ids, and flash-pool virtual model', () => {
    expect(extractTeamworkRouting({}, { model: 'deepseek-v4.1-flash-free', messages: [{ role: 'user', content: 'hi' }] }).isPool).toBe(false);
    expect(extractTeamworkRouting({ 'x-freecode-agent-id': 'worker-1' }, { model: 'deepseek-v4.1-flash-free', messages: [] })).toEqual({
      isPool: true,
      agentKey: 'agent:worker-1',
    });
    expect(extractTeamworkRouting({}, {
      model: 'deepseek-v4.1-flash-free',
      messages: [
        { role: 'system', content: 'You are a delegated subagent: your permission scope was fixed' },
        { role: 'user', content: 'Audit auth module' },
      ],
    }).isPool).toBe(true);
    expect(extractTeamworkRouting({}, { model: 'flash-pool', messages: [{ role: 'user', content: 'hi' }] }).isPool).toBe(true);
  });

  it('distributes parallel teammates across healthy models, keeps per-teammate affinity, and fails over on 429', async () => {
    const gw = await startMockGateway((_req, body, res) => {
      const parsed = JSON.parse(body) as { model: string };
      if (parsed.model === 'model-a') {
        res.writeHead(429, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: { message: 'quota' } }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content: `ok:${parsed.model}` } }] }));
    });

    const bridge = await startToolNameBridge({ target: () => gw.url });
    cleanups.push(() => bridge.close());

    // /v1/models should expose virtual flash-pool
    const modelsRes = await fetch(`${bridge.url}/v1/models`);
    const modelsJson = (await modelsRes.json()) as { data: Array<{ id: string }> };
    expect(modelsJson.data.some((m) => m.id === 'flash-pool')).toBe(true);

    // Subagent turn hits model-a -> 429 -> transparent failover to model-b -> 200 OK
    const r1 = await fetch(`${bridge.url}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-freecode-agent-id': 'teammate-1' },
      body: JSON.stringify({ model: 'model-a', messages: [{ role: 'user', content: 'task 1' }] }),
    });
    expect(r1.status).toBe(200);
    const j1 = (await r1.json()) as { choices: Array<{ message: { content: string } }> };
    expect(j1.choices[0]?.message.content).toBe('ok:model-b');
    expect(gw.seenModels).toEqual(['model-a', 'model-b']);

    // Next turn from same teammate-1 preserves affinity to model-b directly
    const r2 = await fetch(`${bridge.url}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-freecode-agent-id': 'teammate-1' },
      body: JSON.stringify({ model: 'model-a', messages: [{ role: 'user', content: 'task 1 follow-up' }] }),
    });
    expect(r2.status).toBe(200);
    expect(gw.seenModels).toEqual(['model-a', 'model-b', 'model-b']);
  });
});
