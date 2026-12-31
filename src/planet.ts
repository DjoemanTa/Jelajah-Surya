export type Planet = {
  nama: string; warna: number; ukuran: number
  jarak: number; cepat: number; fakta: string
}

export const PLANET: Planet[] = [
  { nama: 'Merkurius', warna: 0xb5a79a, ukuran: 0.4, jarak: 5, cepat: 1.6, fakta: 'Planet terdekat dari Matahari. Setahunnya hanya 88 hari.' },
  { nama: 'Venus', warna: 0xe8c27a, ukuran: 0.7, jarak: 7, cepat: 1.2, fakta: 'Planet terpanas, suhunya sekitar 465°C.' },
  { nama: 'Bumi', warna: 0x3f8efc, ukuran: 0.75, jarak: 9.5, cepat: 1, fakta: 'Satu-satunya planet yang diketahui memiliki kehidupan.' },
  { nama: 'Mars', warna: 0xd9623b, ukuran: 0.55, jarak: 12, cepat: 0.8, fakta: 'Berwarna merah karena debu besi oksida.' },
  { nama: 'Jupiter', warna: 0xd8a878, ukuran: 1.8, jarak: 16, cepat: 0.45, fakta: 'Planet terbesar di tata surya.' },
  { nama: 'Saturnus', warna: 0xe6d39a, ukuran: 1.5, jarak: 21, cepat: 0.33, fakta: 'Terkenal dengan cincin dari es dan batuan.' },
  { nama: 'Uranus', warna: 0x8fd9e0, ukuran: 1.1, jarak: 25, cepat: 0.23, fakta: 'Porosnya sangat miring, sekitar 98 derajat.' },
  { nama: 'Neptunus', warna: 0x4a66e0, ukuran: 1.05, jarak: 29, cepat: 0.18, fakta: 'Anginnya termasuk yang tercepat di tata surya.' },
]