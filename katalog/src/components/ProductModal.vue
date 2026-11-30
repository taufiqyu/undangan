<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import type { Produk } from '../types/catalog'
import { rupiah } from '../utils/format'
import ProductImage from './ProductImage.vue'

const props = defineProps<{ produk: Produk | null; temaNama?: string }>()
const emit = defineEmits<{ close: []; pilih: [produk: Produk] }>()

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.produk) emit('close')
}

watch(
  () => props.produk,
  (v) => (document.body.style.overflow = v ? 'hidden' : ''),
)
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="produk"
        class="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-6"
        @click.self="emit('close')"
      >
        <div class="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
          <div class="relative aspect-video bg-slate-100">
            <ProductImage :src="produk.thumbnail" :alt="produk.nama" />
            <button
              class="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-white/90 text-lg shadow hover:bg-white"
              aria-label="Tutup"
              @click="emit('close')"
            >
              ✕
            </button>
            <span
              v-if="produk.premium"
              class="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-amber-950 shadow"
            >
              ★ Premium
            </span>
          </div>

          <div class="p-6">
            <p class="text-sm font-medium text-indigo-600">{{ temaNama || '—' }}</p>
            <h2 class="mt-1 text-2xl font-bold">{{ produk.nama }}</h2>
            <p class="mt-3 whitespace-pre-line text-slate-600">{{ produk.deskripsi }}</p>

            <div class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <span class="text-2xl font-bold" :class="produk.harga > 0 ? '' : 'text-emerald-600'">
                {{ rupiah(produk.harga) }}
              </span>
              <div class="flex gap-2">
                <a
                  v-if="produk.preview_url"
                  :href="produk.preview_url"
                  target="_blank"
                  rel="noopener"
                  class="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:border-indigo-500 hover:text-indigo-600"
                >
                  Lihat Preview
                </a>
                <button
                  class="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-700"
                  @click="emit('pilih', produk)"
                >
                  Pilih produk
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
