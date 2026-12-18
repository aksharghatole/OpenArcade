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


test('offline shell fallback never substitutes the catalogue for a game route', async () => {
  const handlers = new Map();
  const matched = [];
  const cached = new Response('player shell');
  runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), {
    URL, Response,
    self: {
      registration: { scope: 'https://example.test/OpenArcade/' },
      addEventListener: (name, handler) => handlers.set(name, handler)
    },
    fetch: async () => { throw new Error('offline'); },
    caches: { open: async () => ({
      match: async key => { matched.push(key); return cached; }
    }) }
  });
  const dispatch = (url, method = 'GET') => {
    let response;
    handlers.get('fetch')({
      request: { url, method },
      respondWith: promise => { response = promise; }
    });
    return response;
  };
  assert.equal(dispatch('https://example.test/OpenArcade/games/missing/index.html'), undefined);
  assert.equal(dispatch('https://example.test/other/index.html'), undefined);
  assert.equal(dispatch('https://other.test/OpenArcade/play.html'), undefined);
  assert.equal(dispatch('https://example.test/OpenArcade/play.html', 'POST'), undefined);
  assert.deepEqual(matched, []);
  assert.equal(await dispatch('https://example.test/OpenArcade/play.html?id=bh2'), cached);
  assert.deepEqual(matched, ['https://example.test/OpenArcade/play.html']);
});
