# Layar Kita - Katalog Film

Frontend katalog film berbasis Node.js (Vite) + HTML, CSS, JavaScript, memakai [TMDB API](https://developer.themoviedb.org/).

Fitur: daftar film populer, pencarian judul (debounce), halaman detail (sinopsis, genre, sutradara, pemeran, trailer), tombol "Muat lebih banyak", tampilan responsif + mode gelap.

## Menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env`, isi `VITE_TMDB_API_KEY` dengan API key TMDB (v3 auth).
3. `npm run dev`, lalu buka alamat yang tampil di terminal.

Build produksi: `npm run build`.
