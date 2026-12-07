/**
 * storage.js — chrome.storage.local wrappers for NeuroSPN state.
 * Imports DEFAULT_DEVICE_PROFILE so getDeviceProfile() always returns a usable
 * profile even before the user configures a custom one.
 * All extension state lives here — never in memory variables or localStorage.
 *
 * State shape:
 * {
 *   connectionStatus: 'idle' | 'connecting' | 'connected' | 'disconnecting' | 'error',
 *   activeNode: { id, machineId, ipAddress, wireguardIp, tailscaleIp, proxyPort, status } | null,
 *   sessionId: string | null,
 *   sessionStartedAt: string | null,   // ISO datetime string
 *   errorMessage: string | null,
 *   deviceProfile: object | null,      // target device fingerprint profile
 *   proxyMode: 'tailscale' | 'wireguard' | null,  // which path the proxy is using
 *   tailscaleIp: string | null         // 100.64.x.x assigned by Headscale to SPN machine
 * }
 */

import { DEFAULT_DEVICE_PROFILE } from './default_profile.js';

/**
 * Returns the default (idle) state object.
 * @returns {object}
 */
export function getDefaultState() {
  return {
    connectionStatus: 'idle',
    activeNode: null,
    sessionId: null,
    sessionStartedAt: null,
    errorMessage: null,
    deviceProfile: null,
    proxyMode: null,
    tailscaleIp: null,
  };
}

/**
 * Reads the full extension state from chrome.storage.local.
 * Merges with defaults so any missing field always has a value.
 * @returns {Promise<object>}
 */
export async function getState() {
  return new Promise((resolve) => {
    chrome.storage.local.get(null, (stored) => {
      resolve({ ...getDefaultState(), ...stored });
    });
  });
}

/**
 * Merges a partial state object into the current state and persists it.
 * @param {object} partial
 * @returns {Promise<void>}
 */
export async function setState(partial) {
  const current = await getState();
  return new Promise((resolve) => {
    chrome.storage.local.set({ ...current, ...partial }, resolve);
  });
}

/**
 * Resets the state to the default idle shape.
 * Preserves deviceProfile so the user does not have to re-configure it.
 * @returns {Promise<void>}
 */
export async function clearState() {
  const current = await getState();
  return new Promise((resolve) => {
    chrome.storage.local.set(
      { ...getDefaultState(), deviceProfile: current.deviceProfile },
      resolve,
    );
  });
}

/**
 * Returns the stored device fingerprint profile.
 * Falls back to DEFAULT_DEVICE_PROFILE when no custom profile has been set,
 * so fingerprint overrides work out-of-the-box without user configuration.
 * @returns {Promise<object>}
 */
export async function getDeviceProfile() {
  const state = await getState();
  return state.deviceProfile ?? DEFAULT_DEVICE_PROFILE;
}

/**
 * Persists a device fingerprint profile to chrome.storage.local.
 * @param {object} profile
 * @returns {Promise<void>}
 */
export async function setDeviceProfile(profile) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ deviceProfile: profile }, resolve);
  });
}

/**
 * Returns true when the extension is currently connected to an exit node.
 * @returns {Promise<boolean>}
 */
export async function isConnected() {
  const state = await getState();
  return state.connectionStatus === 'connected';
}

/**
 * Returns the currently active exit node, or null.
 * @returns {Promise<object|null>}
 */
export async function getActiveNode() {
  const state = await getState();
  return state.activeNode;
}

/**
 * Returns the current session ID, or null.
 * @returns {Promise<string|null>}
 */
export async function getSessionId() {
  const state = await getState();
  return state.sessionId;
}

/**
 * Returns the current proxy routing mode, or null when not connected.
 * @returns {Promise<'tailscale'|'wireguard'|null>}
 */
export async function getProxyMode() {
  const state = await getState();
  return state.proxyMode ?? null;
}
