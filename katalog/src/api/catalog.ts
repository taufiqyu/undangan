import type { Produk, Tema } from '../types/catalog'

const BASE_URL = ((import.meta.env.VITE_API_URL as string) || '').replace(/\/$/, '')

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, { signal })
  if (!res.ok) throw new Error(`Gagal memuat ${path} (${res.status})`)
  return res.json() as Promise<T>
}

export const getTema = (signal?: AbortSignal) => request<Tema[]>('/api/tema', signal)

export const getProduk = (temaId?: string, signal?: AbortSignal) =>
  request<Produk[]>(
    temaId ? `/api/produk?tema_id=${encodeURIComponent(temaId)}` : '/api/produk',
    signal,
  )

export const getProdukById = (id: string, signal?: AbortSignal) =>
  request<Produk>(`/api/produk/${encodeURIComponent(id)}`, signal)
