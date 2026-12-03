import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useUndanganStore } from '../stores/undangan'
import { resolveKode } from '../lib/kode'

// Dipakai SEMUA tema: tentukan kode, muat data, kembalikan state-nya.
export function useUndangan() {
  const route = useRoute()
  const store = useUndanganStore()
  const { data, status } = storeToRefs(store)

  watch(
    () => resolveKode(route),
    (kode) => store.muat(kode),
    { immediate: true },
  )

  return { store, data, status }
}
