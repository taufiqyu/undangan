<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ src?: string; alt: string }>()
const broken = ref(false)
watch(() => props.src, () => (broken.value = false))
</script>

<template>
  <img
    v-if="src && !broken"
    :src="src"
    :alt="alt"
    loading="lazy"
    class="size-full object-cover"
    @error="broken = true"
  />
  <div v-else class="flex size-full items-center justify-center bg-neutral-800 text-xs uppercase tracking-widest text-neutral-500">
    Tidak ada gambar
  </div>
</template>
