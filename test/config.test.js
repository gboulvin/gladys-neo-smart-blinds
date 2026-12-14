import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, parseBlinds, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the host and coerces the port', () => {
  const config = normalizeConfig({ controller_host: ' 192.168.1.50 ', controller_port: '9000' });
  assert.equal(config.controller_host, '192.168.1.50');
  assert.equal(config.controller_port, 9000);
});

test('normalizeConfig falls back to the default port when it is invalid', () => {
  assert.equal(normalizeConfig({ controller_port: 'abc' }).controller_port, 8838);
  assert.equal(normalizeConfig({ controller_port: 70000 }).controller_port, 8838);
});

test('parseBlinds reads names and codes separated by lines, commas or semicolons', () => {
  const blinds = parseBlinds('Living room=123456.1\nBedroom=123456.2; Office = 123456.3');
  assert.deepEqual(blinds, [
    { name: 'Living room', code: '123456.1' },
    { name: 'Bedroom', code: '123456.2' },
    { name: 'Office', code: '123456.3' },
  ]);
});

test('parseBlinds uses the code as name, and ignores invalid and duplicate entries', () => {
  const blinds = parseBlinds('123456.1\nBad=a b\nOther=123456.1\n\n=\nBad/code=../x');
  assert.deepEqual(blinds, [{ name: '123456.1', code: '123456.1' }]);
});
