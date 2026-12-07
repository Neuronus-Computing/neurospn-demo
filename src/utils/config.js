/**
 * config.js — app-wide constants for NeuroSPN (public UI demo).
 * Import from any ES module in the extension. Never hardcode these values elsewhere.
 *
 * This public build uses local JSON fixtures only — there is no live API backend.
 */

/** Demo mode marker — no remote API. Kept for service worker log lines. */
export const API_BASE_URL = 'demo://local-json';

export const NODE_VERSION = '1.0.0';

/** How often the service worker sends a heartbeat (in minutes). 0.5 = 30 seconds. */
export const HEARTBEAT_INTERVAL_MINUTES = 0.5;

/** chrome.alarms name for the periodic heartbeat. */
export const ALARM_NAME_HEARTBEAT = 'neurovpn_heartbeat';

/** chrome.alarms name for the periodic server health check. */
export const ALARM_NAME_HEALTH_CHECK = 'neurovpn_health_check';

/** Default SOCKS5 proxy port. Used when fixtures do not return a proxy_port. */
export const DEFAULT_PROXY_PORT = 1080;

/** Default HTTP CONNECT proxy port. Fallback when SOCKS5 is unavailable. */
export const DEFAULT_HTTP_PROXY_PORT = 8888;

/** Demo NeuroGrid host (local only — not a real relay). */
export const NEUROGRID_HOST = '127.0.0.1';

/** NeuroGrid SOCKS5 listener port. */
export const NEUROGRID_SOCKS5_PORT = 1080;

/** NeuroGrid HTTP CONNECT listener port. */
export const NEUROGRID_HTTP_PORT = 3128;
