<script setup lang="ts">
import type { Produk } from '../types/catalog'
import { rupiah } from '../utils/format'
import ProductImage from './ProductImage.vue'

defineProps<{ produk: Produk; temaNama?: string }>()
defineEmits<{ select: [produk: Produk] }>()
</script>

<template>
  <article
    class="group relative cursor-pointer overflow-hidden rounded-2xl bg-neutral-900 ring-1 ring-white/10 transition duration-300 hover:ring-amber-300/50"
    @click="$emit('select', produk)"
  >
    <div class="relative aspect-[4/5]">
      <div class="absolute inset-0 transition duration-700 group-hover:scale-110">
        <ProductImage :src="produk.thumbnail" :alt="produk.nama" />
      </div>
      <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

      <span
        v-if="produk.premium"
        class="absolute left-2.5 top-2.5 rounded-full border border-amber-300/60 bg-black/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-amber-200 backdrop-blur"
      >
        Premium
      </span>

      <a
        v-if="produk.preview_url"
        :href="produk.preview_url"
        target="_blank"
        rel="noopener"
        aria-label="Buka preview"
        class="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-white/15 text-sm backdrop-blur transition hover:bg-amber-300 hover:text-neutral-900"
        @click.stop
      >
        ↗
      </a>

      <div class="absolute inset-x-0 bottom-0 p-3 sm:p-4">
        <p class="text-[10px] uppercase tracking-[0.2em] text-amber-200/80">{{ temaNama || '—' }}</p>
        <h3 class="mt-1 font-serif text-lg leading-tight sm:text-xl">{{ produk.nama }}</h3>
        <div class="mt-2 flex items-center justify-between text-sm">
          <span :class="produk.harga > 0 ? 'text-white' : 'text-emerald-300'">{{ rupiah(produk.harga) }}</span>
          <span class="translate-x-1 text-xs text-neutral-300 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100">
            Detail →
          </span>
        </div>
      </div>
    </div>
  </article>
</template>
