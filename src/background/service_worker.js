/**
 * service_worker.js — NeuroSPN background service worker (MV3).
 *
 * Single-path architecture: NeuroSPN ALWAYS routes browser traffic through
 * NeuroGrid via HTTP CONNECT with Basic auth. No SOCKS5. No direct-to-node
 * probing. No Headscale mesh join via native messaging.
 *
 * Flow:
 *   1. User hits Connect
 *   2. selectExit() -> picks a mesh-reachable volunteer server-side
 *   3. provisionSpnCredentials() -> fresh NeuroGrid username/password
 *   4. chrome.proxy -> point Chrome at NeuroGrid HTTP CONNECT
 *   5. onAuthRequired handler returns Basic auth credentials from the cache
 *
 * The popup only sends messages and renders state. No persistent in-memory
 * state beyond the auth cache — everything lives in chrome.storage.local.
 */

import {
  API_BASE_URL,
  ALARM_NAME_HEARTBEAT,
  HEARTBEAT_INTERVAL_MINUTES,
} from '../utils/config.js';

import {
  getState,
  setState,
  clearState,
  isConnected,
  getActiveNode,
} from '../utils/storage.js';

import {
  selectExit,
  getActiveNodes,
  getServerStatus,
  endSession,
  provisionSpnCredentials,
} from '../utils/api.js';

import {
  MSG_CONNECT,
  MSG_CONNECT_TO_NODE,
  MSG_DISCONNECT,
  MSG_GET_STATUS,
  MSG_GET_NODES,
  onMessage,
  broadcastStatus,
} from '../utils/messaging.js';

// ---------------------------------------------------------------------------
// Proxy helpers
// ---------------------------------------------------------------------------

/**
 * Clear Chrome's proxy back to system defaults.
 */
async function clearProxy() {
  return new Promise((resolve) => {
    chrome.proxy.settings.clear({ scope: 'regular' }, resolve);
  });
}

/**
 * Point Chrome at the NeuroGrid HTTP CONNECT proxy.
 *
 * @param {{ host: string, httpPort: number }} credentials
 */
async function applyNeurogridProxy({ host, httpPort }) {
  return new Promise((resolve, reject) => {
    chrome.proxy.settings.set(
      {
        value: {
          mode: 'fixed_servers',
          rules: {
            singleProxy: { scheme: 'http', host, port: httpPort },
            // Bypass loopback / internal hosts so DevTools, localhost apps,
            // and extension-internal requests still work.
            bypassList: ['localhost', '127.0.0.1', '::1', '<local>'],
          },
        },
        scope: 'regular',
      },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve();
        }
      },
    );
  });
}

/**
 * Returns a stable device ID for this extension install.
 * Creates one when missing so all connect flows send device_id.
 *
 * @returns {Promise<string>}
 */
async function getOrCreateDeviceId() {
  const { deviceId } = await chrome.storage.local.get('deviceId');
  if (deviceId) {
    return deviceId;
  }

  const newDeviceId = crypto.randomUUID();
  await chrome.storage.local.set({ deviceId: newDeviceId });
  const { deviceId: persistedDeviceId } = await chrome.storage.local.get('deviceId');
  if (!persistedDeviceId) {
    throw new Error('Could not persist extension device ID.');
  }

  return persistedDeviceId;
}

// ---------------------------------------------------------------------------
// Connect / disconnect
// ---------------------------------------------------------------------------

/**
 * Connect the browser to an available exit node via NeuroGrid.
 * @param {string|null} nodeId
 */
