<template>
  <div>
    <!-- Card background (matches DeviceInfoCard geometry) -->
    <div
      class="absolute z-10 shadow-[0_4px_30px_rgba(0,0,0,0.01)] border-[0.5px] border-white/60 overflow-hidden"
      style="top: 558px; left: 20px; width: 320px; height: 196px; border-radius: 12px; background: rgba(255, 255, 255, 0.63);"
    ></div>

    <!-- Card content -->
    <div class="absolute z-30" style="top: 558px; left: 20px; width: 320px; height: 196px;">
      <div class="w-full h-full flex flex-col px-[20px] py-[10px]">

        <!-- Header row -->
        <div class="flex items-center justify-between mb-[8px] shrink-0">
          <span class="text-[11px] font-semibold text-[#00091F] tracking-wide">Select Exit Node</span>
          <button
            @click="$emit('refresh')"
            :disabled="loading"
            class="text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-40 p-[2px]"
            title="Refresh nodes"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              :class="loading ? 'animate-spin' : ''"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
              <path d="M16 16h5v5"/>
            </svg>
          </button>
        </div>

        <!-- Scrollable node list -->
        <div class="flex flex-col gap-[4px] overflow-y-auto flex-1 pr-[2px] node-scroll">

          <!-- Empty state -->
          <div
            v-if="!loading && nodes.length === 0"
            class="flex items-center justify-center h-full"
          >
            <p class="text-[10px] text-slate-400 text-center">No nodes online.<br>Start a NeuroNode first.</p>
          </div>

          <!-- Loading state -->
          <div
            v-else-if="loading && nodes.length === 0"
            class="flex items-center justify-center h-full"
          >
            <p class="text-[10px] text-slate-400">Loading nodes…</p>
          </div>

          <!-- Auto-select option -->
          <button
            v-if="nodes.length > 0"
            @click="$emit('select', null)"
            :class="[
              'flex items-center justify-between w-full px-[10px] py-[6px] rounded-[8px] text-left transition-colors shrink-0',
              selectedNodeId === null
                ? 'bg-[#eff6ff] border border-[#bfdbfe]'
                : 'hover:bg-white/70 border border-transparent'
            ]"
          >
            <div class="flex items-center gap-[6px]">
              <div class="w-[6px] h-[6px] rounded-full bg-[#2157fc] shrink-0"></div>
              <span class="text-[10px] font-medium text-slate-700">Auto-select best node</span>
            </div>
            <svg
              v-if="selectedNodeId === null"
              xmlns="http://www.w3.org/2000/svg"
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2157fc"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>

          <!-- Individual nodes -->
          <button
            v-for="node in nodes"
            :key="node.id"
            @click="$emit('select', node.id)"
            :class="[
              'flex items-center justify-between w-full px-[10px] py-[6px] rounded-[8px] text-left transition-colors shrink-0',
              selectedNodeId === node.id
                ? 'bg-[#eff6ff] border border-[#bfdbfe]'
                : 'hover:bg-white/70 border border-transparent'
            ]"
          >
            <div class="flex items-center gap-[6px] min-w-0">
              <div class="w-[6px] h-[6px] rounded-full bg-[#16a34a] shrink-0"></div>
              <div class="flex flex-col min-w-0">
                <!-- Node ID + public IP -->
                <div class="flex items-center gap-[4px]">
                  <span class="text-[10px] font-semibold text-slate-700 font-mono truncate">
                    {{ node.id ? node.id.slice(0, 8) : '—' }}
                  </span>
                  <span v-if="node.ip_address" class="text-[9px] text-slate-500 truncate">
                    · {{ node.ip_address }}
                  </span>
                </div>
                <!-- WireGuard IP -->
                <div class="flex items-center gap-[4px]">
                  <span class="text-[9px] text-[#2E86C1] font-medium">WG</span>
                  <span class="text-[9px] text-slate-400 font-mono truncate">
                    {{ node.wireguard_ip ?? '—' }}
                  </span>
                </div>
                <!-- Tailscale IP -->
                <div class="flex items-center gap-[4px]">
                  <span class="text-[9px] text-[#16a34a] font-medium">TS</span>
                  <span class="text-[9px] text-slate-400 font-mono truncate">
                    {{ node.tailscale_ip ?? '—' }}
                  </span>
                </div>
              </div>
            </div>
            <svg
              v-if="selectedNodeId === node.id"
              xmlns="http://www.w3.org/2000/svg"
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2157fc"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="shrink-0 ml-1"
            >
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  nodes: any[];
  loading: boolean;
  selectedNodeId: string | null;
}>();

defineEmits<{
  (e: 'select', nodeId: string | null): void;
  (e: 'refresh'): void;
}>();
</script>

<style scoped>
.node-scroll::-webkit-scrollbar {
  width: 3px;
}
.node-scroll::-webkit-scrollbar-track {
  background: transparent;
}
.node-scroll::-webkit-scrollbar-thumb {
  background: #c5d1e0;
  border-radius: 2px;
}
</style>
