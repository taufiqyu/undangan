// Sumber kode undangan, urutan prioritas:
// 1. VITE_KODE_UNDANGAN -> satu deploy = satu undangan (env diisi saat build)
// 2. /tema1/:kode       -> satu deploy melayani banyak undangan lewat path
// Kalau nanti kode dicari dari domain (hostname -> kode lewat API),
// tambahkan di fungsi ini; tema tidak perlu diubah.
export function resolveKode(route) {
  const kode = import.meta.env.VITE_KODE_UNDANGAN || route.params.kode || ''
  return String(kode).trim() || null
}
