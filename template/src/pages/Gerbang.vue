<script setup>
import { computed } from 'vue'
import { useUndangan } from '../composables/useUndangan'
import { pesanStatus } from '../lib/pesan'
import { ASYNC } from '../themes'

const { store, status } = useUndangan()

// Tema dipilih dari pengaturan domain. hasOwn mencegah nilai aneh seperti "constructor"
const Tema = computed(() => (Object.hasOwn(ASYNC, store.tema) ? ASYNC[store.tema] : null))

const memuat = computed(() => status.value === 'idle' || status.value === 'loading')
const pesan = computed(() => pesanStatus(status.value === 'ok' ? 'notema' : status.value))
</script>

<template>
  <component :is="Tema" v-if="Tema" />

  <div v-else-if="memuat" class="grid min-h-screen place-items-center text-stone-500">
    Memuat undangan…
  </div>

  <div v-else class="grid min-h-screen place-items-center px-6 text-center">
    <div>
      <h1 class="font-serif text-2xl">{{ pesan.judul }}</h1>
      <p class="mt-2 text-stone-500">{{ pesan.isi }}</p>
    </div>
  </div>
</template>
