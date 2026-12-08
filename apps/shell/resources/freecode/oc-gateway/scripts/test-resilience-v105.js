'use strict';

const assert = require('node:assert/strict');
const { classifyStatus, hasToolLeak, normalizeCompletionStopReason } = require('./chat-upstream');
const { cleanUpstreamWirePayload, assertEgressPayloadClean } = require('./mimo-sanitizer');

// 1. 410 retired model classification
{
  const res = classifyStatus(410);
  assert.equal(res.outcome, 'model_error');
  assert.equal(res.status, 410);
  assert.equal(res.detail, 'model_retired');
  assert.equal(res.retryAfterMs, 3600_000);
}

// 2. Tool-leak detection
{
  assert.equal(hasToolLeak('Normal assistant response'), false);
  assert.equal(hasToolLeak('bad <|constrain|> call'), true);
  assert.equal(hasToolLeak('bad <|end|> token'), true);
  assert.equal(hasToolLeak('<rfl:parameter name="x">'), true);
  assert.equal(hasToolLeak('assistant to=bash'), true);
}

// 3. Defensive stop_reason / finish_reason override
{
  const payload = {
    choices: [
      {
        finish_reason: 'stop',
        message: { role: 'assistant', tool_calls: [{ id: '1', type: 'function', function: { name: 'pwsh', arguments: '{}' } }] }
      }
    ]
  };
  assert.equal(normalizeCompletionStopReason(payload), true);
  assert.equal(payload.choices[0].finish_reason, 'tool_calls');
  assert.equal(normalizeCompletionStopReason(payload), false);
}

// 4. cleanUpstreamWirePayload & assertEgressPayloadClean
{
  const dirty = {
    model: 'mimo-v2.6-flash-free',
    _nativeTools: true,
    _internalTrace: 'abc',
    messages: [{ role: 'user', content: 'hi', _meta: 1 }]
  };
  const clean = cleanUpstreamWirePayload(dirty);
  assert.equal(clean._nativeTools, undefined);
  assert.equal(clean._internalTrace, undefined);
  assert.equal(clean.messages[0]._meta, undefined);
  assert.equal(assertEgressPayloadClean(clean, { allowNativeTools: true, enforceNoInternalUnderscores: true }), true);
  assert.throws(() => assertEgressPayloadClean(dirty, { allowNativeTools: true, enforceNoInternalUnderscores: true }), /forbidden internal key/);
}

console.log('PASS: test-resilience-v105 (410 retired, tool_leak, finish_reason override, wire payload clean)');
