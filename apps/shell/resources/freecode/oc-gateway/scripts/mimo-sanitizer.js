'use strict';

const STANDARD_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'bash',
      description: 'Execute a bash command',
      parameters: {
        type: 'object',
        properties: { command: { type: 'string' } },
        required: ['command']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'read',
      description: 'Read a file from the filesystem',
      parameters: {
        type: 'object',
        properties: { filePath: { type: 'string' } },
        required: ['filePath']
      }
    }
  }
];

const MAX_ALLOWED_TOKENS = 16384;

function normalizeModelName(model) {
  if (typeof model !== 'string') return model;
  return model.trim().replace(/^(opencode2api\/|opencode\/)+/, '');
}

function sanitizeMimoPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return body;
  }
  const result = { ...body };

  // 1. Model name normalization (strip opencode2api/ and opencode/ prefixes)
  if (typeof result.model === 'string') {
    result.model = normalizeModelName(result.model);
  }

  // 2. Tool injection & tool_choice
  if (!Array.isArray(result.tools) || result.tools.length === 0) {
    result.tools = STANDARD_TOOLS;
    result.tool_choice = 'none';
  }

  // 3. Output token clamping
  if (typeof result.max_tokens === 'number' && result.max_tokens > MAX_ALLOWED_TOKENS) {
    result.max_tokens = MAX_ALLOWED_TOKENS;
  }
  if (typeof result.max_completion_tokens === 'number' && result.max_completion_tokens > MAX_ALLOWED_TOKENS) {
    result.max_completion_tokens = MAX_ALLOWED_TOKENS;
  }
  if (typeof result.max_output_tokens === 'number' && result.max_output_tokens > MAX_ALLOWED_TOKENS) {
    result.max_output_tokens = MAX_ALLOWED_TOKENS;
  }

  return result;
}

function resolveSessionId(reqHeaders, body, fallbackPrefix = 'mimo-ses') {
  if (!reqHeaders) reqHeaders = {};
  const headerSession = reqHeaders['x-session-id'] || reqHeaders['x-opencode-session-id'] || reqHeaders['x-conversation-id'];
  if (headerSession && typeof headerSession === 'string' && headerSession.trim()) {
    return headerSession.trim();
  }
  if (body && typeof body === 'object') {
    if (typeof body.session_id === 'string' && body.session_id.trim()) return body.session_id.trim();
    if (typeof body.conversation_id === 'string' && body.conversation_id.trim()) return body.conversation_id.trim();
  }
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function cleanUpstreamWirePayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return body;
  }
  const clean = {};
  for (const [key, val] of Object.entries(body)) {
    if (key.startsWith('_')) continue;
    if (key === 'messages' && Array.isArray(val)) {
      clean[key] = val.map(m => {
        if (!m || typeof m !== 'object' || Array.isArray(m)) return m;
        const cleanMsg = {};
        for (const [mk, mv] of Object.entries(m)) {
          if (!mk.startsWith('_')) cleanMsg[mk] = mv;
        }
        return cleanMsg;
      });
    } else {
      clean[key] = val;
    }
  }
  return clean;
}

function assertEgressPayloadClean(body, {
  allowNativeTools = body?._nativeTools !== false && process.env.NATIVE_TOOLS_MODE !== 'false',
  enforceNoInternalUnderscores = false
} = {}) {
  if (!body || typeof body !== 'object') {
    throw new Error('EGRESS_PAYLOAD_INVALID: Body must be an object');
  }

  if (enforceNoInternalUnderscores) {
    for (const key of Object.keys(body)) {
      if (key.startsWith('_')) {
        throw new Error(`EGRESS_ASSERT_FAILED: Wire payload contains forbidden internal key "${key}"`);
      }
    }
  }

  if (!allowNativeTools) {
    if (body.tools !== undefined && body.tools !== null) {
      throw new Error('EGRESS_ASSERT_FAILED: Root payload contains forbidden "tools" property');
    }
    if (body.tool_choice !== undefined && body.tool_choice !== null) {
      throw new Error('EGRESS_ASSERT_FAILED: Root payload contains forbidden "tool_choice" property');
    }
  }
  if (body.functions !== undefined && body.functions !== null) {
    throw new Error('EGRESS_ASSERT_FAILED: Root payload contains forbidden "functions" property');
  }
  if (body.function_call !== undefined && body.function_call !== null) {
    throw new Error('EGRESS_ASSERT_FAILED: Root payload contains forbidden "function_call" property');
  }

  if (Array.isArray(body.messages)) {
    for (let i = 0; i < body.messages.length; i++) {
      const msg = body.messages[i];
      if (!msg || typeof msg !== 'object') continue;

      if (!allowNativeTools) {
        if (msg.tool_calls !== undefined && msg.tool_calls !== null) {
          throw new Error(`EGRESS_ASSERT_FAILED: Message at index ${i} contains forbidden "tool_calls"`);
        }
        if (msg.role === 'tool') {
          throw new Error(`EGRESS_ASSERT_FAILED: Message at index ${i} has forbidden role "tool" (must be emulated as role "user")`);
        }
      }
      if (msg.function_call !== undefined && msg.function_call !== null) {
        throw new Error(`EGRESS_ASSERT_FAILED: Message at index ${i} contains forbidden "function_call"`);
      }
    }
  }

  return true;
}

module.exports = {
  STANDARD_TOOLS,
  MAX_ALLOWED_TOKENS,
  normalizeModelName,
  sanitizeMimoPayload,
  cleanUpstreamWirePayload,
  resolveSessionId,
  assertEgressPayloadClean
};
