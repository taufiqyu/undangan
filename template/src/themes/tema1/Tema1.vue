<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUndangan } from '../../composables/useUndangan'
import RsvpBox from '../../components/RsvpBox.vue'

const route = useRoute()
const { store, data, status } = useUndangan()

// Nama tamu dari link: https://domain.com/tema1?to=Budi+Santoso
const tamu = computed(() => String(route.query.to || '').slice(0, 100))

const card = 'rounded-2xl bg-white/85 p-6 text-center shadow backdrop-blur'

const PESAN = {
  nokode: ['Kode undangan tidak ada', 'Periksa kembali link undangan Anda.'],
  notfound: ['Undangan tidak ditemukan', 'Periksa kembali link undangan Anda.'],
  expired: ['Undangan sudah berakhir', 'Terima kasih atas perhatian Anda.'],
  error: ['Gagal memuat undangan', 'Periksa koneksi Anda lalu muat ulang halaman.'],
}
const pesanStatus = computed(() => {
  const [judul, isi] = PESAN[status.value] ?? PESAN.error
  return { judul, isi }
})

// Urutan tampil: pria lalu wanita
const pasangan = computed(() =>
  [
    { m: store.pria, label: 'Putra dari' },
    { m: store.wanita, label: 'Putri dari' },
  ].filter((p) => p.m),
)

const ortu = (m) => [m.bapak, m.ibu].filter(Boolean).join(' & ')
const igUrl = (ig) => `https://instagram.com/${encodeURIComponent(String(ig).replace(/^@/, ''))}`
const waUrl = (no) => `https://wa.me/${String(no).replace(/\D/g, '')}`

// Sampul + musik. Browser memblokir autoplay, jadi musik baru diputar
// setelah tamu menekan "Buka Undangan".
const dibuka = ref(false)
const audio = ref(null)
const memutar = ref(false)

function toggleMusik(paksaPutar = false) {
  const el = audio.value
  if (!el) return
  if (paksaPutar || el.paused) {
    el.play()
      .then(() => (memutar.value = true))
      .catch(() => {})
  } else {
    el.pause()
    memutar.value = false
  }
}

function buka() {
  dibuka.value = true
  toggleMusik(true)
}

const tersalin = ref('')
async function salin(teks) {
  try {
    await navigator.clipboard.writeText(teks)
    tersalin.value = teks
    setTimeout(() => (tersalin.value = ''), 2000)
  } catch {
    // clipboard butuh HTTPS; kalau gagal, nomor tetap bisa disalin manual
  }
}

watch(
  data,
  (d) => {
    if (d?.pengantin) document.title = `Undangan ${d.pengantin}`
  },
  { immediate: true },
)
</script>

