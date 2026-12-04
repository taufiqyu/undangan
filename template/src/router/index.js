import { createRouter, createWebHistory } from 'vue-router'
import { THEMES } from '../themes'

export default createRouter({
  history: createWebHistory(),
  routes: [
    // Halaman utama: domain menentukan undangan dan temanya, URL tetap bersih ("/")
    { path: '/', component: () => import('../pages/Gerbang.vue') },

    // Pratinjau tema: /tema1, /tema2 memakai undangan dari domain yang sama
    ...Object.entries(THEMES).map(([nama, muat]) => ({ path: `/${nama}`, component: muat })),

    { path: '/:pathMatch(.*)*', component: () => import('../pages/NotFound.vue') },
  ],
})
