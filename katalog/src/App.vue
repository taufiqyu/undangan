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
  <div class="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-300 selection:text-neutral-900">
    <!-- Hero -->
    <header class="relative overflow-hidden border-b border-white/10">
      <div class="pointer-events-none absolute -top-48 left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl" />
      <div class="relative mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-24">
        <p class="text-xs uppercase tracking-[0.3em] text-amber-300">Koleksi Desain</p>
        <h1 class="mt-4 max-w-3xl font-serif text-4xl leading-[1.1] sm:text-6xl">
          Temukan tema yang <em class="text-amber-200">bercerita</em> tentang harimu.
        </h1>
        <p class="mt-5 max-w-xl text-neutral-400">
          Jelajahi koleksi tema pilihan. Lihat preview, bandingkan, lalu pilih yang paling pas.
        </p>

        <label
          class="mt-10 flex max-w-xl items-center gap-3 border-b border-white/20 pb-3 transition focus-within:border-amber-300"
        >
          <svg class="size-5 shrink-0 text-neutral-500" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.45 4.39l3.58 3.58a1 1 0 01-1.42 1.42l-3.58-3.58A7 7 0 012 9z" clip-rule="evenodd" />
          </svg>
          <input
            v-model="search"
            type="search"
            placeholder="Cari nama atau deskripsi..."
            class="w-full bg-transparent text-base text-white outline-none placeholder:text-neutral-600"
          />
        </label>
      </div>
    </header>

    <!-- Tab tema (sticky) -->
    <nav v-if="!error" class="sticky top-0 z-30 border-b border-white/10 bg-neutral-950/80 backdrop-blur-md">
      <div class="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 sm:px-8">
        <button
          class="shrink-0 border-b-2 py-4 text-sm font-medium transition"
          :class="temaAktif === 'all' ? 'border-amber-300 text-white' : 'border-transparent text-neutral-500 hover:text-neutral-200'"
          @click="temaAktif = 'all'"
        >
          Semua<sup class="ml-1 text-[10px] text-neutral-500">{{ produk.length }}</sup>
        </button>
        <template v-if="loading">
          <div v-for="i in 5" :key="i" class="my-4 h-5 w-20 shrink-0 animate-pulse rounded bg-neutral-800" />
        </template>
        <button
          v-for="t in tema"
          :key="t.id"
          class="shrink-0 border-b-2 py-4 text-sm font-medium transition"
          :class="temaAktif === t.id ? 'border-amber-300 text-white' : 'border-transparent text-neutral-500 hover:text-neutral-200'"
          @click="temaAktif = t.id"
        >
          {{ t.nama }}<sup class="ml-1 text-[10px] text-neutral-500">{{ countByTema[t.id] || 0 }}</sup>
        </button>
      </div>
    </nav>

    <main class="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
      <p v-if="temaMap.get(temaAktif)?.deskripsi" class="max-w-xl font-serif text-lg italic text-neutral-400">
        {{ temaMap.get(temaAktif)?.deskripsi }}
      </p>

      <!-- Toolbar -->
      <div v-if="!error" class="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex gap-1 rounded-full border border-white/15 p-1 text-xs">
          <button
            v-for="o in tipeOptions"
            :key="o.v"
            class="rounded-full px-4 py-1.5 font-medium uppercase tracking-wider transition"
            :class="tipe === o.v ? 'bg-amber-300 text-neutral-900' : 'text-neutral-400 hover:text-white'"
            @click="tipe = o.v"
          >
            {{ o.l }}
          </button>
        </div>
        <div class="flex items-center gap-4">
          <span class="hidden text-xs uppercase tracking-widest text-neutral-500 sm:inline">
            {{ filtered.length }} desain
          </span>
          <select
            v-model="urutan"
            class="rounded-full border border-white/15 bg-neutral-900 px-4 py-2 text-xs text-neutral-200 outline-none transition focus:border-amber-300"
          >
            <option value="default">Urutkan</option>
            <option value="termurah">Harga termurah</option>
            <option value="termahal">Harga termahal</option>
            <option value="nama">Nama A–Z</option>
          </select>
        </div>
      </div>

      <!-- Error -->
      <div v-if="error" class="mt-10 rounded-2xl border border-red-400/30 bg-red-500/10 p-8 text-center">
        <p class="font-serif text-xl text-red-200">Gagal memuat katalog</p>
        <p class="mt-1 text-sm text-red-300/80">{{ error }}</p>
        <button
          class="mt-5 rounded-full bg-red-300 px-5 py-2 text-sm font-semibold text-red-950 transition hover:bg-red-200"
          @click="load"
        >
          Coba lagi
        </button>
      </div>

      <!-- Loading -->
      <div v-else-if="loading" class="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
        <ProductCardSkeleton v-for="i in 8" :key="i" />
      </div>

      <!-- Kosong -->
      <div v-else-if="!filtered.length" class="mt-20 text-center">
        <p class="font-serif text-5xl text-neutral-700">∅</p>
        <p class="mt-4 font-serif text-xl">Tidak ada desain yang cocok</p>
        <p class="mt-1 text-sm text-neutral-500">Coba ubah kata kunci atau filter.</p>
        <button
          v-if="adaFilter"
          class="mt-6 rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-neutral-900 transition hover:bg-amber-200"
          @click="reset"
        >
          Reset filter
        </button>
      </div>

      <!-- Grid -->
      <div v-else class="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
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