async function handleConnect(nodeId = null) {
  const state = await getState();

  if (
    state.connectionStatus === 'connected' ||
    state.connectionStatus === 'connecting'
  ) {
    broadcastStatus(state);
    return;
  }

  await setState({ connectionStatus: 'connecting', errorMessage: null });
  broadcastStatus(await getState());

  let openedSessionId = null;

  try {
    // 1. Confirm at least one eligible node exists (server filters for
    //    tailscale_ip + proxy_port).
    const nodes = await getActiveNodes();
    if (!nodes || nodes.length === 0) {
      throw new Error('No NeuroNodes available right now. Try again in a minute.');
    }

    // 2. Ask the server to select an exit and open a session.
    const deviceId = await getOrCreateDeviceId();
    const { node, session_id: sessionId } = await selectExit('spn', nodeId, deviceId);
    openedSessionId = sessionId;

    // 3. Provision fresh NeuroGrid credentials. Password rotates per call.
    const creds = await provisionSpnCredentials(deviceId);
    if (!creds?.neurogrid_host || !creds?.http_port) {
      throw new Error('Server did not return NeuroGrid proxy details.');
    }

    const neurogridCredentials = {
      username: creds.username,
      password: creds.password,
      host: creds.neurogrid_host,
      httpPort: creds.http_port,
    };
    await chrome.storage.local.set({ neurogridCredentials });
    _neurogridCreds = neurogridCredentials; // prime cache immediately
    console.log(
      `NeuroSPN: cached NeuroGrid proxy credentials for ${neurogridCredentials.host}:${neurogridCredentials.httpPort}`,
    );

    // 4. Point Chrome at NeuroGrid. onAuthRequired will feed the password.
    await applyNeurogridProxy(neurogridCredentials);

    // 5. Commit connected state.
    await setState({
      connectionStatus: 'connected',
      activeNode: node,
      sessionId,
      sessionStartedAt: new Date().toISOString(),
      errorMessage: null,
      proxyMode: 'neurogrid',
      proxyScheme: 'http',
    });

    chrome.alarms.create(ALARM_NAME_HEARTBEAT, {
      periodInMinutes: HEARTBEAT_INTERVAL_MINUTES,
    });

    broadcastStatus(await getState());
    console.log(`NeuroSPN: connected via node ${node.id} through NeuroGrid`);
  } catch (err) {
    try {
      await clearProxy();
    } catch (_) { /* intentional */ }

    if (openedSessionId) {
      await endSession(openedSessionId);
    }

    await setState({ connectionStatus: 'error', errorMessage: err.message });
    broadcastStatus(await getState());
    console.error('NeuroSPN: connect failed —', err.message);
  }
}

/**
 * Disconnect, clear proxy, end session.
 */
async function handleDisconnect() {
  const state = await getState();

  if (state.connectionStatus !== 'connected') {
    broadcastStatus(state);
    return;
  }

  await setState({ connectionStatus: 'disconnecting' });
  broadcastStatus(await getState());

  try { await clearProxy(); }
  catch (err) { console.warn('NeuroSPN: clearProxy failed:', err.message); }

  try { chrome.alarms.clear(ALARM_NAME_HEARTBEAT); }
  catch (err) { console.warn('NeuroSPN: alarm clear failed:', err.message); }

  if (state.sessionId) {
    await endSession(state.sessionId);
  }

  await clearState();
  broadcastStatus(await getState());
  console.log('NeuroSPN: disconnected');
}

/**
 * Periodic heartbeat — auto-disconnect if the node disappears.
 */
async function handleHeartbeat() {
  if (!(await isConnected())) {
    chrome.alarms.clear(ALARM_NAME_HEARTBEAT);
    return;
  }

  try {
    const serverStatus = await getServerStatus();
    if (serverStatus.status !== 'ok') {
      console.warn('NeuroSPN: server status not ok during heartbeat', serverStatus);
      return;
    }

    const [nodes, activeNode] = await Promise.all([
      getActiveNodes(),
      getActiveNode(),
    ]);

    if (activeNode && !nodes.some((n) => n.id === activeNode.id)) {
      console.warn('NeuroSPN: our node is offline — disconnecting');
      await handleDisconnect();
      await setState({ errorMessage: 'Node went offline. Please reconnect.' });
      broadcastStatus(await getState());
    }
  } catch (err) {
    console.warn('NeuroSPN: heartbeat check failed (will retry):', err.message);
  }
}

