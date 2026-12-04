import { defineAsyncComponent } from 'vue'

// Daftar tema. Tema baru: buat foldernya, lalu tambah satu baris di sini.
// Nama kunci = nilai "tema" di pengaturan domain (PUT /api/domain/{host}).
export const THEMES = {
  tema1: () => import('./tema1/Tema1.vue'),
  // tema2: () => import('./tema2/Tema2.vue'),
}

// Versi komponen (dimuat saat dibutuhkan) untuk <component :is> di halaman gerbang
export const ASYNC = Object.fromEntries(
  Object.entries(THEMES).map(([nama, muat]) => [nama, defineAsyncComponent(muat)]),
)
