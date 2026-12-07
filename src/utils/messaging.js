/**
 * messaging.js — chrome.runtime message helpers for NeuroSPN.
 *
 * Message flow:
 *   popup.js  →  sendToBackground(type)  →  service_worker.js
 *   service_worker.js  →  broadcastStatus(state)  →  popup.js
 */

// ---------------------------------------------------------------------------
// Message type constants
// ---------------------------------------------------------------------------

/** Popup requests the service worker to connect to an exit node (auto-select). */
export const MSG_CONNECT = 'NEUROVPN_CONNECT';

/** Popup requests connection to a specific node by ID. Payload: { nodeId: string } */
export const MSG_CONNECT_TO_NODE = 'NEUROVPN_CONNECT_TO_NODE';

/** Popup requests the service worker to disconnect and clear the proxy. */
export const MSG_DISCONNECT = 'NEUROVPN_DISCONNECT';

/** Popup requests the current state snapshot from the service worker. */
export const MSG_GET_STATUS = 'NEUROVPN_GET_STATUS';

/** Popup requests the list of currently active nodes. */
export const MSG_GET_NODES = 'NEUROVPN_GET_NODES';

/** Service worker broadcasts a state change to all open extension pages. */
export const MSG_STATUS_UPDATE = 'NEUROVPN_STATUS_UPDATE';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Sends a message to the background service worker and returns its response.
 *
 * @param {string} type - one of the MSG_* constants
 * @param {object} [payload]
 * @returns {Promise<object>}
 */
export function sendToBackground(type, payload = {}) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type, payload }, (response) => {

      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}

/**
 * Registers a listener for incoming chrome.runtime messages.
 *
 * @param {function(message: object, sender: object, sendResponse: function): void} handler
 */
export function onMessage(handler) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    handler(message, sender, sendResponse);
    return true; // keep channel open for async sendResponse
  });
}

/**
 * Broadcasts the current state to all open extension pages (e.g. the popup).
 * Silently swallows errors when no pages are listening.
 *
 * @param {object} state
 */
export function broadcastStatus(state) {
  chrome.runtime.sendMessage({ type: MSG_STATUS_UPDATE, payload: state })
    .catch(() => {
      // Popup may be closed — this is expected, not an error.
    });
}
