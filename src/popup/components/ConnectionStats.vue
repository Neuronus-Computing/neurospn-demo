<template>
  <div>
    <!-- Connection Status Badge -->
    <div :class="[
        'absolute flex items-center justify-center gap-1.5 shadow-sm',
      ]" 
      :style="badgeStyle" >
      <Lock v-if="connectionStatus === 'connected' || connectionStatus === 'idle'" fill="currentColor" class="w-3 h-3" />
      <svg v-else-if="connectionStatus === 'connecting' || connectionStatus === 'disconnecting'" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3 h-3 animate-spin">
          <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
      </svg>
      <svg v-else-if="connectionStatus === 'error'" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3 h-3">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <span class="text-[11px] font-semibold tracking-wide">
        {{ statusLabel }}
      </span>
    </div>

    <!-- Main Timer Area -->
    <div class="flex flex-col items-center pt-[50px] z-10 w-full relative">
      <!-- Main Timer -->
      <div v-if="connectionStatus === 'connected'" class="text-[46px] font-medium tracking-normal flex items-baseline">
        <span class="text-[#000000]/30">{{ sessionTimeMinutes }}</span>
        <span class="text-slate-900 mx-1">:</span>
        <span class="text-slate-900 font-bold">{{ sessionTimeRemaining }}</span>
      </div>
      <div v-else class="text-[46px] font-medium tracking-normal flex items-baseline text-[#A4A7AC]">
        00:00:00
      </div>

      <!-- Sub Timer -->
      <div v-if="connectionStatus === 'connected'" class="flex items-center justify-center w-full gap-2 mt-2">
        <span class="text-[9px] text-[#00091F]/50 font-medium tracking-wide">Next Server Shift In</span>
        <div class="bg-white border border-[#e2e8f0] px-2 py-[3px] min-w-[54px] rounded-[4px] font-semibold text-[#00091F] text-[10px] shadow-sm flex items-center justify-center">
          10m : 22s
        </div>
      </div>
      <!-- Spacer when disabled so things don't jump around -->
      <div v-else class="h-[22px] w-full mt-1"></div>
    </div>

    <!-- Speeds Row (always visible) -->
    <div class="flex justify-center items-stretch mt-8 w-full px-12 z-10" :class="{'opacity-30': connectionStatus !== 'connected'}">
      <!-- Download -->
      <div class="flex flex-col items-center flex-1 justify-center">
        <div class="text-[13px] font-bold text-slate-900">
          {{ downloadSpeed || '0,0' }} <span class="text-slate-400 font-medium text-[11px]">Mbps</span>
        </div>
        <div class="text-[11px] font-bold text-[#334155] mt-1">Download</div>
      </div>
      <!-- Divider -->
      <div class="h-[36px] mx-4 bg-gray-300 w-[1px]"></div>
      <!-- Upload -->
      <div class="flex flex-col items-center flex-1 justify-center">
        <div class="text-[13px] font-bold text-slate-900">
          {{ uploadSpeed || '0,0' }} <span class="text-slate-400 font-medium text-[11px]">Mbps</span>
        </div>
        <div class="text-[11px] font-bold text-[#334155] mt-1">Upload</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Lock } from 'lucide-vue-next';

const props = defineProps<{
  connectionStatus: string;
  sessionTimeMinutes: string;
  sessionTimeRemaining: string;
  proxyMode: string;
  downloadSpeed?: string;
  uploadSpeed?: string;
}>();

const badgeStyle = computed(() => {
  const base = {
    top: '96.82px', left: '50%', transform: 'translateX(-50%)', height: '22.16px', borderRadius: '9999px', zIndex: 10, padding: '0 12px', whiteSpace: 'nowrap'
  };
  if (props.connectionStatus === 'connected') {
    return { ...base, backgroundColor: '#10A63529', color: '#10A635' };
  } else if (props.connectionStatus === 'connecting' || props.connectionStatus === 'disconnecting') {
    return { ...base, backgroundColor: '#fefce8', color: '#eab308' };
  } else if (props.connectionStatus === 'error') {
    return { ...base, backgroundColor: '#fee2e2', color: '#ef4444' };
  }
  return { ...base, backgroundColor: '#6E716F29', color: '#959595' };
});

const statusLabel = computed(() => {
  if (props.connectionStatus === 'connected') return 'Connection Secure';
  if (props.connectionStatus === 'connecting') return 'Connecting...';
  if (props.connectionStatus === 'disconnecting') return 'Disconnecting...';
  if (props.connectionStatus === 'error') return 'Error';
  return 'Not Connection';
});
</script>
