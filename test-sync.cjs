const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const assert = require('node:assert/strict');

(async () => {
  const elements = new Map();
  const element = id => { if (!elements.has(id)) elements.set(id, { classList: { add() {}, remove() {} } }); return elements.get(id); };
  const calls = [], statuses = [];
  let errors = [], loaded, fail = false;
  const pack = { colors: ['Cyan'], levels: [{ name: 'Kıvrım ☀', pipes: [], queue: [] }] };
  const context = {
    window: {}, document: { getElementById: element }, TextEncoder, TextDecoder, Uint8Array,
    btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'),
    confirm: () => true, setTimeout, clearTimeout,
    fetch: async (url, options) => {
      calls.push({ url, options });
      if (fail) return { ok: false, status: 409 };
      return { ok: true, status: 200, json: async () => options.method === 'PUT'
        ? { content: { sha: 'new-sha' } }
        : { sha: 'old-sha', content: Buffer.from(JSON.stringify(pack)).toString('base64') } };
    }
  };
  runInNewContext(readFileSync(__dirname + '/level-sync.js', 'utf8'), context);
  const sync = context.window.createLevelSync({ getPack: () => pack, loadPack: p => { loaded = p; }, validationErrors: () => errors, status: s => statuses.push(s) });
  await sync.open();
  element('syncToken').value = 'test-token'; element('syncToken').oninput();
  await element('syncPublish').onclick();
  let put = calls.find(c => c.options.method === 'PUT');
  const body = JSON.parse(put.options.body);
  assert.equal(body.sha, 'old-sha');
  assert.deepEqual(JSON.parse(Buffer.from(body.content, 'base64').toString('utf8')), pack);
  assert.equal(put.options.headers.Authorization, 'Bearer test-token');
  const count = calls.length;
  errors = [2]; await element('syncPublish').onclick();
  assert.equal(calls.length, count); assert.match(element('syncMessage').textContent, /levels: 2/);
  errors = []; fail = true; await element('syncPublish').onclick();
  assert.match(element('syncMessage').textContent, /changed/);
  fail = false; await element('syncLoad').onclick();
  assert.deepEqual(JSON.parse(JSON.stringify(loaded)), pack);
  assert.equal(element('syncAuto').checked, false);
  console.log('PASS: Unicode round-trip, authenticated publish, SHA concurrency, validation guard, conflict message, load published, auto-publish pause.');
})().catch(error => { console.error(error); process.exitCode = 1; });
