import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { getProduk, getTema } from '../api/catalog'
import type { Produk, Tema } from '../types/catalog'

export type Tipe = 'all' | 'gratis' | 'premium'
export type Urutan = 'default' | 'termurah' | 'termahal' | 'nama'

export function useCatalog() {
  const tema = ref<Tema[]>([])
  const produk = ref<Produk[]>([])
  const loading = ref(true)
  const error = ref('')

  const search = ref('')
  const temaAktif = ref('all')
  const tipe = ref<Tipe>('all')
  const urutan = ref<Urutan>('default')

  let ctrl: AbortController | null = null

  async function load() {
    ctrl?.abort()
    ctrl = new AbortController()
    loading.value = true
    error.value = ''
    try {
      const [t, p] = await Promise.all([getTema(ctrl.signal), getProduk(undefined, ctrl.signal)])
      tema.value = t
      produk.value = p
    } catch (e: any) {
      if (e?.name === 'AbortError') return
      error.value = e?.message || 'Terjadi kesalahan saat memuat data'
    } finally {
      loading.value = false
    }
  }

  const temaMap = computed(() => new Map(tema.value.map((t) => [t.id, t])))

  const countByTema = computed(() => {
    const m: Record<string, number> = {}
    for (const p of produk.value) m[p.tema_id] = (m[p.tema_id] || 0) + 1
    return m
  })

  const filtered = computed(() => {
    const q = search.value.trim().toLowerCase()
    let list = produk.value.filter((p) => {
      if (temaAktif.value !== 'all' && p.tema_id !== temaAktif.value) return false
      if (tipe.value === 'gratis' && p.premium) return false
      if (tipe.value === 'premium' && !p.premium) return false
      if (q && !`${p.nama} ${p.deskripsi}`.toLowerCase().includes(q)) return false
      return true
    })
    if (urutan.value === 'termurah') list = [...list].sort((a, b) => a.harga - b.harga)
    else if (urutan.value === 'termahal') list = [...list].sort((a, b) => b.harga - a.harga)
    else if (urutan.value === 'nama') list = [...list].sort((a, b) => a.nama.localeCompare(b.nama))
    return list
  })

  const adaFilter = computed(
    () => !!search.value || temaAktif.value !== 'all' || tipe.value !== 'all' || urutan.value !== 'default',
  )

  function reset() {
    search.value = ''
    temaAktif.value = 'all'
    tipe.value = 'all'
    urutan.value = 'default'
  }

  onMounted(load)
  onBeforeUnmount(() => ctrl?.abort())

  return {
    tema, produk, loading, error,
    search, temaAktif, tipe, urutan,
    temaMap, countByTema, filtered, adaFilter,
    load, reset,
  }
}
