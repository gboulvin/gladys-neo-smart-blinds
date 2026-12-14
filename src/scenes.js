// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. Fields arrive resolved; the outputs are scalars. A scene action
// never fires a scene event (it would loop).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { findBlind, moveBlind } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

async function run(gladys, config, externalId, move) {
  const blind = findBlind(gladys, config, externalId);
  if (!blind) {
    throw new Error(`Unknown blind ${externalId}`);
  }
  await moveBlind(gladys, config, blind, move);
  return { sent: true };
}

export const SCENE_ACTIONS = {
  async control_blind(gladys, { fields, config }) {
    logger.info(`Scene action control_blind <- ${fields.device} ${fields.command}`);
    return run(gladys, config, fields.device, { command: fields.command });
  },
  async set_blind_position(gladys, { fields, config }) {
    logger.info(`Scene action set_blind_position <- ${fields.device} ${fields.position}`);
    return run(gladys, config, fields.device, { position: Number(fields.position) });
  },
};
