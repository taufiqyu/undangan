export interface Tema {
  id: string
  nama: string
  deskripsi: string
}

export interface Produk {
  id: string
  tema_id: string
  nama: string
  deskripsi: string
  thumbnail: string
  preview_url: string
  harga: number
  premium: boolean
}
