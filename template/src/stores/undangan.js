import { defineStore } from 'pinia'
import { api } from '../lib/api'

const KODE_VALID = /^[a-zA-Z0-9_-]{3,64}$/

// Pakai peran (pria/wanita) kalau ada; data lama tanpa peran jatuh ke urutan list
function cari(data, peran, urutan) {
  const list = data?.mempelai ?? []
  if (list.some((m) => m.peran)) return list.find((m) => m.peran === peran) ?? null
  return list[urutan] ?? null
}

export const useUndanganStore = defineStore('undangan', {
  state: () => ({
    kode: null,
    data: null,
    // idle | loading | ok | nokode | notfound | expired | error
    status: 'idle',
    rsvp: [],
  }),

  getters: {
    pria: (s) => cari(s.data, 'pria', 0),
    wanita: (s) => cari(s.data, 'wanita', 1),
    // API mengirim semua foto; yang disembunyikan admin (tampil: false) disaring di sini
    galeri: (s) => (s.data?.galeri ?? []).filter((g) => g.tampil !== false),
    ucapan: (s) =>
      s.rsvp
        .filter((r) => r.tampil !== false)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
  },

  actions: {
    async muat(kode) {
      if (!kode) {
        this.status = 'nokode'
        return
      }
      if (!KODE_VALID.test(kode)) {
        this.status = 'notfound'
        return
      }
      if (this.kode === kode && this.status === 'ok') return

      this.kode = kode
      this.status = 'loading'
      this.data = null
      this.rsvp = []

      try {
        const { data } = await api.get(`/api/undangan/${kode}`)
        this.data = data
        this.status = 'ok'
      } catch (err) {
        const s = err.response?.status
        this.status = s === 404 ? 'notfound' : s === 410 ? 'expired' : 'error'
      }
    },

    async muatRsvp() {
      if (!this.kode) return
      try {
        const { data } = await api.get(`/api/rsvp/${this.kode}`)
        this.rsvp = data
      } catch {
        // dinding ucapan bersifat tambahan: kalau gagal, undangan tetap tampil
      }
    },

    async kirimRsvp(form) {
      const { data } = await api.post('/api/rsvp', {
        ...form,
        kode_undangan: this.kode,
      })
      this.rsvp.push(data)
      return data
    },
  },
})
