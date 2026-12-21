import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  createMeowLabClient,
  getServers,
  getServerBySlug,
  getSafetyIndex,
  checkProjectSafety,
} from '../dist/index.js';

const require = createRequire(import.meta.url);
const cjs = require('../dist/index.cjs');

assert.equal(typeof cjs.getServers, 'function', 'CJS getServers export missing');
assert.equal(typeof cjs.createMeowLabClient, 'function', 'CJS createMeowLabClient export missing');

const res = await getServers({ limit: 5, compact: true, lang: 'en' });
assert.ok(Array.isArray(res.servers) && res.servers.length === 5, 'Expected 5 servers');
assert.ok(res.total >= 1000, `Expected 1000+ total servers, got ${res.total}`);

const client = createMeowLabClient({ lang: 'uk', cacheTtlMs: 30_000 });
const offline = await client.getServers({ mode: 'offline', limit: 3, compact: true });
assert.ok(offline.servers.every((s) => s.accessMode === 'offline'), 'Expected offline servers only');

const hyping = await getServerBySlug('2b2t');
assert.ok(hyping && hyping.slug === '2b2t', 'Expected to find 2b2t by slug');

const safety = await getSafetyIndex({ status: 'verified' });
assert.ok(Array.isArray(safety.projects) && safety.projects.length > 0, 'Expected verified projects');

const xmclSafety = await checkProjectSafety('xmcl');
assert.ok(xmclSafety && xmclSafety.slug === 'xmcl', 'Expected xmcl safety entry');

console.log(`ALL SDK TESTS PASSED! (total servers: ${res.total}, offline sample: ${offline.servers.length}, verified projects: ${safety.projects.length})`);
