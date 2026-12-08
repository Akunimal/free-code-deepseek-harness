#!/usr/bin/env node
/** Fail closed on old washes, missing Hermes effects, or disconnected activity. */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { emittedRegion } from './conversation-render-fixture.mjs';

const root = resolve(process.argv[2] ?? '');
const bundle = ['client.js', 'client.mjs']
  .map(file => join(root, 'packages/client/ui-conversation/lib', file))
  .find(existsSync);
if (!bundle) throw new Error('conversation client bundle not found under ' + root);

const source = readFileSync(bundle, 'utf8');
const required = [
  'synapse', 'rain', 'constellations', 'sparkles', 'perlin-flow',
  'petals', 'embers', 'bubbles', 'squares', 'github.com/fathah',
  'createPhoenixClock', 'visibilitychange', 'prefers-reduced-motion',
];
for (const token of required) {
  if (!source.includes(token)) throw new Error('conversation bundle missing Hermes ' + token);
}

const hasRegions = source.includes('//#region ');
const panel = hasRegions ? emittedRegion(source, 'skeleton/ConversationMainPanel.tsx') : source;
if (!/PhoenixBackground,[\s\S]*?working:\s*session\?\.running\s*===\s*true/.test(panel)) {
  throw new Error('conversation bundle is disconnected from live turn state');
}

let css = source;
if (hasRegions) {
  const cssRegion = emittedRegion(source, 'ConversationRoot.module.css.mjs');
  const literal = cssRegion.match(/const css\$\d+ = ("(?:\\.|[^"\\])*");/)?.[1];
  if (!literal) throw new Error('missing production CSS');
  css = JSON.parse(literal);
}
const isolated = /isolation:\s*isolate/.test(css);
const nonInteractive = /phoenixBackground\{[^}]*z-index:\s*0[^}]*pointer-events:\s*none/.test(css);
const foregroundAbove = /:not\([^)]*phoenixBackground\)\{z-index:\s*1/.test(css);
if (!isolated || !nonInteractive || !foregroundAbove) {
  throw new Error('unsafe Hermes background stacking');
}
if (css.includes('dsh-conversation-ambient-drift')) {
  throw new Error('obsolete generic wash remains');
}
console.log('verify-conversation-bundle: actual Hermes patterns, safe stacking and live activity present in ' + bundle);
