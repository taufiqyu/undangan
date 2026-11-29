<script setup>
import { useCounterStore } from '@stores/counter'

const counter = useCounterStore()
</script>

<template>
  <div>
    <p>Angka saat ini: {{ counter.count }}</p>
    <button @click="counter.increment()">Tambah</button>
  </div>
</template>