<template>
  <div class="relative isolate min-h-screen bg-stone-100 text-stone-800">
    <!-- Latar utama -->
    <div
      v-if="status === 'ok' && data.bgUtama"
      class="fixed inset-0 -z-10 bg-cover bg-center"
      :style="{ backgroundImage: `url(${data.bgUtama})` }"
    ></div>

    <!-- Memuat / error -->
    <div
      v-if="status === 'loading' || status === 'idle'"
      class="grid min-h-screen place-items-center text-stone-500"
    >
      Memuat undangan…
    </div>

    <div
      v-else-if="status !== 'ok'"
      class="grid min-h-screen place-items-center px-6 text-center"
    >
      <div>
        <h1 class="font-serif text-2xl">{{ pesanStatus.judul }}</h1>
        <p class="mt-2 text-stone-500">{{ pesanStatus.isi }}</p>
      </div>
    </div>

    <template v-else>
      <!-- Sampul -->
      <Transition
        leave-active-class="transition-all duration-700"
        leave-to-class="-translate-y-10 opacity-0"
      >
        <section
          v-if="!dibuka"
          class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-stone-900 bg-cover bg-center px-6 text-center text-white"
          :style="data.bgSampul ? { backgroundImage: `url(${data.bgSampul})` } : {}"
        >
          <div class="absolute inset-0 bg-black/50"></div>
          <div class="relative">
            <p class="text-sm uppercase tracking-[0.3em]">Undangan Pernikahan</p>
            <h1 class="mt-4 font-serif text-5xl">{{ data.pengantin }}</h1>
            <div v-if="tamu" class="mt-10">
              <p class="text-sm">Kepada Yth.</p>
              <p class="mt-1 text-xl font-semibold">{{ tamu }}</p>
            </div>
            <button
              class="mt-10 rounded-full bg-white px-8 py-3 text-sm font-medium text-stone-900 shadow"
              @click="buka"
            >
              Buka Undangan
            </button>
          </div>
        </section>
      </Transition>

      <main class="mx-auto max-w-md space-y-6 px-4 py-10">
        <!-- Mempelai -->
        <section v-if="pasangan.length" :class="card">
          <p class="text-sm uppercase tracking-widest text-stone-500">Kami yang berbahagia</p>
          <div class="mt-6 space-y-8">
            <template v-for="(p, i) in pasangan" :key="p.m.peran ?? i">
              <p v-if="i > 0" class="font-serif text-3xl text-stone-400">&amp;</p>
              <div>
                <img
                  v-if="p.m.foto"
                  :src="p.m.foto"
                  :alt="p.m.nama"
                  loading="lazy"
                  class="mx-auto h-40 w-40 rounded-full object-cover shadow"
                />
                <div
                  v-else
                  class="mx-auto grid h-40 w-40 place-items-center rounded-full bg-stone-200 font-serif text-5xl text-stone-400"
                >
                  {{ p.m.nama?.[0] }}
                </div>
                <h2 class="mt-4 font-serif text-2xl">{{ p.m.nama }}</h2>
                <p v-if="ortu(p.m)" class="mt-1 text-sm text-stone-500">
                  {{ p.label }} {{ ortu(p.m) }}
                </p>
                <a
                  v-if="p.m.ig"
                  :href="igUrl(p.m.ig)"
                  target="_blank"
                  rel="noopener"
                  class="mt-1 inline-block text-sm text-rose-600"
                >
                  {{ p.m.ig }}
                </a>
              </div>
            </template>
          </div>
        </section>

        <!-- Acara -->
        <section v-if="data.acara?.length" :class="card">
          <h2 class="font-serif text-2xl">Acara</h2>
          <article
            v-for="(a, i) in data.acara"
            :key="i"
            class="mt-6 border-t border-stone-200 pt-6 first:mt-4 first:border-0 first:pt-0"
          >
            <h3 class="font-serif text-xl">{{ a.nama }}</h3>
            <p class="mt-2">{{ a.tanggal }}</p>
            <p class="text-stone-500">{{ a.jam }}</p>
            <p class="mt-3 font-medium">{{ a.tempat }}</p>
            <p class="text-sm text-stone-500">{{ a.alamat }}</p>
            <a
              v-if="a.maps"
              :href="a.maps"
              target="_blank"
              rel="noopener"
              class="mt-4 inline-block rounded-full bg-rose-600 px-5 py-2 text-sm text-white"
            >
              Buka Peta
            </a>
          </article>
        </section>

        <!-- Cerita -->
        <section v-if="data.cerita?.length" :class="card">
          <h2 class="font-serif text-2xl">Kisah Kami</h2>
          <ol class="mt-6 space-y-6 border-l-2 border-rose-200 pl-5 text-left">
            <li v-for="(c, i) in data.cerita" :key="i" class="relative">
              <span class="absolute -left-[1.65rem] top-1.5 h-3 w-3 rounded-full bg-rose-500"></span>
              <p class="text-xs text-stone-500">{{ c.tanggal }}</p>
              <h3 class="font-serif text-lg">{{ c.judul }}</h3>
              <p class="text-sm text-stone-600">{{ c.isi }}</p>
            </li>
          </ol>
        </section>

        <!-- Galeri: hanya foto yang tidak disembunyikan admin -->
        <section v-if="store.galeri.length" :class="card">
          <h2 class="font-serif text-2xl">Galeri</h2>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <img
              v-for="g in store.galeri"
              :key="g.id ?? g.url"
              :src="g.url"
              :alt="g.caption || 'Foto galeri'"
              loading="lazy"
              class="aspect-square w-full rounded-xl object-cover"
            />
          </div>
        </section>

        <!-- Hadiah -->
        <section v-if="data.rekening?.length || data.kado" :class="card">
          <h2 class="font-serif text-2xl">Tanda Kasih</h2>
          <p class="mt-2 text-sm text-stone-500">
            Doa restu Anda sudah sangat berarti. Bila ingin memberi tanda kasih:
          </p>

          <div v-for="(r, i) in data.rekening" :key="i" class="mt-4 rounded-xl bg-stone-50 p-4">
            <p class="text-sm text-stone-500">{{ r.namaBank }}</p>
            <p class="font-mono text-lg">{{ r.noRek }}</p>
            <p class="text-sm">a.n. {{ r.atasNama }}</p>
            <button
              class="mt-2 rounded-full border border-rose-600 px-4 py-1 text-xs text-rose-600"
              @click="salin(r.noRek)"
            >
              {{ tersalin === r.noRek ? 'Tersalin ✓' : 'Salin nomor' }}
            </button>
          </div>

          <div v-if="data.kado" class="mt-4 rounded-xl bg-stone-50 p-4 text-sm">
            <p class="font-medium">Kirim kado</p>
            <p>{{ data.kado.nama }}</p>
            <p class="text-stone-500">{{ data.kado.alamat }}</p>
            <a
              v-if="data.kado.whatsapp"
              :href="waUrl(data.kado.whatsapp)"
              target="_blank"
              rel="noopener"
              class="mt-2 inline-block text-rose-600"
            >
              Hubungi via WhatsApp
            </a>
          </div>
        </section>

        <!-- RSVP + ucapan -->
        <section :class="card">
          <h2 class="font-serif text-2xl">Ucapan dan Konfirmasi</h2>
          <div class="mt-4">
            <RsvpBox />
          </div>
        </section>

        <footer class="pb-10 text-center text-xs text-stone-500">
          Terima kasih · {{ data.pengantin }}
        </footer>
      </main>

      <!-- Musik -->
      <audio v-if="data.bgMusik" ref="audio" :src="data.bgMusik" loop preload="none"></audio>
      <button
        v-if="dibuka && data.bgMusik"
        class="fixed bottom-4 right-4 z-40 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-lg shadow"
        :aria-label="memutar ? 'Jeda musik' : 'Putar musik'"
        @click="toggleMusik()"
      >
        {{ memutar ? '⏸' : '♪' }}
      </button>
    </template>
  </div>
</template>
