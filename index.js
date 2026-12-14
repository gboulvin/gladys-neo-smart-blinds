// -----------------------------------------------------------------------------
// Entry point of the Neo Smart Blinds integration: SDK wiring only. Handlers are
// registered BEFORE connect(); the logic lives in src/.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { buildDiscoveredDevices, setValue } from './src/devices/index.js';
import { checkConnection, resetConnectionStatus, startMonitor } from './src/monitor.js';
import { isConfigured } from './src/neo.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { MESSAGES } from './src/text.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();
let stopMonitor = null;

const publishDevices = () =>
  gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));

function restartMonitor() {
  stopMonitor?.();
  resetConnectionStatus();
  stopMonitor = startMonitor(
    gladys,
    () => config,
    () => refreshWidgets(gladys),
  );
}

// Gladys asks for the list of devices (Discovery tab).
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the configured blinds');
  await publishDevices();
});

// The user acts on a blind.
gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  await setValue(gladys, config, { device, feature, value });
});

// Configuration screen button.
gladys.onAction('test_connection', async () => {
  if (!isConfigured(config)) return MESSAGES.notConfigured;
  return (await checkConnection(gladys, config)) === 'online' ? MESSAGES.online : MESSAGES.offline;
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  // The list of blinds may have changed (upsert by external_id).
  await publishDevices();
  restartMonitor();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await publishDevices();
    restartMonitor();
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, prüfen Sie die Logs der Integration.',
        es: 'La inicialización falló, consulte los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.on('disconnected', () => {
  stopMonitor?.();
  stopMonitor = null;
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  stopMonitor?.();
});

logger.info('Starting the Neo Smart Blinds integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
