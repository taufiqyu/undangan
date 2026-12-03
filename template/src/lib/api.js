import axios from 'axios'

// Satu instance untuk semua tema.
// VITE_API_URL contoh: https://fastapi-github.vercel.app
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
})
