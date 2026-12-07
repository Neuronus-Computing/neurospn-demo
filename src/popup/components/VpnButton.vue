<template>
  <div class="absolute z-10 flex justify-center items-center" style="top: 288px; left: 50%; transform: translateX(-50%); width: 246px; height: 246px;">
    
    <!-- Outer faded rings (only show when connected) -->
    <div v-if="connectionStatus === 'connected'" class="absolute w-[246px] h-[246px] rounded-full border-[1px] border-[#2854FF]/10"></div>
    <div v-if="connectionStatus === 'connected'" class="absolute w-[206px] h-[206px] rounded-full border-[1px] border-[#2058FF]/50"></div>
    
    <!-- Thick Ring with Gradient/Solid and Shadow -->
    <div 
      @click="$emit('toggleConnection')"
      class="absolute w-[154px] h-[154px] rounded-full shadow-[0_12px_28px_rgba(28,80,252,0.35)] flex items-center justify-center transition-transform hover:scale-[1.02]"
      :class="[
        ['connecting', 'disconnecting'].includes(connectionStatus) ? 'opacity-80 cursor-not-allowed bg-slate-400 shadow-none' : 'cursor-pointer',
        connectionStatus === 'connected' ? 'bg-gradient-to-b from-[#6A96FF] to-[#185BFF]' : 'bg-[#A2A2A2] shadow-none'
      ]">
      
      <!-- Inner white/colored circle -->
      <div class="w-[124px] h-[124px] rounded-full flex flex-col items-center justify-center relative"
           :class="connectionStatus === 'connected' ? 'bg-white' : 'bg-[#E4E9F1]'">
         <template v-if="connectionStatus === 'connected'">
           <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#2157fc" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="mb-[2px] mt-1"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line></svg>
           <span class="text-[11px] font-medium text-[#8799b5] tracking-wide mt-1">Dis Connect</span>
         </template>
         <template v-else-if="['connecting', 'disconnecting'].includes(connectionStatus)">
            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" class="mb-[2px] mt-1 animate-spin" stroke="#A2A2A2" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
            <span class="text-[11px] font-medium text-[#000000] tracking-wide mt-1">{{ connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnecting...' }}</span>
         </template>
         <template v-else-if="connectionStatus === 'error'">
            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="mb-[2px] mt-1"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line></svg>
           <span class="text-[11px] font-medium text-[#ef4444] tracking-wide mt-1">Retry</span>
         </template>
         <template v-else>
           <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#A2A2A2" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="mb-[2px] mt-1"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line></svg>
           <span class="text-[11px] font-medium text-[#000000] tracking-wide mt-1">Connect Now</span>
         </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ connectionStatus: string }>();
defineEmits(['toggleConnection']);
</script>
