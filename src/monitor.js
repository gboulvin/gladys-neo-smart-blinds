// -----------------------------------------------------------------------------
// Connection monitor. The controller has no event stream: a light request every
// minute tells whether it answers. A CHANGE (never each check) fires the
// `controller_connection_changed` scene trigger.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { isConfigured, pingController } from './neo.js';

const logger = createLogger({ name: 'monitor' });

export const CONNECTION_TRIGGER = 'controller_connection_changed';
const CHECK_INTERVAL_MS = 60_000;

// null = not checked yet.
let lastStatus = null;

export const getConnectionStatus = () => lastStatus;
export const resetConnectionStatus = () => {
  lastStatus = null;
};

/** Check the controller once and fire the trigger when the status changed. */
export async function checkConnection(gladys, config, onChange) {
  if (!isConfigured(config)) return null;
  const status = (await pingController(config)) ? 'online' : 'offline';
  // The first check only fires when the controller is already down; a plain
  // "online" at startup is not a change.
  const changed = lastStatus === null ? status === 'offline' : status !== lastStatus;
  lastStatus = status;
  if (changed) {
    logger.info(`Controller ${status}`);
    // One event per transition: the core admits 300 events/minute.
    await gladys.publishSceneEvent(CONNECTION_TRIGGER, {
      status,
      host: config.controller_host,
    });
    onChange?.();
  }
  return status;
}

/** Start the periodic check; returns the cleanup function. */
export function startMonitor(gladys, getConfig, onChange) {
  const run = () =>
    checkConnection(gladys, getConfig(), onChange).catch((err) =>
      logger.error('Check failed', err),
    );
  run();
  const interval = setInterval(run, CHECK_INTERVAL_MS);
  return () => clearInterval(interval);
}
