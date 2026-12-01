'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const workerSource = fs.readFileSync(path.join(__dirname, '../src/index.js'), 'utf8');
const workerModuleSource = workerSource.replace(
  "import { handleCanary } from './canary.js';",
  'const handleCanary = async () => null;'
);
assert.notEqual(workerModuleSource, workerSource, 'replace the canary import for this isolated worker test');
const workerUrl = `data:text/javascript;base64,${Buffer.from(workerModuleSource).toString('base64')}`;

let worker;
test('loads the worker module', async () => {
  worker = (await import(workerUrl)).default;
});

test('adds the existing CSP and COOP to successful HTML', async () => {
  const response = await worker.fetch(
    new Request('https://sguardissimi.com/', { headers: { Accept: 'text/html' } }),
    { ASSETS: { fetch: async () => new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }) } },
    {}
  );

  assert.equal(response.headers.get('Cross-Origin-Opener-Policy'), 'same-origin');
  assert.equal(response.headers.get('Strict-Transport-Security'), 'max-age=63072000; includeSubDomains; preload');
  assert.match(response.headers.get('Content-Security-Policy'), /script-src 'self'/);
  assert.equal(response.headers.get('Content-Security-Policy-Report-Only'), "require-trusted-types-for 'script'");
  assert.match(response.headers.get('Link'), /rel="api-catalog"/);
  assert.equal(await response.text(), '<!doctype html>');
});

test('adds baseline security headers to static assets without applying document CSP', async () => {
  const response = await worker.fetch(
    new Request('https://sguardissimi.com/js/home-archive.js'),
    { ASSETS: { fetch: async () => new Response('archive script', { headers: { 'Content-Type': 'text/javascript' } }) } },
    {}
  );

  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(response.headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.equal(response.headers.get('Content-Security-Policy'), null);
  assert.equal(await response.text(), 'archive script');
});

test('preserves error responses while adding baseline security headers', async () => {
  const response = await worker.fetch(
    new Request('https://sguardissimi.com/missing'),
    { ASSETS: { fetch: async () => new Response('not found', { status: 404, headers: { 'Content-Type': 'text/plain' } }) } },
    {}
  );

  assert.equal(response.status, 404);
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(await response.text(), 'not found');
});

test('keeps Markdown negotiation and adds baseline headers', async () => {
  let fetchedUrl;
  const response = await worker.fetch(
    new Request('https://sguardissimi.com/articles/example', { headers: { Accept: 'text/markdown' } }),
    {
      ASSETS: {
        fetch: async url => {
          fetchedUrl = new URL(url).pathname;
          return new Response('# Article', { headers: { 'Content-Type': 'text/plain' } });
        }
      }
    },
    {}
  );

  assert.equal(fetchedUrl, '/articles-md/example.md');
  assert.equal(response.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
  assert.equal(response.headers.get('Strict-Transport-Security'), 'max-age=63072000; includeSubDomains; preload');
  assert.equal(await response.text(), '# Article');
});
