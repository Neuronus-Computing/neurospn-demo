<template>
  <div class="h-[826.61px] w-[375px] mx-auto flex flex-col relative overflow-hidden bg-[#f4f7fe] font-sans">
    
    <!-- Background Map Image -->
    <div class="absolute flex items-center justify-center pointer-events-none mix-blend-multiply" style="top: 94px; left: -5.79px; width: 375.5px; height: 257.21px; opacity: 0.70;">
      <img src="../images/map.svg" alt="Map Background" class="w-full h-full object-contain" />
    </div>

    <!-- Top Logo -->
    <div class="absolute" style="top: 18.8px; left: 92.79px; width: 174.42px; height: 40.62px; z-index: 10;">
      <img src="../images/applogo.svg" alt="App Logo" class="w-full h-full object-contain" />
    </div>

    <!-- Subtitle -->
    <div class="flex flex-col items-center pt-[70px] z-10 w-full px-4 relative">
      <p class="text-[10px] text-slate-500 font-medium text-center w-full">With Our Encrypted VPN Tunnel, Your Data Stay Safe</p>
    </div>

    <!-- Connection Status & Timer -->
    <div class="flex flex-col items-center mt-6 z-10 w-full relative">
      <!-- Error message (if any) -->
      <div v-if="connectionStatus === 'error' && errorMessage" class="mb-2 text-[#ef4444] text-[11px] font-semibold tracking-wide text-center px-4">
        {{ errorMessage }}
      </div>

      <!-- Status Badge -->
      <div :class="[
        'border px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium shadow-sm',
        connectionStatus === 'connected' ? 'border-[#bcf0cf] bg-[#dcfce7] text-[#16a34a]' : '',
        connectionStatus === 'error' ? 'border-[#fca5a5] bg-[#fee2e2] text-[#ef4444]' : '',
        connectionStatus === 'connecting' || connectionStatus === 'disconnecting' ? 'border-[#fdf6b2] bg-[#fefce8] text-[#eab308]' : '',
        connectionStatus === 'idle' ? 'border-[#e5e7eb] bg-[#f3f4f6] text-[#6b7280]' : ''
      ]">
        <svg v-if="connectionStatus === 'connected' || connectionStatus === 'idle'" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none" class="w-3 h-3">
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
        <svg v-else-if="connectionStatus === 'connecting' || connectionStatus === 'disconnecting'" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3 h-3 animate-spin">
          <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
        </svg>
        <svg v-else-if="connectionStatus === 'error'" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3 h-3">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <span class="text-[11px] font-semibold tracking-wide">
          {{ statusLabels[connectionStatus] || connectionStatus }}
          <template v-if="connectionStatus === 'connected' && proxyMode">
             ({{ proxyMode === 'tailscale' ? 'Tailscale P2P' : proxyMode === 'wireguard' ? 'WireGuard' : proxyMode }})
          </template>
        </span>
      </div>

      <!-- Main Timer -->
      <div class="mt-4 text-[46px] font-medium tracking-tighter flex items-baseline">
        <span class="text-slate-400">{{ sessionTimeMinutes }}</span>
        <span class="text-slate-900 mx-1">:</span>
        <span class="text-slate-900 font-bold">{{ sessionTimeRemaining }}</span>
      </div>

      <!-- Sub Timer -->
      <div class="flex items-center justify-center w-full gap-2 mt-1">
        <span class="text-[9px] text-slate-500 font-medium tracking-wide">Next Server Shift In</span>
        <div class="border border-[#e2e8f0] bg-white px-2 py-0.5 min-w-[54px] rounded-sm font-semibold text-slate-700 text-[10px] shadow-sm flex items-center justify-center text-center leading-none mt-[1px]">
          10m : 22s
        </div>
      </div>
    </div>

    <!-- Speeds Row (Visually hidden if not connected? Kept visible for UI consistency) -->
    <div class="flex justify-center items-stretch mt-8 w-full px-12 z-10" :class="{'opacity-30': connectionStatus !== 'connected'}">
      <!-- Download -->
      <div class="flex flex-col items-center flex-1 justify-center">
        <div class="text-[13px] font-bold text-slate-900">
          20,3 <span class="text-slate-400 font-medium text-[11px]">Mbp/s</span>
        </div>
        <div class="text-[11px] font-bold text-[#334155] mt-1">Download</div>
      </div>
      <!-- Divider -->
      <div class="h-8 mx-2 bg-slate-400 w-[3px] rounded-full"></div>
      <!-- Upload -->
      <div class="flex flex-col items-center flex-1 justify-center">
        <div class="text-[13px] font-bold text-slate-900">
          18,3 <span class="text-slate-400 font-medium text-[11px]">Mbp/s</span>
        </div>
        <div class="text-[11px] font-bold text-[#334155] mt-1">Upload</div>
      </div>
    </div>

    <!-- Connect / Disconnect Big Button -->
    <div class="flex-1 flex justify-center items-center relative z-10 mt-6 mb-2">
      <!-- Outer faded rings -->
      <div class="absolute w-[246px] h-[246px] rounded-full border-[1px] border-[#2854FF]/10"></div>
      <div class="absolute w-[206px] h-[206px] rounded-full border-[1px] border-[#2058FF]/50"></div>
      
      <!-- Thick Blue Ring with Gradient and Shadow -->
      <div 
        @click="toggleConnection" 
        :class="['absolute w-[164px] h-[164px] rounded-full shadow-[0_12px_28px_rgba(28,80,252,0.35)] flex items-center justify-center transition-transform hover:scale-[1.02]',
          isButtonDisabled ? 'opacity-80 cursor-not-allowed bg-slate-400 shadow-none' : 'cursor-pointer bg-gradient-to-b from-[#4e8bff] to-[#1c50fc]'
        ]">
        
        <!-- Inner white circle -->
        <div class="w-[124px] h-[124px] bg-white rounded-full flex flex-col items-center justify-center relative">
           <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#2157fc" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="mb-[2px] mt-1"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line></svg>
           <span class="text-[11px] font-medium text-[#8799b5] tracking-wide mt-1">{{ connectBtnLabel }}</span>
        </div>
      </div>
    </div>
    <!-- <Separator class="bg-slate-100 mb-[12px]" /> -->

    <!-- Bottom Card: Node Picker (idle/error) or Connection Info (connected) -->
    <div class="px-5 mb-8 relative z-10 w-full mt-4">

      <!-- Fingerprint Watermark -->
      <div class="absolute -top-[110px] left-1/2 -translate-x-1/2 w-[180px] opacity-[0.20] pointer-events-none flex justify-center mix-blend-multiply">
        <img src="../images/fingerprint.svg" alt="Fingerprint" class="w-full object-contain" />
      </div>

      <!-- ── Node Picker (shown when not connected) ── -->
      <div v-if="connectionStatus !== 'connected'" class="bg-white rounded-[24px] shadow-md border border-slate-100 overflow-hidden relative z-20 transition-all duration-300">
        <!-- Header -->
        <div class="flex items-center justify-between px-5 pt-5 pb-3">
          <span class="text-[11px] font-semibold text-slate-700 tracking-wide">Select Exit Node</span>
          <button
            @click="refreshNodes"
            :disabled="nodesLoading"
            class="text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-40"
            title="Refresh"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="nodesLoading ? 'animate-spin' : ''">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
              <path d="M16 16h5v5"/>
            </svg>
          </button>
        </div>

        <!-- Empty state -->
        <div v-if="!nodesLoading && availableNodes.length === 0" class="px-5 pb-5 text-center">
          <p class="text-[10px] text-slate-400">No nodes online. Start a NeuroNode first.</p>
        </div>

        <!-- Node list -->
        <div v-else class="px-3 pb-4 flex flex-col gap-1 max-h-[160px] overflow-y-auto">
          <!-- Auto-select option -->
          <button
            @click="selectNode(null)"
            :class="[
              'flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-left transition-colors',
              selectedNodeId === null ? 'bg-[#eff6ff] border border-[#bfdbfe]' : 'hover:bg-slate-50 border border-transparent'
            ]"
          >
            <div class="flex items-center gap-2">
              <div class="w-1.5 h-1.5 rounded-full bg-[#2157fc]"></div>
              <span class="text-[11px] font-medium text-slate-700">Auto-select best node</span>
            </div>
            <svg v-if="selectedNodeId === null" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2157fc" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>

          <!-- Individual nodes -->
          <button
            v-for="node in availableNodes"
            :key="node.id"
            @click="selectNode(node.id)"
            :class="[
              'flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-left transition-colors',
              selectedNodeId === node.id ? 'bg-[#eff6ff] border border-[#bfdbfe]' : 'hover:bg-slate-50 border border-transparent'
            ]"
          >
            <div class="flex items-center gap-2 min-w-0">
              <div class="w-1.5 h-1.5 rounded-full bg-[#16a34a] shrink-0"></div>
              <div class="flex flex-col min-w-0">
                <span class="text-[11px] font-medium text-slate-700 truncate">{{ node.ip_address ?? node.tailscale_ip ?? node.id.slice(0, 8) }}</span>
                <span class="text-[9px] text-slate-400 truncate">v{{ node.version ?? '—' }} · port {{ node.proxy_port ?? 1080 }}</span>
              </div>
            </div>
            <svg v-if="selectedNodeId === node.id" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2157fc" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 ml-2">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- ── Connection Info (shown when connected) ── -->
      <div v-else class="bg-white rounded-[24px] shadow-md border border-slate-100 overflow-hidden relative z-20 pb-6 transition-all duration-300">
        <div class="p-5 flex flex-col pt-6 gap-0">

          <!-- IP -->
          <div class="flex items-center justify-between text-[11px] pb-[12px]">
            <div class="flex items-center gap-2 text-slate-700 font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-slate-500">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
                <path d="M2 12h20"/>
              </svg>
              <span>Exit IP:</span>
            </div>
            <span class="text-slate-500 font-medium">
              {{ activeNode ? (activeNode.ip_address ?? activeNode.tailscale_ip ?? '—') : '—' }}
            </span>
          </div>
          <div class="h-[1px] w-full bg-slate-100 mb-[12px]"></div>

          <!-- Proxy Mode -->
          <div class="flex items-center justify-between text-[11px] pb-[12px]">
            <div class="flex items-center gap-2 text-slate-700 font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-slate-500">
                <path d="M18 16.98h-5.99c-1.1 0-1.95.68-2.48 1.61A2 2 0 0 1 8 20H6a2 2 0 0 1-2-2v-2.83A2 2 0 0 1 5 13.6l6-4.2a2 2 0 0 1 2 0l6 4.2a2 2 0 0 1 1 1.57V18a2 2 0 0 1-2 2h-.01"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <span>Route:</span>
            </div>
            <span class="text-slate-500 font-medium capitalize">{{ proxyMode || '—' }}</span>
          </div>
          <div class="h-[1px] w-full bg-slate-100 mb-[12px]"></div>

          <!-- Port -->
          <div class="flex items-center justify-between text-[11px]">
            <div class="flex items-center gap-2 text-slate-700 font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-slate-500">
                <rect x="3" y="12" width="18" height="8" rx="2"/>
                <path d="M7 16v.01"/><path d="M11 16v.01"/><path d="M15 16v.01"/><path d="M19 16v.01"/>
                <path d="M5 12V4"/><path d="M19 12V4"/><path d="M12 12V4"/>
              </svg>
              <span>Proxy Port:</span>
            </div>
            <span class="text-slate-500 font-medium">{{ activeNode?.proxy_port ?? 1080 }}</span>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';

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

