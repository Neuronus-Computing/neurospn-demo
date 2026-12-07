<template>
  <div>
    <!-- 1. Bottom Info Card Background -->
    <div class="absolute z-10 shadow-[0_4px_30px_rgba(0,0,0,0.01)] border-[0.5px] border-white/60 overflow-hidden"
         style="top: 583.98px; left: 20px; width: 320px; height: 148.5px; border-radius: 12px; background: rgba(255, 255, 255, 0.63);">
    </div>

    <!-- 2. Fingerprint Watermark -->
    <div class="absolute pointer-events-none flex justify-center z-20"
         style="top: 538.87px; left: 129.24px; width: 103.76px; height: 140.37px;">
      <img src="../../images/fingerprint.svg" alt="Fingerprint" class="w-full h-full object-contain" />
    </div>

    <!-- 3. Bottom Info Card Content Foreground -->
    <div class="absolute z-30" style="top: 583.98px; left: 20px; width: 320px; height: 148.5px;">
      <div class="w-full h-full flex flex-col justify-center mx-auto" style="width: 304.63px;">
        
        <!-- Row 1: Node Version -->
        <div class="flex items-center text-[11px] w-full shrink-0 pl-[20px]" style="height: 25.65px;">
          <div class="flex items-center gap-[8px] text-[#000000] font-medium w-[150px]">
            <img src="../../images/OS.svg" alt="Version Icon" class="w-[15px] h-[15px] object-contain" />
            <span>Version:</span> 
          </div>
          <div class="text-[#00091F]/80 flex-1 font-medium tracking-wide flex items-center">
            {{ connectionStatus === 'connected' ? (activeNode?.version || 'Unknown') : '—' }}
          </div>
        </div>
        <!-- Divider -->
        <div class="h-[0.6px] w-full shrink-0 bg-[#EEEEEE]"></div>
        
        <!-- Row 2: IP -->
        <div class="flex items-center text-[11px] w-full shrink-0 pl-[20px]" style="height: 25.65px;">
          <div class="flex items-center gap-[8px] text-[#000000] font-medium w-[150px]">
            <img src="../../images/IP.svg" alt="IP Icon" class="w-[15px] h-[15px] object-contain" />
            <span>IP:</span>
          </div>
          <div class="text-[#00091F]/80 flex-1 font-medium tracking-wide flex items-center">
            {{ (connectionStatus === 'connected' && activeNode) ? (activeNode.tailscale_ip ?? activeNode.wireguard_ip ?? activeNode.ip_address ?? '—') : '—' }}
          </div>
        </div>
        <div class="h-[0.6px] w-full shrink-0 bg-[#EEEEEE]"></div>

        <!-- Row 3: WireGuard IP -->
        <div class="flex items-center text-[11px] w-full shrink-0 pl-[20px]" style="height: 25.65px;">
          <div class="flex items-center gap-[8px] text-[#000000] font-medium w-[150px]">
            <img src="../../images/country.svg" alt="WireGuard Icon" class="w-[15px] h-[15px] object-contain" />
            <span>WireGuard IP:</span>
          </div>
          <div class="text-[#00091F]/80 flex-1 font-medium tracking-wide flex items-center">
            {{ connectionStatus === 'connected' ? (activeNode?.wireguard_ip || 'None') : '—' }}
          </div>
        </div>
        <div class="h-[0.6px] w-full shrink-0 bg-[#EEEEEE]"></div>

        <!-- Row 4: Status -->
        <div class="flex items-center text-[11px] w-full shrink-0 pl-[20px]" style="height: 25.65px;">
          <div class="flex items-center gap-[8px] text-[#000000] font-medium w-[150px]">
            <img src="../../images/hardware.svg" alt="Status Icon" class="w-[15px] h-[15px] object-contain" />
            <span>Status:</span>
          </div>
          <div class="text-[#00091F]/80 flex-1 font-medium tracking-wide flex items-center capitalize">
            {{ connectionStatus === 'connected' ? (activeNode?.status || 'Unknown') : '—' }}
          </div>
        </div>
        <div class="h-[0.6px] w-full shrink-0 bg-[#EEEEEE]"></div>

        <!-- Row 5: Machine ID -->
        <div class="flex items-center text-[11px] w-full shrink-0 pl-[20px]" style="height: 25.65px;">
          <div class="flex items-center gap-[8px] text-[#000000] font-medium w-[150px]">
            <img src="../../images/ISP.svg" alt="Machine ID Icon" class="w-[15px] h-[15px] object-contain" />
            <span>Machine ID:</span>
          </div>
          <div class="text-[#00091F]/80 flex-1 font-medium tracking-wide flex items-center truncate pr-2">
            {{ connectionStatus === 'connected' ? (activeNode?.machine_id ? activeNode.machine_id.slice(0, 10) + '...' : '—') : '—' }}
          </div>
        </div>
        
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  connectionStatus: string;
  activeNode: any;
}>();
</script>
