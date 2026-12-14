import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { CONNECTION_TRIGGER, checkConnection, resetConnectionStatus } from '../src/monitor.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ controller_host: '192.168.1.50', blinds: 'Salon=123456.1' });
const declarationOf = (list, key) => manifest[list].find((entry) => entry.key === key);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

function mockFetch(t, behavior) {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(new URL(url));
    return behavior();
  });
  return urls;
}

test('control_blind sends the command and returns the declared outputs', async (t) => {
  const urls = mockFetch(t, () => ({ ok: true, status: 200 }));
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  const outputs = await SCENE_ACTIONS.control_blind(gladys, {
    fields: { device: device.external_id, command: 'open' },
    config,
  });
  assert.deepEqual(outputs, { sent: true });
  assert.equal(urls[0].searchParams.get('command'), '123456.1-up');
  const declared = keysOf(declarationOf('scene_actions', 'control_blind').outputs);
  assert.ok(Object.keys(outputs).every((key) => declared.includes(key)));
});

test('set_blind_position moves the blind to the position', async (t) => {
  const urls = mockFetch(t, () => ({ ok: true, status: 200 }));
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  const outputs = await SCENE_ACTIONS.set_blind_position(gladys, {
    fields: { device: device.external_id, position: 25 },
    config,
  });
  assert.deepEqual(outputs, { sent: true });
  assert.equal(urls[0].searchParams.get('command'), '123456.1-75-po');
});

test('a scene action on an unknown blind fails', async () => {
  await assert.rejects(
    SCENE_ACTIONS.control_blind(createFakeGladys(), {
      fields: { device: 'nope', command: 'open' },
      config,
    }),
    /Unknown blind/,
  );
});

test('the connection trigger fires on a change only, with declared keys', async (t) => {
  let up = true;
  mockFetch(t, () => {
    if (!up) throw new Error('down');
    return { ok: true, status: 404 };
  });
  resetConnectionStatus();
  const gladys = createFakeGladys();
  await checkConnection(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'online at startup is not a change');
  await checkConnection(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no change, no event');
  up = false;
  await checkConnection(gladys, config);
  up = true;
  await checkConnection(gladys, config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => [e.key, e.data.status]),
    [
      [CONNECTION_TRIGGER, 'offline'],
      [CONNECTION_TRIGGER, 'online'],
    ],
  );
  const trigger = declarationOf('scene_triggers', CONNECTION_TRIGGER);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const key of Object.keys(gladys.fake.sceneEvents[0].data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared`);
  }
  resetConnectionStatus();
});

test('an unconfigured controller is never checked', async () => {
  const gladys = createFakeGladys();
  assert.equal(await checkConnection(gladys, normalizeConfig()), null);
});