// ── Connection state ──────────────────────────────────────────────────────────
const connectionStatus = ref('idle');
const activeNode = ref<any | null>(null);
const proxyMode = ref('');
const errorMessage = ref('');
const sessionStartedAt = ref<string | null>(null);

// ── Node picker state ─────────────────────────────────────────────────────────
const availableNodes = ref<any[]>([]);
const nodesLoading = ref(false);
const selectedNodeId = ref<string | null>(null);

// ── Timer ─────────────────────────────────────────────────────────────────────
const sessionTimeMinutes = ref('00');
const sessionTimeRemaining = ref('00:00');
let timerInterval: number | null = null;

const statusLabels: Record<string, string> = {
  idle: 'Offline',
  connecting: 'Connecting...',
  connected: 'Connection Secure',
  disconnecting: 'Disconnecting...',
  error: 'Error',
};

const connectBtnLabel = computed(() => {
  if (connectionStatus.value === 'connected') return 'Disconnect';
  if (connectionStatus.value === 'connecting' || connectionStatus.value === 'disconnecting') return 'Connecting';
  if (connectionStatus.value === 'error') return 'Retry';
  return 'Connect';
});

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
  sessionTimeMinutes.value = h > 0 ? String(h).padStart(2, '0') : '00';
  sessionTimeRemaining.value = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
  } else {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    updateTimer();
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

function selectNode(nodeId: string | null) {
  selectedNodeId.value = nodeId;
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
    onStateChange(state ?? await getState());
  } catch (_) {
    onStateChange(await getState());
  }

  // Load node list on open (only when not already connected).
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
});
</script>

<style scoped>
</style>
