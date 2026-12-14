// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest. This module provides defaults, normalizes the received object
// and parses the list of blinds.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  controller_host: '',
  // Port of the local HTTP API of the Neo Smart Controller.
  controller_port: 8838,
  // One blind per line (or separated by commas / semicolons): `Name=code`.
  blinds: '',
};

/**
 * Merge the user config with the defaults, forcing the types (a form can send
 * numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const port = Number(raw.controller_port ?? DEFAULT_CONFIG.controller_port);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    controller_host: String(raw.controller_host ?? DEFAULT_CONFIG.controller_host).trim(),
    controller_port: Number.isInteger(port) && port > 0 && port < 65536 ? port : 8838,
    blinds: String(raw.blinds ?? DEFAULT_CONFIG.blinds),
  };
}

/**
 * Parse the `blinds` setting: `Living room=123456.1; Bedroom=123456.2`.
 * The code is what the Neo controller knows the blind by (controller id, dot,
 * channel). Invalid or duplicate entries are ignored; a missing name falls
 * back to the code.
 * @returns {{ name: string, code: string }[]}
 */
export function parseBlinds(text) {
  const blinds = [];
  const seen = new Set();
  for (const entry of String(text ?? '').split(/[\n;,]+/)) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    const at = trimmed.lastIndexOf('=');
    const name = at === -1 ? '' : trimmed.slice(0, at).trim();
    const code = (at === -1 ? trimmed : trimmed.slice(at + 1)).trim();
    // The code ends up in a URL: keep it to what the controller uses.
    if (!/^[A-Za-z0-9._-]{1,40}$/.test(code) || seen.has(code)) continue;
    seen.add(code);
    blinds.push({ name: name.slice(0, 60) || code, code });
  }
  return blinds;
}
