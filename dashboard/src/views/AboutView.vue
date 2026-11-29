<script setup>
import { ref, computed, onMounted } from 'vue'
import { useCatalogStore } from '@stores/catalog'

const catalog = useCatalogStore()

// TAB AKTIF
const activeTab = ref('semua')

// FILTER TEMA
const selectedTema = ref('')

// DETAIL PRODUK
const selectedProdukId = ref(null)

// TAB NAVIGASI
const tabs = [
  { id: 'semua', label: 'Semua Produk' },
  { id: 'tema', label: 'Berdasarkan Tema' },
  { id: 'premium', label: 'Premium' },
  { id: 'detail', label: 'Detail Produk' },
]

// PRODUK YANG DITAMPILKAN
const daftarProduk = computed(() => {
  if (activeTab.value === 'semua') {
    return catalog.produk
  }

  if (activeTab.value === 'tema') {
    return catalog.filteredProduk
  }

  if (activeTab.value === 'premium') {
    return catalog.produkPremium
  }

  return []
})

// DETAIL PRODUK
const detailProduk = computed(() => {
  if (!selectedProdukId.value) return null

  return catalog.getProdukById(selectedProdukId.value)
})

// TEMA DETAIL
const detailTema = computed(() => {
  if (!detailProduk.value) return null

  return catalog.getTemaById(detailProduk.value.tema_id)
})

// GANTI TAB
function changeTab(tab) {
  activeTab.value = tab

  if (tab === 'semua') {
    catalog.resetFilter()
  }

  if (tab === 'tema') {
    catalog.setTema(selectedTema.value || null)
    catalog.setPremium(null)
  }

  if (tab === 'premium') {
    catalog.setTema(null)
    catalog.setPremium(true)
  }
}

// GANTI TEMA
function changeTema() {
  catalog.setTema(selectedTema.value || null)
  catalog.setPremium(null)
}

// BUKA DETAIL
function openDetail(id) {
  selectedProdukId.value = id
  activeTab.value = 'detail'
}

// KEMBALI KE KATALOG
function backToCatalog() {
  activeTab.value = 'semua'
}

// FORMAT RUPIAH
function formatHarga(harga) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(harga)
}

// LOAD DATA
onMounted(async () => {
  try {
    await catalog.init()
  } catch {
    // Error sudah disimpan di store
  }
})
</script>

