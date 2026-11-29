
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

export const useCatalogStore = defineStore('catalog', () => {
  // DATA UTAMA
  const tema = ref([])
  const produk = ref([])

  const loading = ref(false)
  const error = ref(null)
  const initialized = ref(false)

  // FILTER
  const filterTema = ref(null)
  const filterPremium = ref(null)

  // SEMUA PRODUK BERDASARKAN FILTER
  const filteredProduk = computed(() => {
    return produk.value.filter(item => {
      const cocokTema =
        !filterTema.value || item.tema_id === filterTema.value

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

  // MEMUAT DATA SEKALI
  async function init(force = false) {
    if (initialized.value && !force) return

    loading.value = true
    error.value = null

    try {
      const [temaRes, produkRes] = await Promise.all([
        api.get('/tema'),
        api.get('/produk'),
      ])

      tema.value = temaRes.data
      produk.value = produkRes.data

      initialized.value = true
    } catch (err) {
      error.value = err.response?.data?.detail || err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // FILTER TEMA
  function setTema(id = null) {
    filterTema.value = id
  }

  // FILTER PREMIUM
  function setPremium(value = null) {
    filterPremium.value = value
  }

  // RESET FILTER
  function resetFilter() {
    filterTema.value = null
    filterPremium.value = null
  }

  // DETAIL PRODUK DARI CACHE
  function getProdukById(id) {
    return produk.value.find(item => item.id === id) || null
  }

  // TEMA DARI CACHE
  function getTemaById(id) {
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
