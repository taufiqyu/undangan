import { defineStore } from 'pinia'
import { api } from '../lib/api'
import { resolveKode } from '../lib/kode'

const KODE_VALID = /^[a-zA-Z0-9_-]{3,64}$/

// Permintaan yang sedang berjalan, dibagi ke semua pemanggil (gerbang + tema)
let sedang = null

// Pakai peran (pria/wanita) kalau ada; data lama tanpa peran jatuh ke urutan list
function cari(data, peran, urutan) {
  const list = data?.mempelai ?? []
  if (list.some((m) => m.peran)) return list.find((m) => m.peran === peran) ?? null
  return list[urutan] ?? null
}

export const useUndanganStore = defineStore('undangan', {
  state: () => ({
    kode: null, // hanya di memori, tidak pernah masuk URL
    tema: null, // dari pengaturan domain
    data: null,
    // idle | loading | ok | nodomain | notfound | expired | error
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
    // Aman dipanggil berkali-kali dari komponen mana pun
    siapkan() {
      if (this.status === 'ok') return Promise.resolve()
      if (!sedang) {
        sedang = this.muatSemua().finally(() => {
          sedang = null
        })
      }
      return sedang
    },

    async muatSemua() {
      this.status = 'loading'
      let tahap = 'domain'

      try {
        if (!this.kode) {
          const { kode, tema } = await resolveKode()
          if (!KODE_VALID.test(kode)) throw new Error('kode tidak valid')
          this.kode = kode
          this.tema = tema
        }

        tahap = 'undangan'
        const { data } = await api.get(`/api/undangan/${this.kode}`)
        this.data = data
        this.status = 'ok'
      } catch (err) {
        const s = err.response?.status
        this.status =
          s === 404 ? (tahap === 'domain' ? 'nodomain' : 'notfound') : s === 410 ? 'expired' : 'error'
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
