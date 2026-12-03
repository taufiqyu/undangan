import { createRouter, createWebHistory } from 'vue-router'

const TEMA_DEFAULT = import.meta.env.VITE_TEMA || 'tema1'

export default createRouter({
  history: createWebHistory(),
  routes: [
    // Domain tanpa path -> tema bawaan, query (?to=Nama Tamu) ikut terbawa
    { path: '/', redirect: (to) => ({ path: `/${TEMA_DEFAULT}`, query: to.query }) },

    // Tiap tema = satu route. :kode opsional (kosong kalau memakai VITE_KODE_UNDANGAN)
    { path: '/tema1/:kode?', component: () => import('../themes/tema1/Tema1.vue') },
    // { path: '/tema2/:kode?', component: () => import('../themes/tema2/Tema2.vue') },

    { path: '/:pathMatch(.*)*', component: () => import('../pages/NotFound.vue') },
  ],
})
