<script setup lang="ts">
import type { Produk } from '../types/catalog'
import { rupiah } from '../utils/format'
import ProductImage from './ProductImage.vue'

defineProps<{ produk: Produk; temaNama?: string }>()
defineEmits<{ select: [produk: Produk] }>()
</script>

<template>
  <article
    class="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
    @click="$emit('select', produk)"
  >
    <div class="relative aspect-[4/3] overflow-hidden bg-slate-100">
      <div class="size-full transition duration-500 group-hover:scale-105">
        <ProductImage :src="produk.thumbnail" :alt="produk.nama" />
      </div>
      <span
        v-if="produk.premium"
        class="absolute left-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950 shadow"
      >
        ★ Premium
      </span>
    </div>

    <div class="flex flex-1 flex-col p-4">
      <p class="text-xs font-medium text-indigo-600">{{ temaNama || '—' }}</p>
      <h3 class="mt-0.5 font-semibold leading-snug">{{ produk.nama }}</h3>
      <p class="mt-1 line-clamp-2 text-sm text-slate-500">{{ produk.deskripsi }}</p>

      <div class="mt-auto flex items-center justify-between pt-4">
        <span class="text-lg font-bold" :class="produk.harga > 0 ? 'text-slate-900' : 'text-emerald-600'">
          {{ rupiah(produk.harga) }}
        </span>
        <a
          v-if="produk.preview_url"
          :href="produk.preview_url"
          target="_blank"
          rel="noopener"
          class="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600"
          @click.stop
        >
          Preview
        </a>
      </div>
    </div>
  </article>
</template>
