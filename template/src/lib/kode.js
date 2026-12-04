import { api } from './api'

// Menentukan undangan + tema untuk halaman ini. Kode TIDAK ada di URL.
//
// 1. VITE_KODE_UNDANGAN diisi -> mode terkunci (satu deploy = satu undangan)
// 2. selain itu -> tanya API undangan mana yang terhubung ke domain ini
//    (PUT /api/domain/{host} di sisi admin)
export async function resolveKode() {
  const pin = String(import.meta.env.VITE_KODE_UNDANGAN || '').trim()
  if (pin) return { kode: pin, tema: import.meta.env.VITE_TEMA || 'tema1' }

  const host = location.hostname.toLowerCase()
  const { data } = await api.get(`/api/domain/${encodeURIComponent(host)}`)
  return { kode: data.kode, tema: data.tema }
}
