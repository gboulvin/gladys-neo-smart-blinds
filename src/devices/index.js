// -----------------------------------------------------------------------------
// Blinds. Each blind configured by the user (name + Neo code) is one Gladys
// device with two features:
//   - `state`: open (1) / stop (0) / close (-1), the Gladys shutter vocabulary;
//   - `position`: 0 (closed) to 100 (open).
// The Neo controller cannot report where a blind is: the integration publishes
// the position it commanded (`has_feedback: true`, "assumed state").
//
// The external id is built from the Neo code (controller id + channel): it
// never changes when the user renames a blind.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  createLogger,
} from '@gladysassistant/integration-sdk';
import { parseBlinds } from '../config.js';
import { NEO_COMMANDS, positionCommand, sendCommand } from '../neo.js';

const logger = createLogger({ name: 'blinds' });

export const DEVICE_TYPE = 'blind';
export const FEATURE = { STATE: 'state', POSITION: 'position' };
// Gladys shutter state values.
export const SHUTTER_STATE = { CLOSE: -1, STOP: 0, OPEN: 1 };

export function buildDevice(gladys, blind) {
  const ids = gladys.externalIds(DEVICE_TYPE, blind.code);
  return {
    name: blind.name,
    external_id: ids.device,
    features: [
      {
        name: 'State',
        external_id: ids.feature(FEATURE.STATE),
        category: DEVICE_FEATURE_CATEGORIES.SHUTTER,
        type: DEVICE_FEATURE_TYPES.SHUTTER.STATE,
        min: -1,
        max: 1,
        read_only: false,
        has_feedback: true,
        keep_history: false,
      },
      {
        name: 'Position',
        external_id: ids.feature(FEATURE.POSITION),
        category: DEVICE_FEATURE_CATEGORIES.SHUTTER,
        type: DEVICE_FEATURE_TYPES.SHUTTER.POSITION,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: false,
        has_feedback: true,
        keep_history: true,
      },
    ],
  };
}

/** Discovery payload: one device per configured blind. */
export function buildDiscoveredDevices(gladys, config) {
  return parseBlinds(config.blinds).map((blind) => buildDevice(gladys, blind));
}

/** Find a configured blind from a device external_id. */
export function findBlind(gladys, config, externalId) {
  return parseBlinds(config.blinds).find(
    (blind) => gladys.externalIds(DEVICE_TYPE, blind.code).device === externalId,
  );
}

/**
 * Move a blind: `open`, `close`, `stop` or a position (0-100), then publish
 * the assumed state. Throws when the controller does not take the command.
 */
export async function moveBlind(gladys, config, blind, { command, position }) {
  const ids = gladys.externalIds(DEVICE_TYPE, blind.code);
  if (position !== undefined) {
    const level = Math.max(0, Math.min(100, Math.round(position)));
    logger.info(`Blind ${blind.code} -> ${level}%`);
    await sendCommand(config, blind.code, positionCommand(level));
    await gladys.publishState(ids.feature(FEATURE.POSITION), level);
    const state = level === 0 ? SHUTTER_STATE.CLOSE : SHUTTER_STATE.OPEN;
    await gladys.publishState(ids.feature(FEATURE.STATE), state);
    return;
  }
  logger.info(`Blind ${blind.code} -> ${command}`);
  if (command === 'open') {
    await sendCommand(config, blind.code, NEO_COMMANDS.OPEN);
    await gladys.publishState(ids.feature(FEATURE.POSITION), 100);
    await gladys.publishState(ids.feature(FEATURE.STATE), SHUTTER_STATE.OPEN);
  } else if (command === 'close') {
    await sendCommand(config, blind.code, NEO_COMMANDS.CLOSE);
    await gladys.publishState(ids.feature(FEATURE.POSITION), 0);
    await gladys.publishState(ids.feature(FEATURE.STATE), SHUTTER_STATE.CLOSE);
  } else if (command === 'stop') {
    // The position of a stopped blind is unknown: only the state changes.
    await sendCommand(config, blind.code, NEO_COMMANDS.STOP);
    await gladys.publishState(ids.feature(FEATURE.STATE), SHUTTER_STATE.STOP);
  } else {
    throw new Error(`Unknown command: ${command}`);
  }
}

/** Handler of Gladys' `onSetValue`: a click on the state or the position. */
export async function setValue(gladys, config, { device, feature, value }) {
  const blind = findBlind(gladys, config, device.external_id);
  if (!blind) {
    throw new Error(`Unknown blind ${device.external_id}`);
  }
  const ids = gladys.externalIds(DEVICE_TYPE, blind.code);
  if (feature.external_id === ids.feature(FEATURE.POSITION)) {
    return moveBlind(gladys, config, blind, { position: Number(value) });
  }
  if (feature.external_id === ids.feature(FEATURE.STATE)) {
    const command = { [SHUTTER_STATE.OPEN]: 'open', [SHUTTER_STATE.CLOSE]: 'close' }[value];
    return moveBlind(gladys, config, blind, { command: command ?? 'stop' });
  }
  throw new Error(`Unknown feature ${feature.external_id}`);
}

/** Send the same command to every configured blind; resolves how many took it. */
export async function moveAllBlinds(gladys, config, command) {
  let done = 0;
  for (const blind of parseBlinds(config.blinds)) {
    try {
      await moveBlind(gladys, config, blind, { command });
      done += 1;
    } catch (err) {
      logger.warn(`Blind ${blind.code}: ${err.message}`);
    }
  }
  return done;
}
