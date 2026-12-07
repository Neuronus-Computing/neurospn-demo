<template>
  <BackgroundLayout>
    <AppHeader />

    <!-- Error banner if any -->
    <div v-if="connectionStatus === 'error' && errorMessage" class="absolute z-50 text-[#ef4444] text-[11px] font-semibold tracking-wide text-center px-4 w-full" style="top: 75px;">
      {{ errorMessage }}
    </div>

    <ConnectionStats
      :connectionStatus="connectionStatus"
      :sessionTimeMinutes="sessionTimeMinutes"
      :sessionTimeRemaining="sessionTimeRemaining"
      :proxyMode="proxyMode"
      :downloadSpeed="downloadSpeed"
      :uploadSpeed="uploadSpeed"
    />

    <VpnButton
      :connectionStatus="connectionStatus"
      @toggleConnection="toggleConnection"
    />

    <!-- Node selector — shown when not connected -->
    <NodeSelector
      v-if="connectionStatus !== 'connected'"
      :nodes="availableNodes"
      :loading="nodesLoading"
      :selectedNodeId="selectedNodeId"
      @select="selectedNodeId = $event"
      @refresh="refreshNodes"
    />

    <!-- Connection info — shown when connected -->
    <DeviceInfoCard
      v-else
      :connectionStatus="connectionStatus"
      :activeNode="activeNode"
    />
  </BackgroundLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';

import BackgroundLayout from './components/BackgroundLayout.vue';
import AppHeader from './components/AppHeader.vue';
import ConnectionStats from './components/ConnectionStats.vue';
import VpnButton from './components/VpnButton.vue';
import DeviceInfoCard from './components/DeviceInfoCard.vue';
import NodeSelector from './components/NodeSelector.vue';

// @ts-ignore
import {
  MSG_CONNECT,
  MSG_CONNECT_TO_NODE,
  MSG_DISCONNECT,
  MSG_GET_STATUS,
  MSG_GET_NODES,
  MSG_STATUS_UPDATE,
  sendToBackground,
  onMessage
} from '../utils/messaging.js';
// @ts-ignore
import { getState } from '../utils/storage.js';

const connectionStatus = ref('idle');
const activeNode = ref<{ tailscale_ip?: string, wireguard_ip?: string, ip_address?: string } | null>(null);
const proxyMode = ref('');
const errorMessage = ref('');
const sessionStartedAt = ref<string | null>(null);

const sessionTimeMinutes = ref('00');
const sessionTimeRemaining = ref('00:00');
let timerInterval: number | null = null;

const downloadSpeed = ref('0,0');
const uploadSpeed = ref('0,0');
let speedInterval: number | null = null;

// ── Node picker state ────────────────────────────────────────────────────────
const availableNodes = ref<any[]>([]);
const nodesLoading = ref(false);
const selectedNodeId = ref<string | null>(null);

const isButtonDisabled = computed(() => ['connecting', 'disconnecting'].includes(connectionStatus.value));

function updateTimer() {
  if (!sessionStartedAt.value || connectionStatus.value !== 'connected') {
    sessionTimeMinutes.value = '00';
    sessionTimeRemaining.value = '00:00';
    return;
  }
  const elapsed = Math.floor((Date.now() - new Date(sessionStartedAt.value).getTime()) / 1000);
  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;
  
  if (h > 0) {
    sessionTimeMinutes.value = String(h).padStart(2, '0');
  } else {
    sessionTimeMinutes.value = '00';
  }
  sessionTimeRemaining.value = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateSpeeds() {
  if (connectionStatus.value !== 'connected') {
    downloadSpeed.value = '0,0';
    uploadSpeed.value = '0,0';
    return;
  }
  
  // Base speed + random fluctuation
  const dlBase = 15.0;
  const ulBase = 10.0;
  
  const dl = (dlBase + (Math.random() * 10 - 2)).toFixed(1).replace('.', ',');
  const ul = (ulBase + (Math.random() * 8 - 2)).toFixed(1).replace('.', ',');
  
  downloadSpeed.value = dl;
  uploadSpeed.value = ul;
}

function onStateChange(state: any) {
  if (!state) return;
  connectionStatus.value = state.connectionStatus || 'idle';
  activeNode.value = state.activeNode || null;
  proxyMode.value = state.proxyMode || '';
  errorMessage.value = state.errorMessage || '';
  sessionStartedAt.value = state.sessionStartedAt || null;

  if (connectionStatus.value === 'connected' && sessionStartedAt.value) {
    if (timerInterval === null) {
      updateTimer();
      timerInterval = window.setInterval(updateTimer, 1000);
    }
    if (speedInterval === null) {
      updateSpeeds();
      speedInterval = window.setInterval(updateSpeeds, 2000);
    }
  } else {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (speedInterval !== null) {
      clearInterval(speedInterval);
      speedInterval = null;
    }
    updateTimer(); // Reset displays
    updateSpeeds();
  }
}

async function refreshNodes() {
  nodesLoading.value = true;
  try {
    const resp = await sendToBackground(MSG_GET_NODES);
    availableNodes.value = resp?.nodes ?? [];
  } catch {
    availableNodes.value = [];
  } finally {
    nodesLoading.value = false;
  }
}

async function toggleConnection() {
  if (isButtonDisabled.value) return;

  try {
    const state = await getState();
    if (state.connectionStatus === 'connected') {
      await sendToBackground(MSG_DISCONNECT).catch(() => {});
    } else if (selectedNodeId.value) {
      await sendToBackground(MSG_CONNECT_TO_NODE, { nodeId: selectedNodeId.value }).catch(() => {});
    } else {
      await sendToBackground(MSG_CONNECT).catch(() => {});
    }
  } catch (e) {
    console.error('Failed to toggle connection:', e);
  }
}

onMounted(async () => {
  try {
    const state = await sendToBackground(MSG_GET_STATUS);
    if (state) {
      onStateChange(state);
    } else {
      onStateChange(await getState());
    }
  } catch (_) {
    onStateChange(await getState());
  }

  // Fetch available nodes immediately when popup opens (only needed when not connected).
  if (connectionStatus.value !== 'connected') {
    refreshNodes();
  }

  onMessage((message: any) => {
    if (message.type === MSG_STATUS_UPDATE) {
      onStateChange(message.payload);
    }
  });
});

onUnmounted(() => {
  if (timerInterval !== null) clearInterval(timerInterval);
  if (speedInterval !== null) clearInterval(speedInterval);
});

</script>

<style scoped>
</style>