<template>
  <main class="min-h-screen bg-slate-50 px-4 py-8">

    <div class="mx-auto max-w-6xl">

      <!-- HEADER -->
      <header class="mb-8">
        <p class="mb-2 text-sm font-medium text-rose-500">
          DIGITAL INVITATION
        </p>

        <h1 class="text-3xl font-bold text-slate-800">
          Katalog Undangan
        </h1>

        <p class="mt-2 text-sm text-slate-500">
          Temukan desain undangan yang sesuai dengan kebutuhanmu.
        </p>
      </header>

      <!-- TAB NAVIGASI -->
      <div class="mb-6 overflow-x-auto">
        <div class="flex min-w-max gap-2 border-b border-slate-200">

          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="changeTab(tab.id)"
            class="border-b-2 px-4 py-3 text-sm font-medium transition"
            :class="
              activeTab === tab.id
                ? 'border-rose-500 text-rose-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            "
          >
            {{ tab.label }}
          </button>

        </div>
      </div>

      <!-- LOADING -->
      <div
        v-if="catalog.loading && !catalog.initialized"
        class="py-20 text-center"
      >
        <div class="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-rose-200 border-t-rose-500"></div>
        <p class="text-sm text-slate-500">
          Memuat katalog...
        </p>
      </div>

      <!-- ERROR -->
      <div
        v-else-if="catalog.error && !catalog.initialized"
        class="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
      >
        <p class="text-sm text-red-600">
          {{ catalog.error }}
        </p>

        <button
          @click="catalog.init(true)"
          class="mt-4 rounded-lg bg-red-500 px-4 py-2 text-sm text-white"
        >
          Coba Lagi
        </button>
      </div>

      <template v-else>

        <!-- ======================== -->
        <!-- SEMUA PRODUK -->
        <!-- ======================== -->
        <section v-if="activeTab === 'semua'">

          <div class="mb-5 flex items-center justify-between">
            <h2 class="font-semibold text-slate-800">
              Semua Produk
            </h2>

            <span class="text-sm text-slate-500">
              {{ daftarProduk.length }} produk
            </span>
          </div>

          <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">

            <article
              v-for="item in daftarProduk"
              :key="item.id"
              class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div class="relative aspect-[3/4] bg-slate-100">

                <img
                  v-if="item.thumbnail"
                  :src="item.thumbnail"
                  :alt="item.nama"
                  loading="lazy"
                  class="h-full w-full object-cover"
                />

                <span
                  v-if="item.premium"
                  class="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-1 text-xs font-semibold text-white"
                >
                  PREMIUM
                </span>

              </div>

              <div class="p-3">

                <h3 class="truncate text-sm font-semibold text-slate-800">
                  {{ item.nama }}
                </h3>

                <p class="mt-1 line-clamp-2 text-xs text-slate-500">
                  {{ item.deskripsi }}
                </p>

                <p class="mt-3 text-sm font-bold text-rose-600">
                  {{ formatHarga(item.harga) }}
                </p>

                <button
                  @click="openDetail(item.id)"
                  class="mt-3 w-full rounded-lg bg-slate-900 py-2 text-xs font-medium text-white hover:bg-slate-700"
                >
                  Lihat Detail
                </button>

              </div>
            </article>

          </div>

          <p
            v-if="!daftarProduk.length"
            class="py-16 text-center text-sm text-slate-400"
          >
            Belum ada produk.
          </p>

        </section>

        <!-- ======================== -->
        <!-- PRODUK BERDASARKAN TEMA -->
        <!-- ======================== -->
        <section v-if="activeTab === 'tema'">

          <div class="mb-6">
            <h2 class="mb-4 font-semibold text-slate-800">
              Pilih Tema
            </h2>

            <select
              v-model="selectedTema"
              @change="changeTema"
              class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-rose-400 sm:max-w-sm"
            >
              <option value="">
                Semua Tema
              </option>

              <option
                v-for="item in catalog.tema"
                :key="item.id"
                :value="item.id"
              >
                {{ item.nama }}
              </option>
            </select>
          </div>

          <div class="mb-5 flex items-center justify-between">
            <h2 class="font-semibold text-slate-800">
              {{ catalog.getTemaById(selectedTema)?.nama || 'Semua Produk' }}
            </h2>

            <span class="text-sm text-slate-500">
              {{ daftarProduk.length }} produk
            </span>
          </div>

          <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">

            <article
              v-for="item in daftarProduk"
              :key="item.id"
              class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div class="relative aspect-[3/4] bg-slate-100">

                <img
                  v-if="item.thumbnail"
                  :src="item.thumbnail"
                  :alt="item.nama"
                  loading="lazy"
                  class="h-full w-full object-cover"
                />

                <span
                  v-if="item.premium"
                  class="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-1 text-xs font-semibold text-white"
                >
                  PREMIUM
                </span>

              </div>

              <div class="p-3">
                <h3 class="truncate text-sm font-semibold text-slate-800">
                  {{ item.nama }}
                </h3>

                <p class="mt-2 text-sm font-bold text-rose-600">
                  {{ formatHarga(item.harga) }}
                </p>

                <button
                  @click="openDetail(item.id)"
                  class="mt-3 w-full rounded-lg bg-slate-900 py-2 text-xs text-white"
                >
                  Lihat Detail
                </button>
              </div>
            </article>

          </div>

          <p
            v-if="!daftarProduk.length"
            class="py-16 text-center text-sm text-slate-400"
          >
            Belum ada produk untuk tema ini.
          </p>

        </section>

        <!-- ======================== -->
        <!-- PRODUK PREMIUM -->
        <!-- ======================== -->
        <section v-if="activeTab === 'premium'">

          <div class="mb-5">
            <h2 class="font-semibold text-slate-800">
              Koleksi Premium
            </h2>

            <p class="mt-1 text-sm text-slate-500">
              Koleksi desain undangan premium.
            </p>
          </div>

          <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">

            <article
              v-for="item in daftarProduk"
              :key="item.id"
              class="overflow-hidden rounded-xl border border-amber-200 bg-white shadow-sm"
            >
              <div class="relative aspect-[3/4] bg-slate-100">

                <img
                  v-if="item.thumbnail"
                  :src="item.thumbnail"
                  :alt="item.nama"
                  loading="lazy"
                  class="h-full w-full object-cover"
                />

                <span class="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-1 text-xs font-semibold text-white">
                  PREMIUM
                </span>

              </div>

              <div class="p-3">

                <h3 class="truncate text-sm font-semibold text-slate-800">
                  {{ item.nama }}
                </h3>

                <p class="mt-2 text-sm font-bold text-rose-600">
                  {{ formatHarga(item.harga) }}
                </p>

                <button
                  @click="openDetail(item.id)"
                  class="mt-3 w-full rounded-lg bg-amber-500 py-2 text-xs font-medium text-white hover:bg-amber-600"
                >
                  Lihat Detail
                </button>

              </div>
            </article>

          </div>

          <p
            v-if="!daftarProduk.length"
            class="py-16 text-center text-sm text-slate-400"
          >
            Belum ada produk premium.
          </p>

        </section>

        <!-- ======================== -->
        <!-- DETAIL PRODUK -->
        <!-- ======================== -->
        <section v-if="activeTab === 'detail'">

          <button
            @click="backToCatalog"
            class="mb-6 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-rose-600"
          >
            ← Kembali ke katalog
          </button>

          <div
            v-if="detailProduk"
            class="grid gap-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 md:p-8"
          >

            <!-- THUMBNAIL -->
            <div class="overflow-hidden rounded-xl bg-slate-100">
              <img
                v-if="detailProduk.thumbnail"
                :src="detailProduk.thumbnail"
                :alt="detailProduk.nama"
                class="aspect-[3/4] w-full object-cover"
              />
            </div>

            <!-- INFORMASI -->
            <div class="flex flex-col">

              <span
                v-if="detailProduk.premium"
                class="mb-3 w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700"
              >
                PREMIUM
              </span>

              <p class="text-sm text-rose-500">
                {{ detailTema?.nama || 'Tema tidak ditemukan' }}
              </p>

              <h2 class="mt-2 text-2xl font-bold text-slate-800">
                {{ detailProduk.nama }}
              </h2>

              <p class="mt-4 text-sm leading-7 text-slate-500">
                {{ detailProduk.deskripsi }}
              </p>

              <div class="my-6 border-t border-slate-100"></div>

              <p class="text-xs text-slate-400">
                Harga
              </p>

              <p class="mt-1 text-2xl font-bold text-rose-600">
                {{ formatHarga(detailProduk.harga) }}
              </p>

              <a
                v-if="detailProduk.preview_url"
                :href="detailProduk.preview_url"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-6 inline-flex w-fit items-center justify-center rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-700"
              >
                Lihat Preview ↗
              </a>

              <p class="mt-6 text-xs text-slate-400">
                ID Produk: {{ detailProduk.id }}
              </p>

            </div>

          </div>

          <div
            v-else
            class="rounded-xl bg-white p-12 text-center"
          >
            <p class="text-slate-500">
              Produk tidak ditemukan.
            </p>

          </div>

        </section>

      </template>

    </div>

  </main>
</template>
