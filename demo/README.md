# Demo Browser Coffee Shop REST API

Folder ini berisi video pengujian terhadap server Express lokal, bukan aplikasi CRUD online.

Video publik: https://abel-ti23.github.io/midterm-expressjs-rest-api/demo/coffee-shop-api-demo.mp4

## Berkas

| Berkas | Fungsi |
| --- | --- |
| `coffee-shop-api-demo.mp4` | Rekaman Console DevTools Chrome asli, request HTTP nyata, dan narasi sintetis Bahasa Indonesia |
| `coffee-shop-api-demo-poster.jpg` | Pratinjau yang diambil dari frame video aktual |
| `api-test-results.json` | Status HTTP, pemeriksaan payload, dan hash sumber pada saat perekaman |
| `narration-id.md` | Naskah lengkap narasi sintetis Bahasa Indonesia |
| `captions-id.vtt` | Subtitle opsional yang dapat dinyalakan pada pemutar video di slide 6 |

## Isi dan asal bukti

Video memperlihatkan perintah `fetch` melalui Console browser: identitas API, daftar/detail menu, kategori opsional, filter kategori, pencarian, tambah, ubah, validasi, otorisasi DELETE, wildcard bernama, dan respons 404. Status serta data berasal dari proses Express yang benar-benar berjalan. Array menu ditampilkan sebagai tabel Console agar mudah dibaca; respons objek ditampilkan sebagai JSON. Nilai token demo disamarkan menjadi `[REDACTED]`.

Langkah browser dioperasikan secara otomatis untuk keperluan perekaman. Tidak ada respons API yang dibuat-buat. Suara narasi dihasilkan dengan text-to-speech Bahasa Indonesia, bukan rekaman suara mahasiswa. Video bukan bukti bahwa pengguna mengetik seluruh langkah secara manual dan bukan bukti adanya backend publik.

Laporan merekam hasil pada saat video final dibuat. `sourceHashes` mencocokkan kode API utama dengan sumber yang diuji. Hash recorder, jika tercantum, merujuk pada alat lokal yang sengaja tidak dimasukkan dalam submission. Jumlah dan hasil skenario aktual dapat dibaca langsung pada laporan.

## Mengulang demo secara manual tanpa aplikasi tambahan

1. Jalankan `npm ci` jika dependency proyek belum tersedia, kemudian `npm start`.
2. Gunakan terminal dengan curl yang sudah tersedia, atau buka `http://localhost:3000/menus` di browser biasa.
3. Untuk CRUD lengkap di browser, buka Console pada Developer Tools dan ikuti [panduan demo langsung](../docs/midterm-study-guide.md#6-demo-langsung-manual). Tidak perlu extension, klien API tambahan, recorder, atau pembuat suara.
4. Baca status dan respons setiap request. Gunakan ID dari respons POST, bukan angka tebakan.

Node.js/npm dan dependency Express tetap diperlukan untuk menjalankan aplikasi. Curl tidak perlu dipasang jika memilih jalur browser. Data tersimpan di memori dan kembali ke lima menu awal ketika proses Node diulang.

## Batas submission

Recorder, profil Chrome, pembuat suara, dependency Python, cache, dan alat publikasi berada di lokasi lokal yang diabaikan Git. Berkas-berkas tersebut tidak diperlukan untuk menjalankan API atau mengikuti demo manual.

GitHub Pages menyajikan slide dan video statis, bukan menjalankan Express. Video dapat diputar ulang, tetapi input di dalam rekaman tidak interaktif. Saat menyalin HTML presentasi, pertahankan folder `demo/` di sampingnya agar jalur video dan poster tetap benar.
