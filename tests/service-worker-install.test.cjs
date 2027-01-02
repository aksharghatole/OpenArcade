'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('failed shell precache preserves the original error when cache cleanup also fails', async () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  const installError = new Error('shell asset fetch failed');
  const cleanupError = new Error('cache deletion failed');
  const listeners = new Map();
  let installPromise;
  let skipWaitingCalls = 0;
  let deleteCalls = 0;

  const self = {
    registration: { scope: 'https://example.test/arcade/' },
    addEventListener(type, listener) { listeners.set(type, listener); },
    skipWaiting() { skipWaitingCalls += 1; return Promise.resolve(); }
  };
  const caches = {
    open: async () => ({
      addAll: async () => { throw installError; }
    }),
    delete: async () => { deleteCalls += 1; throw cleanupError; }
  };

  vm.runInNewContext(source, { self, caches, URL });
  const install = listeners.get('install');
  assert.equal(typeof install, 'function');
  install({ waitUntil(promise) { installPromise = promise; } });

  await assert.rejects(installPromise, error => error === installError);
  assert.equal(deleteCalls, 1, 'the incomplete versioned shell cache is cleaned up');
  assert.equal(skipWaitingCalls, 0, 'a worker with an incomplete shell must not activate');
});
