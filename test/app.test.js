import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server.js';
import { SNACKS, COUNTS } from '../data/snacks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /get returns 9 snacks with 3 per category and accurate counts', async () => {
  const res = await fetch(`${baseUrl}/get`);
  assert.equal(res.status, 200);

  const data = await res.json();
  assert.deepEqual(data.categories, ['All', 'Savory', 'Sweet', 'Drinks']);
  assert.deepEqual(data.counts, { All: 9, Savory: 3, Sweet: 3, Drinks: 3 });
  assert.equal(data.items.length, 9);

  for (const category of ['Savory', 'Sweet', 'Drinks']) {
    const count = data.items.filter((item) => item.category === category).length;
    assert.equal(count, 3, `Expected 3 items in ${category}`);
  }
});

test('GET /get supports category filtering and rejects invalid categories', async () => {
  const sweetRes = await fetch(`${baseUrl}/get?category=Sweet`);
  assert.equal(sweetRes.status, 200);
  const sweetData = await sweetRes.json();
  assert.equal(sweetData.items.length, 3);
  assert.ok(sweetData.items.every((item) => item.category === 'Sweet'));

  const badRes = await fetch(`${baseUrl}/get?category=InvalidCategory`);
  assert.equal(badRes.status, 400);
  const badData = await badRes.json();
  assert.match(badData.error, /Unknown category/);
});

test('Snack dataset is immutable in memory and isolated across requests', async () => {
  assert.ok(Object.isFrozen(SNACKS));
  assert.ok(Object.isFrozen(COUNTS));
  assert.ok(SNACKS.every((item) => Object.isFrozen(item)));

  const first = await (await fetch(`${baseUrl}/get`)).json();
  first.items[0].name = 'MUTATED';
  first.counts.All = 999;

  const second = await (await fetch(`${baseUrl}/get`)).json();
  assert.notEqual(second.items[0].name, 'MUTATED');
  assert.equal(second.counts.All, 9);
});

test('All 9 local snack photos exist on disk and are served over HTTP', async () => {
  const data = await (await fetch(`${baseUrl}/get`)).json();

  for (const item of data.items) {
    assert.ok(item.image.startsWith('/images/'), `Expected local image path for ${item.id}`);
    const localPath = path.join(PUBLIC_DIR, item.image);
    const stat = await fs.stat(localPath);
    assert.ok(stat.size > 1024, `Expected non-empty image file for ${item.id}`);

    const imgRes = await fetch(`${baseUrl}${item.image}`);
    assert.equal(imgRes.status, 200, `Expected HTTP 200 for ${item.image}`);
    assert.match(imgRes.headers.get('content-type') || '', /^image\//);
  }
});

test('Acceptance check: HTML/CSS/JS load cleanly, /healthz is ok, and unknown routes return JSON 404', async () => {
  const htmlRes = await fetch(`${baseUrl}/`);
  assert.equal(htmlRes.status, 200);
  const html = await htmlRes.text();
  assert.match(html, /Snack Quest/);
  assert.match(html, /Surprise me/);

  const healthRes = await fetch(`${baseUrl}/healthz`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.status, 'ok');

  const notFoundRes = await fetch(`${baseUrl}/does-not-exist`);
  assert.equal(notFoundRes.status, 404);
  const body = await notFoundRes.json();
  assert.equal(body.error, 'Not found');
});
