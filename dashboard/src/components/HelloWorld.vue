<script setup>
import { ref, computed, onUnmounted } from 'vue'

const modes = [
  { id: 'focus', label: 'Fokus', minutes: 25, badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
  { id: 'short', label: 'Istirahat Singkat', minutes: 5, badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  { id: 'long', label: 'Istirahat Panjang', minutes: 15, badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
]

const currentModeId = ref('focus')
const secondsLeft = ref(25 * 60)
const isRunning = ref(false)
const completedSessions = ref(0)

const newTask = ref('')
const tasks = ref([
  { id: 1, title: 'Selesaikan slice UI halaman utama', done: true },
  { id: 2, title: 'Review integrasi API & validasi form', done: false },
])

let timerId = null

const currentMode = computed(() =>
  modes.find((m) => m.id === currentModeId.value) || modes[0]
)

const totalSeconds = computed(() => currentMode.value.minutes * 60)

const progressPercent = computed(() => {
  if (totalSeconds.value === 0) return 0
  return Math.round(((totalSeconds.value - secondsLeft.value) / totalSeconds.value) * 100)
})

const formattedTime = computed(() => {
  const mins = Math.floor(secondsLeft.value / 60)
  const secs = secondsLeft.value % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
})

function stopTimer() {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
  isRunning.value = false
}

function toggleTimer() {
  if (isRunning.value) {
    stopTimer()
    return
  }

  isRunning.value = true
  timerId = setInterval(() => {
    if (secondsLeft.value > 1) {
      secondsLeft.value--
    } else {
      secondsLeft.value = 0
      stopTimer()
      if (currentModeId.value === 'focus') {
        completedSessions.value++
      }
    }
  }, 1000)
}

function selectMode(modeId) {
  stopTimer()
  currentModeId.value = modeId
  const target = modes.find((m) => m.id === modeId)
  secondsLeft.value = (target ? target.minutes : 25) * 60
}

function resetTimer() {
  stopTimer()
  secondsLeft.value = totalSeconds.value
}

function addTask() {
  const title = newTask.value.trim()
  if (!title) return
  tasks.value.unshift({
    id: Date.now(),
    title,
    done: false,
  })
  newTask.value = ''
}

function toggleTask(id) {
  const task = tasks.value.find((t) => t.id === id)
  if (task) task.done = !task.done
}

function removeTask(id) {
  tasks.value = tasks.value.filter((t) => t.id !== id)
}

onUnmounted(() => {
  stopTimer()
})
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6">
    <div class="w-full max-w-2xl rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-8">
      <!-- Header -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border"
            :class="currentMode.badge"
          >
            {{ currentMode.label }}
          </span>
          <h1 class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Pomodoro Focus
          </h1>
        </div>
        <div class="text-right">
          <p class="text-xs uppercase tracking-wider text-slate-400">Sesi Selesai</p>
          <p class="text-2xl font-bold text-rose-400">{{ completedSessions }}</p>
        </div>
      </div>

      <!-- Mode Switcher -->
      <div class="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800">
        <button
          v-for="mode in modes"
          :key="mode.id"
          type="button"
          @click="selectMode(mode.id)"
          class="py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer"
          :class="
            currentModeId === mode.id
              ? 'bg-slate-800 text-white shadow'
              : 'text-slate-400 hover:text-slate-200'
          "
        >
          {{ mode.label }}
        </button>
      </div>

      <!-- Timer Display -->
      <div class="rounded-2xl bg-slate-950/70 border border-slate-800/80 p-6 sm:p-8 text-center space-y-5">
        <div class="text-6xl sm:text-7xl font-mono font-extrabold tracking-wider text-white">
          {{ formattedTime }}
        </div>

        <!-- Progress Bar -->
        <div class="space-y-1.5">
          <div class="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
              :style="{ width: `${progressPercent}%` }"
            />
          </div>
          <p class="text-xs text-slate-400">{{ progressPercent }}% berjalan</p>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            @click="toggleTimer"
            class="px-7 py-3 rounded-xl font-semibold text-sm bg-rose-500 hover:bg-rose-400 active:scale-[0.99] text-white transition cursor-pointer"
          >
            {{ isRunning ? 'Jeda' : 'Mulai' }}
          </button>
          <button
            type="button"
            @click="resetTimer"
            class="px-5 py-3 rounded-xl font-semibold text-sm bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      <!-- Task List -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold text-slate-200">Target Tugas</h2>
          <span class="text-xs text-slate-400">
            {{ tasks.filter((t) => t.done).length }} / {{ tasks.length }} selesai
          </span>
        </div>

        <form @submit.prevent="addTask" class="flex gap-2">
          <input
            v-model="newTask"
            type="text"
            placeholder="Tambah tugas untuk dikerjakan..."
            class="flex-1 rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
          <button
            type="submit"
            class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white transition cursor-pointer"
          >
            Tambah
          </button>
        </form>

        <ul class="space-y-2 max-h-56 overflow-y-auto pr-1">
          <li
            v-for="task in tasks"
            :key="task.id"
            class="flex items-center justify-between gap-3 rounded-xl bg-slate-950/60 border border-slate-800/70 px-4 py-3"
          >
            <button
              type="button"
              @click="toggleTask(task.id)"
              class="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
            >
              <span
                class="w-5 h-5 rounded-md border flex items-center justify-center text-xs shrink-0 transition"
                :class="
                  task.done
                    ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-bold'
                    : 'border-slate-600 text-transparent'
                "
              >
                ✓
              </span>
              <span
                class="text-sm truncate"
                :class="task.done ? 'line-through text-slate-500' : 'text-slate-200'"
              >
                {{ task.title }}
              </span>
            </button>
            <button
              type="button"
              @click="removeTask(task.id)"
              class="text-xs text-slate-500 hover:text-rose-400 transition cursor-pointer"
              aria-label="Hapus tugas"
            >
              Hapus
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
