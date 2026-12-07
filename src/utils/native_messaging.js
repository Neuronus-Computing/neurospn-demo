/**
 * native_messaging.js — wrapper for the NueroVPN Native Messaging host.
 *
 * @deprecated ALL exports in this file are deprecated for Phase 1 MVP.
 * NeuroSPN now routes exclusively through NeuroGrid (HTTP CONNECT + Basic auth).
 * No native host, no Tailscale join, no direct-to-node connections from the
 * browser extension. Restore and wire up these functions in Phase 2 when a
 * native helper app is shipped alongside the extension.
 *
 * The native host (`spn/native/neurovpn_host.py`) must be installed on the
 * user's machine before these functions work. Use `spn/native/install_host.py`
 * for one-time setup.
 *
 * All functions return null (never throw) when native messaging is unavailable
 * or the host returns an error. Callers must treat null as "feature not available"
 * and fall back gracefully.
 */

/** Chrome Native Messaging host name registered by install_host.py. */
const NATIVE_HOST_NAME = 'com.neurovpn.spn_host';

/** Maximum milliseconds to wait for a native host response. */
const NATIVE_TIMEOUT_MS = 10_000;

// ---------------------------------------------------------------------------
// Private transport helper
// ---------------------------------------------------------------------------

/**
 * Sends a single message to the native host and resolves with the response.
 * Resolves with null on any error (host not installed, timeout, lastError).
 *
 * @param {object} message - The message object to send.
 * @returns {Promise<object|null>}
 */
function _sendRaw(message) {
  return Promise.race([
    // Native message round-trip.
    new Promise((resolve) => {
      try {
        chrome.runtime.sendNativeMessage(NATIVE_HOST_NAME, message, (response) => {
          if (chrome.runtime.lastError) {
            console.warn(
              'NeuroSPN native messaging error:',
              chrome.runtime.lastError.message,
            );
            resolve(null);
          } else {
            resolve(response ?? null);
          }
        });
      } catch (err) {
        console.warn('NeuroSPN native messaging threw:', err.message);
        resolve(null);
      }
    }),

    // Timeout guard — resolves with null after NATIVE_TIMEOUT_MS.
    new Promise((resolve) => setTimeout(() => resolve(null), NATIVE_TIMEOUT_MS)),
  ]);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Sends an arbitrary message to the NueroVPN native messaging host.
 *
 * @deprecated Phase 2 only — not called by the MVP service worker.
 * @param {object} message - Message to send. Must include a `type` field.
 * @returns {Promise<object|null>}
 */
export async function sendNativeMessage(message) {
  return _sendRaw(message);
}

/**
 * Pings the native host to check whether it is installed and reachable.
 *
 * @deprecated Phase 2 only — not called by the MVP service worker.
 * @returns {Promise<boolean>} true if the host responds, false otherwise.
 */
export async function isNativeHostAvailable() {
  const response = await _sendRaw({ type: 'ping' });
  return response?.pong === true;
}

/**
 * Calls `tailscale up` via the native host to join the Headscale mesh.
 *
 * @deprecated Phase 2 only — not called by the MVP service worker.
 * @param {string} authKey   - Headscale pre-auth key.
 * @param {string} serverUrl - Headscale coordination server URL.
 * @returns {Promise<boolean>} true if `tailscale up` succeeded, false otherwise.
 */
export async function joinHeadscale(authKey, serverUrl) {
  const response = await _sendRaw({ type: 'tailscale_up', authKey, serverUrl });
  return response?.success === true;
}

/**
 * Reads the Tailscale CGNAT IP (100.64.x.x) assigned to this machine.
 *
 * @deprecated Phase 2 only — not called by the MVP service worker.
 * @returns {Promise<string|null>} IPv4 string or null if not available.
 */
export async function getTailscaleIp() {
  const response = await _sendRaw({ type: 'tailscale_ip' });
  return response?.ip ?? null;
}
