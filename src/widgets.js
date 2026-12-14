// -----------------------------------------------------------------------------
// Dashboard widget: connection of the controller, live position of the blinds
// (device-bound tiles) and open / stop / close buttons for all the blinds.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { DEVICE_TYPE, FEATURE, moveAllBlinds } from './devices/index.js';
import { parseBlinds } from './config.js';
import { getConnectionStatus } from './monitor.js';
import { isConfigured } from './neo.js';
import { MESSAGES, msg } from './text.js';

const logger = createLogger({ name: 'widgets' });

export const BLINDS_WIDGET = 'blinds_overview';

// The core keeps 4 tiles next to a status list and 3 buttons (8 components).
const MAX_TILES = 4;
const ACTIONS = { OPEN_ALL: 'open_all', STOP_ALL: 'stop_all', CLOSE_ALL: 'close_all' };
const COMMAND_OF = { open_all: 'open', stop_all: 'stop', close_all: 'close' };

const CONNECTION = {
  online: { value: msg('Online', 'En ligne', 'Online', 'En línea'), color: WIDGET_COLORS.SUCCESS },
  offline: {
    value: msg('Offline', 'Hors ligne', 'Offline', 'Sin conexión'),
    color: WIDGET_COLORS.DANGER,
  },
  unknown: {
    value: msg('Unknown', 'Inconnu', 'Unbekannt', 'Desconocido'),
    color: WIDGET_COLORS.NEUTRAL,
  },
};

const button = (key, label, icon, style) => ({
  type: 'button',
  label,
  icon,
  style,
  action: { key },
});

export const WIDGETS = {
  [BLINDS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${BLINDS_WIDGET}`);
      const connection = isConfigured(config)
        ? CONNECTION[getConnectionStatus() ?? 'unknown']
        : CONNECTION.unknown;
      const blinds = parseBlinds(config.blinds);
      return {
        // The connection row changes with the monitor, which nudges the widget.
        ttl_seconds: 120,
        components: [
          // Live tiles: they follow the published positions by themselves.
          ...blinds.slice(0, MAX_TILES).map((blind) => ({
            type: 'value',
            label: blind.name.slice(0, 24),
            icon: 'sliders',
            device_feature: gladys.externalIds(DEVICE_TYPE, blind.code).feature(FEATURE.POSITION),
          })),
          {
            type: 'status',
            items: [
              {
                label: msg('Controller', 'Contrôleur', 'Controller', 'Controlador'),
                icon: 'wifi',
                ...connection,
              },
            ],
          },
          button(
            ACTIONS.OPEN_ALL,
            msg('Open all', 'Tout ouvrir', 'Alle öffnen', 'Abrir todo'),
            'arrow-up',
            'primary',
          ),
          button(
            ACTIONS.STOP_ALL,
            msg('Stop all', 'Tout arrêter', 'Alle stoppen', 'Parar todo'),
            'square',
            'secondary',
          ),
          button(
            ACTIONS.CLOSE_ALL,
            msg('Close all', 'Tout fermer', 'Alle schließen', 'Cerrar todo'),
            'arrow-down',
            'secondary',
          ),
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${BLINDS_WIDGET}.${actionKey}`);
      const command = COMMAND_OF[actionKey];
      if (!command) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      if (!isConfigured(config)) return MESSAGES.notConfigured;
      if (parseBlinds(config.blinds).length === 0) return MESSAGES.noBlinds;
      const done = await moveAllBlinds(gladys, config, command);
      return done > 0 ? MESSAGES.sent : MESSAGES.offline;
    },
  },
};

/** Ask the core to re-pull the widgets now (config or connection changed). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
