import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  FEATURE,
  SHUTTER_STATE,
  buildDiscoveredDevices,
  findBlind,
  moveAllBlinds,
  setValue,
} from '../src/devices/index.js';
import { buildCommandUrl, positionCommand } from '../src/neo.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({
  controller_host: '192.168.1.50',
  blinds: 'Living room=123456.1; Bedroom=123456.2',
});

// Record the requests instead of reaching a controller.
function mockController(t, { ok = true } = {}) {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(new URL(url));
    return { ok, status: ok ? 200 : 500 };
  });
  return urls;
}
const commandsOf = (urls) => urls.map((url) => url.searchParams.get('command'));

test('one device per configured blind, none without configuration', () => {
  const gladys = createFakeGladys();
  assert.equal(buildDiscoveredDevices(gladys, config).length, 2);
  assert.equal(buildDiscoveredDevices(gladys, normalizeConfig()).length, 0);
});

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 2);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(createFakeGladys(), config)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('a blind exposes a shutter state and position', () => {
  const [device] = buildDiscoveredDevices(createFakeGladys(), config);
  assert.deepEqual(
    device.features.map((f) => [f.category, f.type]),
    [
      [DEVICE_FEATURE_CATEGORIES.SHUTTER, DEVICE_FEATURE_TYPES.SHUTTER.STATE],
      [DEVICE_FEATURE_CATEGORIES.SHUTTER, DEVICE_FEATURE_TYPES.SHUTTER.POSITION],
    ],
  );
});

test('external ids come from the Neo code, not from the name', () => {
  const gladys = createFakeGladys();
  const renamed = normalizeConfig({ ...config, blinds: 'Lounge=123456.1' });
  const before = buildDiscoveredDevices(gladys, config)[0].external_id;
  const after = buildDiscoveredDevices(gladys, renamed)[0].external_id;
  assert.equal(before, after);
});

test('positionCommand converts Gladys openness to Neo closing percentage', () => {
  assert.equal(positionCommand(100), '0-po');
  assert.equal(positionCommand(0), '100-po');
  assert.equal(positionCommand(30), '70-po');
  assert.equal(positionCommand(250), '0-po');
});

test('buildCommandUrl targets the local API with a 6-digit hash', () => {
  const url = new URL(buildCommandUrl(config, '123456.1', 'up'));
  assert.equal(url.origin, 'http://192.168.1.50:8838');
  assert.equal(url.pathname, '/neo/v1/transmit');
  assert.equal(url.searchParams.get('command'), '123456.1-up');
  assert.match(url.searchParams.get('hash'), /^\d{6}$/);
});

test('onSetValue open / close / stop send the command and publish the state', async (t) => {
  const urls = mockController(t);
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  const state = device.features.find((f) => f.external_id.endsWith(FEATURE.STATE));
  for (const value of [SHUTTER_STATE.OPEN, SHUTTER_STATE.CLOSE, SHUTTER_STATE.STOP]) {
    await setValue(gladys, config, { device, feature: state, value });
  }
  assert.deepEqual(commandsOf(urls), ['123456.1-up', '123456.1-dn', '123456.1-sp']);
  assert.equal(gladys.fake.lastState(state.external_id), SHUTTER_STATE.STOP);
});

test('onSetValue on the position sends a Neo position and publishes it', async (t) => {
  const urls = mockController(t);
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  const position = device.features.find((f) => f.external_id.endsWith(FEATURE.POSITION));
  await setValue(gladys, config, { device, feature: position, value: 40 });
  assert.deepEqual(commandsOf(urls), ['123456.1-60-po']);
  assert.equal(gladys.fake.lastState(position.external_id), 40);
});

test('a refused command fails and publishes nothing', async (t) => {
  mockController(t, { ok: false });
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  const state = device.features[0];
  await assert.rejects(setValue(gladys, config, { device, feature: state, value: 1 }), /HTTP 500/);
  assert.equal(gladys.fake.states.length, 0);
});

test('commands need a configured controller, and a known blind', async (t) => {
  mockController(t);
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  const unset = normalizeConfig({ blinds: config.blinds });
  await assert.rejects(
    setValue(gladys, unset, { device, feature: device.features[0], value: 1 }),
    /not configured/,
  );
  await assert.rejects(
    setValue(gladys, config, { device: { external_id: 'nope' }, feature: {}, value: 1 }),
    /Unknown blind/,
  );
  assert.equal(findBlind(gladys, config, 'nope'), undefined);
});

test('moveAllBlinds reaches every blind and counts the successes', async (t) => {
  const urls = mockController(t);
  const gladys = createFakeGladys();
  assert.equal(await moveAllBlinds(gladys, config, 'close'), 2);
  assert.deepEqual(commandsOf(urls), ['123456.1-dn', '123456.2-dn']);
});
