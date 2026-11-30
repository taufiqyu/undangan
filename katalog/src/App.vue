<script setup lang="ts">
import { ref } from 'vue'
import { useCatalog, type Tipe } from './composables/useCatalog'
import type { Produk } from './types/catalog'
import ProductCard from './components/ProductCard.vue'
import ProductCardSkeleton from './components/ProductCardSkeleton.vue'
import ProductModal from './components/ProductModal.vue'

const {
  tema, produk, loading, error,
  search, temaAktif, tipe, urutan,
  temaMap, countByTema, filtered, adaFilter,
  load, reset,
} = useCatalog()

const selected = ref<Produk | null>(null)

const tipeOptions: { v: Tipe; l: string }[] = [
  { v: 'all', l: 'Semua' },
  { v: 'gratis', l: 'Gratis' },
  { v: 'premium', l: 'Premium' },
]

function pilih(p: Produk) {
  // TODO: arahkan ke checkout / emit ke parent
  console.log('dipilih', p)
  selected.value = null
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-800">
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <p class="text-sm font-semibold uppercase tracking-wider text-indigo-600">Katalog</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Pilih desain favoritmu</h1>
        <p class="mt-2 max-w-2xl text-slate-500">Jelajahi koleksi tema dan produk. Lihat preview sebelum memilih.</p>

        <input
          v-model="search"
          type="search"
          placeholder="Cari nama atau deskripsi..."
          class="mt-6 w-full max-w-xl rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
        />
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div v-if="!error" class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        <button
          class="shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition"
          :class="temaAktif === 'all' ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:border-indigo-400'"
          @click="temaAktif = 'all'"
        >
          Semua <span class="ml-1 opacity-70">{{ produk.length }}</span>
        </button>
        <template v-if="loading">
          <div v-for="i in 5" :key="i" class="h-8 w-24 shrink-0 animate-pulse rounded-full bg-slate-200" />
        </template>
        <button
          v-for="t in tema"
          :key="t.id"
          class="shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition"
          :class="temaAktif === t.id ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:border-indigo-400'"
          @click="temaAktif = t.id"
        >
          {{ t.nama }} <span class="ml-1 opacity-70">{{ countByTema[t.id] || 0 }}</span>
        </button>
      </div>

      <p v-if="temaMap.get(temaAktif)?.deskripsi" class="mt-3 text-sm text-slate-500">
        {{ temaMap.get(temaAktif)?.deskripsi }}
      </p>

      <div v-if="!error" class="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-sm">
          <button
            v-for="o in tipeOptions"
            :key="o.v"
            class="rounded-md px-3 py-1.5 font-medium transition"
            :class="tipe === o.v ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'"
            @click="tipe = o.v"
          >
            {{ o.l }}
          </button>
        </div>
        <div class="flex items-center gap-3">
          <span class="hidden text-sm text-slate-500 sm:inline">{{ filtered.length }} produk</span>
          <select
            v-model="urutan"
            class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="default">Urutkan</option>
            <option value="termurah">Harga termurah</option>
            <option value="termahal">Harga termahal</option>
            <option value="nama">Nama A–Z</option>
          </select>
        </div>
      </div>

      <div v-if="error" class="mt-10 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <p class="font-semibold text-red-700">Gagal memuat katalog</p>
        <p class="mt-1 text-sm text-red-600">{{ error }}</p>
        <button class="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700" @click="load">
          Coba lagi
        </button>
      </div>

      <div v-else-if="loading" class="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <ProductCardSkeleton v-for="i in 8" :key="i" />
      </div>

      <div v-else-if="!filtered.length" class="mt-16 text-center">
        <div class="mx-auto flex size-16 items-center justify-center rounded-full bg-slate-100 text-2xl">🔍</div>
        <p class="mt-4 font-semibold">Produk tidak ditemukan</p>
        <p class="mt-1 text-sm text-slate-500">Coba ubah kata kunci atau filter.</p>
        <button
          v-if="adaFilter"
          class="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          @click="reset"
        >
          Reset filter
        </button>
      </div>

      <div v-else class="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <ProductCard
          v-for="p in filtered"
          :key="p.id"
          :produk="p"
          :tema-nama="temaMap.get(p.tema_id)?.nama"
          @select="selected = $event"
        />
      </div>
    </main>

    <ProductModal
      :produk="selected"
      :tema-nama="selected ? temaMap.get(selected.tema_id)?.nama : undefined"
      @close="selected = null"
      @pilih="pilih"
    />
  </div>
</template>
