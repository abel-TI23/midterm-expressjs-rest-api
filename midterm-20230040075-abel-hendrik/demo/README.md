# Demo Walkthrough & Rekaman API (Coffee Shop Menu ExpressJS 5)

Direktori ini berisi perangkat demonstrasi langsung terhadap server ExpressJS 5 (`index.js`, `middleware.js`, `routes/menus.js`) tanpa memodifikasi kode API inti maupun memalsukan respons.

## Daftar Berkas

- `demo/demo.html`: Antarmuka browser fixed `1280x720` yang memanggil 15 skenario endpoint secara berurutan lewat `fetch()` same-origin dan memverifikasi status HTTP serta isi JSON respons secara nyata.
- `demo/record_demo.py`: Skrip Python Playwright yang menjalankan `node index.js` pada port loopback bebas (`PORT`), membuka `/menus` untuk membangun same-origin, menyuntikkan HTML walkthrough, membaca token demo dari `middleware.js` ke memori JS tanpa menuliskannya ke file/log, merekam interaksi nyata di `/usr/bin/google-chrome`, mengonversi video ke H.264/yuv420p (`demo/api-demo.mp4`), serta menulis laporan verifikasi (`demo/verification.json`).
- `demo/api-demo.mp4`: Hasil rekaman video aktual `1280x720` (`H.264`, `yuv420p`) yang disematkan pada Slide 6 di `index.html`.
- `demo/api-demo-poster.jpg`: Pratinjau yang diambil dari frame rekaman aktual, ditampilkan sebelum video diputar.
- `demo/verification.json`: Laporan verifikasi status aktual per skenario, hash SHA-256 berkas sumber, respons yang sudah disamarkan (`[REDACTED]`), dan metadata video dari `ffprobe`.

## Cara Menjalankan Rekaman Ulang

Prasyarat yang sudah tersedia di sistem: Python 3 dengan `playwright`, `node`, `ffmpeg`, `ffprobe`, dan `/usr/bin/google-chrome`.

```bash
python3 demo/record_demo.py
```

Skrip akan:
1. Menjalankan `node index.js` dengan variabel lingkungan `PORT` pada port loopback bebas dan menunggu `/menus` merespons `200 OK`.
2. Membuka `/menus` di Chrome headless, memuat `demo/demo.html` lewat `page.set_content`, lalu menyuntikkan token demo dari `middleware.js` ke memori JS.
3. Mengklik tombol langkah demi langkah untuk 15 skenario (~8 detik per skenario + jeda pembuka/penutup, total ~2 menit lebih).
4. Menghentikan server Node di blok `finally`, mengonversi rekaman `.webm` ke `demo/api-demo.mp4`, memverifikasi dengan `ffprobe`, menyimpan `demo/verification.json`, lalu membersihkan `demo/.recordings`.

## Catatan & Batasan Jujur

1. **Penyimpanan In-Memory:** Data `menus` berada di RAM proses Node.js (`routes/menus.js`) dan kembali ke 5 seed awal setiap kali server dijalankan ulang.
2. **Autentikasi Demo-Only:** `middleware.js` memeriksa header `x-auth-token` terhadap nilai statis untuk keperluan demonstrasi akademik `401` vs `200` pada `DELETE /menus/:id`. Token disamarkan sebagai `[REDACTED]` di UI demo, slide, dan `verification.json`, serta tidak layak untuk autentikasi produksi.
3. **Wildcard `/files/*path`:** Mengembalikan daftar segmen JSON (`rawSegments` dan `joinedPath`) untuk memperlihatkan parsing array Express 5, bukan membaca atau mengirim berkas fisik dari disk.
4. **Same-Origin untuk Mode Manual:** Karena `index.js` tidak mengaktifkan header CORS, membuka `demo/demo.html` langsung lewat `file://` tidak akan bisa memanggil `http://localhost:3000` dengan `fetch()`. Untuk menjalankan secara manual, gunakan `record_demo.py` atau sajikan pada origin yang sama dengan server Node.
5. **Ekspor HTML Presentasi:** Jika presentasi pada `index.html` diekspor melalui tombol *Download HTML*, file video `demo/api-demo.mp4` tidak ditanam di dalam file HTML tersebut; folder `demo/` harus tetap diletakkan di samping file HTML hasil ekspor agar Slide 6 dapat memutar video.
