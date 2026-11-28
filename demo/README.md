# Rekaman Demo Coffee Shop REST API

## Berkas

| Berkas | Fungsi |
| --- | --- |
| `api-walkthrough.html` | UI browser yang mengirim fetch ke server Express nyata |
| `record-api-demo.py` | Menyalakan server lokal, menjalankan 15 skenario, dan merekam Chrome |
| `coffee-shop-api-demo.mp4` | Rekaman H.264 1280x720 tanpa narasi audio |
| `coffee-shop-api-demo-poster.jpg` | Pratinjau dari frame rekaman aktual |
| `api-test-results.json` | Status, assertion, hash sumber, respons redacted, dan metadata rekaman |

## Perekaman ulang

Jalankan dari root repositori, bukan dari dalam `demo/`:

```bash
python3 -m pip install -r requirements-demo.txt
python3 demo/record-api-demo.py
```

Prasyarat tambahan: Node.js, `/usr/bin/google-chrome`, `ffmpeg`, dan `ffprobe`. Instalasi Python bersifat opsional untuk API; gunakan virtual environment bila sistem membatasi instalasi paket. Script menggunakan executable Chrome pada path Linux tersebut.

Recorder membaca token demonstrasi dari `middleware.js` hanya ke memori runtime, tidak menulis atau mencetak nilainya. Server Node menggunakan port bebas melalui `PORT`, lalu dihentikan saat recorder selesai. HTML dimuat pada origin yang sama dengan server, bukan mengandalkan CORS dari `file://` atau GitHub Pages.

Perekaman dijalankan terhadap 15 skenario: profil API, lima menu awal, detail menu, kategori tanpa parameter, filter Coffee, search latte, POST, PUT, validasi 400, DELETE tanpa token 401, DELETE dengan token 200, pemeriksaan item terhapus 404, wildcard, endpoint tidak dikenal 404, serta lima menu akhir. Status dan isi respons harus sesuai; kegagalan assertion menghentikan recorder.

`api-test-results.json` menjelaskan rekaman browser. Pengujian `npm test` dijalankan terpisah dan tidak diklaim sebagai bagian dari laporan rekaman tersebut.

## Batasan dan penggunaan hasil

- Data in-memory kembali ke seed saat server diulang.
- Header auth statis bersifat demo-only, bukan keamanan produksi.
- Wildcard mengembalikan segmen JSON, bukan byte berkas.
- GitHub Pages menyajikan rekaman dan presentasi, bukan backend Express.
- Membuka `api-walkthrough.html` langsung pada Pages atau `file://` bukan cara menjalankan API. Gunakan recorder untuk menyiapkan same-origin yang benar.
- Video tidak tertanam di dalam HTML slide. Saat menyalin atau mengekspor `coffee-shop-api-presentation.html`, pertahankan folder `demo/` di samping HTML.
- Rekaman adalah pengujian browser aktual tanpa narasi, bukan screenshot Postman/Thunder Client.
- `.recordings/`, `qa/`, dan `__pycache__/` merupakan berkas lokal yang diabaikan Git.