// ---------------------------------------------------------------------------
// Event listeners
// ---------------------------------------------------------------------------

onMessage(async (message, sender, sendResponse) => {
  console.log('NeuroSPN SW: message', message.type);

  switch (message.type) {
    case MSG_CONNECT:
      await handleConnect(null);
      sendResponse(await getState());
      break;

    case MSG_CONNECT_TO_NODE:
      await handleConnect(message.payload?.nodeId ?? null);
      sendResponse(await getState());
      break;

    case MSG_DISCONNECT:
      await handleDisconnect();
      sendResponse(await getState());
      break;

    case MSG_GET_STATUS:
      sendResponse(await getState());
      break;

    case MSG_GET_NODES: {
      try {
        const nodes = await getActiveNodes();
        sendResponse({ nodes });
      } catch (err) {
        sendResponse({ nodes: [], error: err.message });
      }
      break;
    }

    default:
      console.warn('NeuroSPN SW: unknown message type', message.type);
      sendResponse(await getState());
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME_HEARTBEAT) {
    await handleHeartbeat();
  }
});

chrome.runtime.onStartup.addListener(async () => {
  const state = await getState();
  if (state.connectionStatus !== 'idle') {
    console.log('NeuroSPN: clearing stale state on startup');
    await clearProxy();
    await clearState();
  }
});

chrome.runtime.onInstalled.addListener(async (details) => {
  await clearProxy();
  await clearState();
  const { deviceId } = await chrome.storage.local.get('deviceId');
  if (!deviceId) {
    await chrome.storage.local.set({ deviceId: crypto.randomUUID() });
  }
  console.log(`NeuroSPN: installed/updated (reason: ${details.reason})`);
});

// ---------------------------------------------------------------------------
// NeuroGrid proxy authentication
// ---------------------------------------------------------------------------
// Keep a memory cache for hot path speed, plus storage fallback for MV3
// service-worker wake/suspend races.

/** @type {{ username: string, password: string } | null} */
let _neurogridCreds = null;

chrome.storage.local.get('neurogridCredentials').then(({ neurogridCredentials }) => {
  _neurogridCreds = neurogridCredentials ?? null;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && 'neurogridCredentials' in changes) {
    _neurogridCreds = changes.neurogridCredentials.newValue ?? null;
  }
});

/**
 * Returns NeuroGrid proxy credentials for auth challenges.
 * Falls back to chrome.storage.local when memory cache is empty.
 *
 * @returns {Promise<{ username: string, password: string } | null>}
 */
async function getNeurogridCredsForAuth() {
  if (_neurogridCreds?.username && _neurogridCreds?.password) {
    return _neurogridCreds;
  }

  const { neurogridCredentials } = await chrome.storage.local.get('neurogridCredentials');
  if (neurogridCredentials?.username && neurogridCredentials?.password) {
    _neurogridCreds = neurogridCredentials;
    console.log('NeuroSPN: loaded proxy credentials from storage fallback');
    return neurogridCredentials;
  }

  return null;
}

chrome.webRequest.onAuthRequired.addListener(
  (details, callback) => {
    if (!details.isProxy) {
      callback({});
      return;
    }

    (async () => {
      try {
        const creds = await getNeurogridCredsForAuth();
        if (!creds) {
          console.warn(
            'NeuroSPN: proxy auth challenge with no cached credentials; canceling request',
          );
          await setState({
            connectionStatus: 'error',
            errorMessage: 'Proxy credentials missing. Please reconnect.',
          });
          broadcastStatus(await getState());
          callback({ cancel: true });
          return;
        }

        callback({
          authCredentials: {
            username: creds.username,
            password: creds.password,
          },
        });
      } catch (err) {
        console.error('NeuroSPN: proxy auth handler failed —', err.message);
        callback({ cancel: true });
      }
    })();
  },
  { urls: ['<all_urls>'] },
  ['asyncBlocking'],
);

console.log(`NeuroSPN service worker loaded — demo fixtures (${API_BASE_URL})`);
