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
        class="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-md sm:items-center sm:p-6"
        @click.self="emit('close')"
      >
        <div
          class="grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl bg-neutral-900 text-neutral-100 ring-1 ring-white/10 sm:rounded-3xl md:grid-cols-2"
        >
          <!-- Gambar -->
          <div class="relative aspect-[4/3] md:aspect-auto md:min-h-[30rem]">
            <div class="absolute inset-0">
              <ProductImage :src="produk.thumbnail" :alt="produk.nama" />
            </div>
            <span
              v-if="produk.premium"
              class="absolute left-3 top-3 rounded-full border border-amber-300/60 bg-black/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-amber-200 backdrop-blur"
            >
              Premium
            </span>
            <button
              class="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-black/50 backdrop-blur transition hover:bg-amber-300 hover:text-neutral-900 md:hidden"
              aria-label="Tutup"
              @click="emit('close')"
            >
              ✕
            </button>
          </div>

          <!-- Detail -->
          <div class="relative flex flex-col p-6 sm:p-8">
            <button
              class="absolute right-4 top-4 hidden size-9 items-center justify-center rounded-full border border-white/15 transition hover:bg-amber-300 hover:text-neutral-900 md:flex"
              aria-label="Tutup"
              @click="emit('close')"
            >
              ✕
            </button>

            <p class="text-xs uppercase tracking-[0.25em] text-amber-300">{{ temaNama || '—' }}</p>
            <h2 class="mt-3 font-serif text-3xl leading-tight">{{ produk.nama }}</h2>
            <p class="mt-4 whitespace-pre-line leading-relaxed text-neutral-400">{{ produk.deskripsi }}</p>

            <div class="mt-auto pt-8">
              <p class="text-xs uppercase tracking-widest text-neutral-500">Harga</p>
              <p class="font-serif text-3xl" :class="produk.harga > 0 ? 'text-white' : 'text-emerald-300'">
                {{ rupiah(produk.harga) }}
              </p>

              <div class="mt-5 flex flex-col gap-2 sm:flex-row">
                <button
                  class="flex-1 rounded-full bg-amber-300 px-6 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-amber-200"
                  @click="emit('pilih', produk)"
                >
                  Pilih desain ini
                </button>
                <a
                  v-if="produk.preview_url"
                  :href="produk.preview_url"
                  target="_blank"
                  rel="noopener"
                  class="rounded-full border border-white/20 px-6 py-3 text-center text-sm font-semibold transition hover:border-amber-300 hover:text-amber-200"
                >
                  Preview ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
