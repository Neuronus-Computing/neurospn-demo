/**
 * api.js — local JSON fixture client for the NeuroSPN public UI demo.
 * Only used from background/service_worker.js — never from popup.js directly.
 *
 * No remote HTTP calls. Responses come from src/data/*.json.
 */

import nodesFixture from '../data/nodes.json';
import selectExitFixture from '../data/select_exit.json';
import statusFixture from '../data/status.json';
import spnProvisionFixture from '../data/spn_provision.json';

// ---------------------------------------------------------------------------
// ApiError
// ---------------------------------------------------------------------------

/**
 * Thrown by API functions on invalid demo usage (mirrors former HTTP errors).
 */
export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number|null} statusCode
   * @param {boolean} isNetworkError
   */
  constructor(message, statusCode = null, isNetworkError = false) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.isNetworkError = isNetworkError;
  }
}

/**
 * Small delay so UI flows still feel async.
 * @param {number} [ms]
 * @returns {Promise<void>}
 */
function demoDelay(ms = 50) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Deep-clone a JSON fixture so callers cannot mutate shared imports.
 * @template T
 * @param {T} value
 * @returns {T}
 */
function cloneFixture(value) {
  return structuredClone(value);
}

// ---------------------------------------------------------------------------
// Public API functions (fixture-backed)
// ---------------------------------------------------------------------------

/**
 * Returns all currently online demo nodes.
 *
 * @returns {Promise<object[]>} array of node objects
 */
export async function getActiveNodes() {
  await demoDelay();
  const data = cloneFixture(nodesFixture);
  return data.items ?? [];
}

/**
 * Selects a demo exit node and returns a fake session.
 *
 * @param {string} [clientType] - 'spn' or 'grid'
 * @param {string|null} [nodeId] - pin a specific node UUID; null = first fixture node
 * @param {string|null} [deviceId] - unique browser install ID for session pinning
 * @returns {Promise<{ node: object, session_id: string }>}
 * @throws {ApiError}
 */
export async function selectExit(clientType = 'spn', nodeId = null, deviceId = null) {
  if (clientType === 'spn' && !deviceId) {
    throw new ApiError('SPN select-exit requires device_id', 400);
  }

  await demoDelay();
  const nodes = cloneFixture(nodesFixture).items ?? [];
  const selected =
    (nodeId ? nodes.find((n) => n.id === nodeId) : null) ??
    nodes[0] ??
    cloneFixture(selectExitFixture).node;

  return {
    node: selected,
    session_id: cloneFixture(selectExitFixture).session_id,
  };
}

/**
 * Ends an active session. Demo no-op — never throws.
 *
 * @param {string} sessionId - UUID of the session to close
 * @returns {Promise<void>}
 */
export async function endSession(sessionId) {
  await demoDelay();
  void sessionId;
}

/**
 * Returns demo server status.
 *
 * @returns {Promise<object>}
 */
export async function getServerStatus() {
  await demoDelay();
  return cloneFixture(statusFixture);
}

/**
 * Returns demo NeuroGrid proxy credentials for this browser installation.
 *
 * @param {string} deviceId - UUID generated once per extension install
 * @returns {Promise<{ username: string, password: string, neurogrid_host: string, socks5_port: number, http_port: number }>}
 */
export async function provisionSpnCredentials(deviceId) {
  await demoDelay();
  void deviceId;
  return cloneFixture(spnProvisionFixture);
}
