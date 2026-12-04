// Pesan untuk status selain "ok", dipakai semua tema dan halaman gerbang.
const PESAN = {
  nodomain: ['Domain belum terhubung', 'Domain ini belum dipasangkan dengan undangan. Hubungi pengundang.'],
  notfound: ['Undangan tidak ditemukan', 'Periksa kembali link undangan Anda.'],
  expired: ['Undangan sudah berakhir', 'Terima kasih atas perhatian Anda.'],
  notema: ['Tema belum tersedia', 'Hubungi pengundang untuk memeriksa pengaturan tema.'],
  error: ['Gagal memuat undangan', 'Periksa koneksi Anda lalu muat ulang halaman.'],
}

export function pesanStatus(status) {
  const [judul, isi] = PESAN[status] ?? PESAN.error
  return { judul, isi }
}
