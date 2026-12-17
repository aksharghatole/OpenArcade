import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('shell activation preserves game and unrelated caches', async () => {
  const handlers = new Map();
  const deleted = [];
  let claimed = false;
  const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const current = /const CACHE='([^']+)'/.exec(source)[1];
  const old = 'openarcade-shell-three-game-library-v1';
  runInNewContext(source, {
    URL,
    self: {
      registration: { scope: 'https://example.test/OpenArcade/' },
      addEventListener: (name, handler) => handlers.set(name, handler),
      clients: { claim: async () => { claimed = true; } }
    },
    caches: {
      keys: async () => [current, old, 'openarcade-game-bh2-v1', 'other-app'],
      delete: async key => { deleted.push(key); return true; }
    }
  });
  let activation;
  handlers.get('activate')({ waitUntil: promise => { activation = promise; } });
  await activation;
  assert.deepEqual(deleted, [old]);
  assert.equal(claimed, true);
});
