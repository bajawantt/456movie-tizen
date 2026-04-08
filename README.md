# 345Movie Tizen Module

Module streaming untuk Samsung Smart TV via TizenBrew. Membuka website 345movie.nl dengan navigasi yang dioptimalkan untuk remote control TV.

## Fitur

- 🎬 Akses langsung ke 345movie.nl/movies
- 📺 Navigasi optimized untuk Samsung TV remote
- ⛶ Fullscreen mode (tombol KUNING)
- 🔄 Refresh cepat (tombol MERAH)
- ❓ Bantuan remote (tombol BIRU)
- 🔗 Input URL custom (tombol HIJAU)

## Install di TizenBrew

### Via GitHub Pages:
1. Buka TizenBrew di Samsung TV
2. Tekan tombol HIJAU (Module Manager)
3. Pilih "Add from URL"
4. Masukkan: `https://username.github.io/345movie-tizen/package.json`

### Via NPM:


## Kontrol Remote

| Tombol | Fungsi |
|--------|--------|
| ⬆⬇⬅➡ | Navigasi menu & website |
| OK/Enter | Pilih / Klik |
| Back/Return | Kembali / Exit |
| 🔴 MERAH | Refresh halaman |
| 🟢 HIJAU | Focus URL bar |
| 🟡 KUNING | Toggle fullscreen |
| 🔵 BIRU | Tampilkan bantuan |
| Play/Pause | Kontrol video |

## URL Default

- Movies: https://345movie.nl/movies
- TV Shows: https://345movie.nl/tvshows
- Trending: https://345movie.nl/trending
- Latest: https://345movie.nl/latest

## Catatan

- Module menggunakan WebView (iframe) untuk menampilkan website
- Beberapa fitur website mungkin terbatas karena kebijakan CORS/X-Frame
- Gunakan tombol Back untuk menutup pop-up atau kembali ke menu

## Update

v2.0.0 - Initial release with Samsung TV optimization
