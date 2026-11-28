# Rekaman Pendukung Coffee Shop REST API

Folder ini memuat hasil rekaman pengujian, bukan aplikasi CRUD online.

| Berkas | Fungsi |
| --- | --- |
| `coffee-shop-api-demo.mp4` | Rekaman request HTTP aktual, H.264 1280x720 tanpa narasi |
| `coffee-shop-api-demo-poster.jpg` | Pratinjau dari frame rekaman |
| `api-test-results.json` | Laporan 15 skenario pada waktu rekaman; token disamarkan |

## Bukan pengganti demo langsung

Video dapat diputar ulang, tetapi penonton tidak dapat mengubah input di dalam video.
API aslinya tetap dapat didemokan manual dengan menjalankan `npm start` lalu mengirim request menggunakan Postman atau curl. Ikuti [panduan demo manual](../docs/midterm-study-guide.md#6-demo-langsung-manual).

GitHub Pages hanya menyajikan presentasi dan rekaman, bukan menjalankan Express.
Data API disimpan di memori dan kembali ke lima data awal ketika proses Node diulang.

## Batas submission dan asal laporan

Alat recorder, HTML internal untuk perekaman, dependency Python, cache browser, dan tooling publikasi tidak disertakan dalam versi submission ini. Berkas lokalnya diabaikan Git; penggunaan API hanya memerlukan Node.js dan dependency npm.

`api-test-results.json` adalah bukti historis saat rekaman dibuat, bukan klaim bahwa server API publik sedang aktif. Entri `sourceHashes` untuk `demo/record-api-demo.py` dan `demo/api-walkthrough.html` menunjuk ke alat lokal pada saat itu; sumber recorder tidak lagi dibundel dalam submission. Laporan asli dipertahankan, bukan diubah agar seolah-olah pengujian baru dilakukan.

Saat menyalin HTML presentasi, pertahankan folder `demo/` di sampingnya agar path video dan poster tetap benar. Rekaman ini bukan screenshot Postman/Thunder Client.
