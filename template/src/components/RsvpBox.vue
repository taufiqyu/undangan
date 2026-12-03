<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useUndanganStore } from '../stores/undangan'

const route = useRoute()
const store = useUndanganStore()

const LABEL = { hadir: 'Hadir', tidak: 'Tidak hadir', mungkin: 'Masih ragu' }

const form = reactive({
  nama: String(route.query.to || '').slice(0, 100), // isi otomatis dari ?to=
  kehadiran: 'hadir',
  ucapan: '',
})
const kirim = ref(false)
const pesan = ref('')
const galat = ref('')

onMounted(() => store.muatRsvp())

async function submit() {
  pesan.value = ''
  galat.value = ''
  kirim.value = true

  try {
    await store.kirimRsvp({ ...form })
    pesan.value = 'Terima kasih, ucapan Anda sudah terkirim.'
    form.ucapan = ''
  } catch (err) {
    const s = err.response?.status
    galat.value =
      s === 429
        ? 'Anda terlalu sering mengirim. Coba lagi nanti.'
        : s === 422
          ? 'Periksa isian Anda (nama dan ucapan minimal 2 huruf).'
          : s === 404
            ? 'Undangan tidak ditemukan.'
            : 'Gagal mengirim, coba lagi.'
  } finally {
    kirim.value = false
  }
}
</script>

<template>
  <div>
    <form class="space-y-3 text-left" @submit.prevent="submit">
      <input
        v-model.trim="form.nama"
        required
        minlength="2"
        maxlength="100"
        placeholder="Nama Anda"
        class="w-full rounded-xl border border-stone-300 bg-white px-4 py-2"
      />
      <select
        v-model="form.kehadiran"
        class="w-full rounded-xl border border-stone-300 bg-white px-4 py-2"
      >
        <option value="hadir">Hadir</option>
        <option value="tidak">Tidak hadir</option>
        <option value="mungkin">Masih ragu</option>
      </select>
      <textarea
        v-model.trim="form.ucapan"
        required
        minlength="2"
        maxlength="500"
        rows="3"
        placeholder="Tulis ucapan dan doa"
        class="w-full rounded-xl border border-stone-300 bg-white px-4 py-2"
      ></textarea>
      <button
        :disabled="kirim"
        class="w-full rounded-full bg-rose-600 py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        {{ kirim ? 'Mengirim…' : 'Kirim' }}
      </button>
      <p v-if="pesan" class="text-sm text-green-700">{{ pesan }}</p>
      <p v-if="galat" class="text-sm text-red-600">{{ galat }}</p>
    </form>

    <!-- Ucapan tamu ditampilkan sebagai teks biasa ({{ }}), bukan v-html -->
    <ul v-if="store.ucapan.length" class="mt-6 max-h-80 space-y-3 overflow-y-auto text-left">
      <li v-for="r in store.ucapan" :key="r.id" class="rounded-xl bg-stone-50 p-3">
        <p class="text-sm font-medium">
          {{ r.nama }}
          <span class="ml-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-normal text-rose-700">
            {{ LABEL[r.kehadiran] }}
          </span>
        </p>
        <p class="mt-1 text-sm text-stone-600">{{ r.ucapan }}</p>
      </li>
    </ul>
  </div>
</template>
