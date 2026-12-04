import { storeToRefs } from 'pinia'
import { useUndanganStore } from '../stores/undangan'

// Dipakai SEMUA tema dan halaman gerbang. Kode dicari dari domain (lihat lib/kode.js),
// bukan dari URL, dan dimuat sekali walau dipanggil dari beberapa komponen.
export function useUndangan() {
  const store = useUndanganStore()
  const { data, status } = storeToRefs(store)

  store.siapkan()

  return { store, data, status }
}
