
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

// TIPE DATA TEMA
export interface Tema {
  id: string
  nama: string
  deskripsi: string
}

// TIPE DATA PRODUK
export interface Produk {
  id: string
  tema_id: string
  nama: string
  deskripsi: string
  thumbnail: string
  preview_url: string
  harga: number
  premium: boolean
}

export const useCatalogStore = defineStore('catalog', () => {

  // DATA UTAMA
  const tema = ref<Tema[]>([])
  const produk = ref<Produk[]>([])

  const loading = ref(false)
  const error = ref<string | null>(null)
  const initialized = ref(false)

  // FILTER
  const filterTema = ref<string | null>(null)
  const filterPremium = ref<boolean | null>(null)

  // PRODUK BERDASARKAN FILTER
  const filteredProduk = computed(() => {
    return produk.value.filter(item => {

      const cocokTema =
        !filterTema.value ||
        item.tema_id === filterTema.value

      const cocokPremium =
        filterPremium.value === null ||
        item.premium === filterPremium.value

      return cocokTema && cocokPremium
    })
  })

  // PRODUK PREMIUM
  const produkPremium = computed(() =>
    produk.value.filter(item => item.premium)
  )

  // PRODUK GRATIS
  const produkGratis = computed(() =>
    produk.value.filter(item => !item.premium)
  )

  // MEMUAT DATA DARI API
  async function init(force = false): Promise<void> {

    if (initialized.value && !force) return

    loading.value = true
    error.value = null

    try {
      const [temaRes, produkRes] = await Promise.all([
        api.get<Tema[]>('/tema'),
        api.get<Produk[]>('/produk'),
      ])

      tema.value = temaRes.data
      produk.value = produkRes.data

      initialized.value = true

    } catch (err: unknown) {

      error.value =
        err instanceof Error
          ? err.message
          : 'Gagal memuat katalog'

      throw err

    } finally {
      loading.value = false
    }
  }

  // FILTER TEMA
  function setTema(id: string | null = null) {
    filterTema.value = id
  }

  // FILTER PREMIUM
  function setPremium(value: boolean | null = null) {
    filterPremium.value = value
  }

  // RESET FILTER
  function resetFilter() {
    filterTema.value = null
    filterPremium.value = null
  }

  // CARI PRODUK BERDASARKAN ID
  function getProdukById(id: string): Produk | null {
    return produk.value.find(item => item.id === id) || null
  }

  // CARI TEMA BERDASARKAN ID
  function getTemaById(id: string): Tema | null {
    return tema.value.find(item => item.id === id) || null
  }

  return {
    tema,
    produk,
    loading,
    error,
    initialized,

    filterTema,
    filterPremium,

    filteredProduk,
    produkPremium,
    produkGratis,

    init,
    setTema,
    setPremium,
    resetFilter,

    getProdukById,
    getTemaById,
  }
})
