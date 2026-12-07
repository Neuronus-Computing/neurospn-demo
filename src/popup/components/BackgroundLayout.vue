<template>
  <div class="h-[800px] w-[360px] mx-auto flex flex-col relative overflow-hidden font-sans"
       style="background: linear-gradient(180deg, #FFFFFF 0%, #DCE2EC 45%, #FFFFFF 90%);">
    
    <!-- Background Map Image -->
    <div class="absolute flex items-center justify-center pointer-events-none mix-blend-multiply" style="top: 94px; left: -5.79px; width: 375.5px; height: 257.21px; opacity: 0.70;">
      <img src="../../images/map.svg" alt="Map Background" class="w-full h-full object-contain" />
    </div>

    <!-- We use slot to inject the rest of the application screens -->
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
</script>
