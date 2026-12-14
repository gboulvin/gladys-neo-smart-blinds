// -----------------------------------------------------------------------------
// Client of the local HTTP API of the Neo Smart Controller (port 8838):
//   GET /neo/v1/transmit?command=<blind code>-<command>&hash=<random>
// Commands: `up` (open), `dn` (close), `sp` (stop) and `<percent>-po` (go to a
// position; Neo counts the percentage of CLOSING, so 0 is fully open).
// Everything stays on the home network: no cloud, no account.
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 4000;

export const NEO_COMMANDS = { OPEN: 'up', CLOSE: 'dn', STOP: 'sp' };

/** Gladys position (100 = open) -> Neo `po` command. */
export function positionCommand(position) {
  const open = Math.max(0, Math.min(100, Math.round(Number(position))));
  return `${100 - open}-po`;
}

export function isConfigured(config) {
  return config.controller_host !== '';
}

function baseUrl(config) {
  return `http://${config.controller_host}:${config.controller_port}`;
}

// The controller wants a random 6-digit hash on each request.
const randomHash = () => String(Math.floor(100000 + Math.random() * 900000));

export function buildCommandUrl(config, code, command) {
  const query = new URLSearchParams({ command: `${code}-${command}`, hash: randomHash() });
  return `${baseUrl(config)}/neo/v1/transmit?${query}`;
}

/** Send one command to one blind. Throws when the controller refuses or is unreachable. */
export async function sendCommand(config, code, command) {
  if (!isConfigured(config)) {
    throw new Error('The controller address is not configured');
  }
  const response = await fetch(buildCommandUrl(config, code, command), {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`The controller answered HTTP ${response.status}`);
  }
}

/** True when the controller answers at all (any HTTP answer means it is up). */
export async function pingController(config) {
  if (!isConfigured(config)) return false;
  try {
    await fetch(`${baseUrl(config)}/`, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    return true;
  } catch {
    return false;
  }
}
