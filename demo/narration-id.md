# Naskah Narasi Demo Browser DevTools - Coffee Shop REST API

| Identitas | Keterangan |
| --- | --- |
| Mahasiswa | Abel Hendrik M. P (NIM 20230040075, TI25I) |
| Aplikasi | Express 5 Coffee Shop Menu REST API (`http://localhost:3000`) |
| Lingkungan Uji | Chrome DevTools Console Asli (1600x900, tema terang, tanpa klien API tambahan) |

## Pengungkapan Sintesis Suara (Synthesis Disclosure)

Narasi audio Bahasa Indonesia pada video ini disintesis menggunakan paket `edge-tts` dengan suara neural `id-ID-ArdiNeural` pada kecepatan `+5%`, tanpa musik latar, dan diselaraskan ke timestamp monotonic rekaman layar aktual.

## Naskah Per Bab

### CH0 : Pembukaan & Pengenalan Sistem (00:00:00.003 - 00:00:20.312)

- Durasi audio MP3: `19.10s`
- Teks narasi: Halo, perkenalkan saya Abel Hendrik M. P dengan NIM 20230040075 dari kelas TI25I Teknik Informatika. Pada demo tugas tengah semester ini, saya menguji REST API menu coffee shop berbasis Express 5 secara langsung melalui Console Chrome DevTools pada localhost port 3000, tanpa aplikasi klien API tambahan.

### CH1 : Identitas API & Daftar Menu Awal (5 Seed) (00:00:20.312 - 00:00:40.163)

- Durasi audio MP3: `18.65s`
- Teks narasi: Pertama, kita bersihkan Console lalu mengirim request GET ke endpoint root untuk memverifikasi identitas pengembang berstatus HTTP 200. Kita hanya mencetak objek student agar dokumentasi tidak memaparkan token demo. Selanjutnya, GET slash menus menampilkan lima data seed awal dalam bentuk tabel dengan status 200.

### CH2A : Detail Menu & Optional Parameter Kategori (00:00:40.163 - 00:00:58.813)

- Durasi audio MP3: `17.45s`
- Teks narasi: Berikutnya kita menguji pengambilan detail satu menu menggunakan parameter ID pada GET slash menus slash 3, yang menghasilkan status 200 untuk Caffe Latte Creamy. Kemudian kita menguji sintaks parameter opsional Express 5 pada route kategori tanpa nama kategori, yang tetap mengembalikan seluruh lima menu dengan status 200.

### CH2B : Filter Kategori Coffee & Pencarian Query String (00:00:58.813 - 00:01:15.879)

- Durasi audio MP3: `15.86s`
- Teks narasi: Sekarang kita sertakan parameter kategori Coffee pada GET slash menus slash category slash Coffee, sehingga server memfilter tepat tiga menu kopi dengan status 200. Lalu kita jalankan endpoint bonus pencarian berdasarkan query string name sama dengan latte, dan API mengembalikan satu menu yang cocok.

### CH3 : Create (POST), Full Replace (PUT) & Verifikasi Detail (00:01:15.879 - 00:01:50.200)

- Durasi audio MP3: `20.33s`
- Teks narasi: Untuk operasi tulis, kita kirim POST ke slash menus berisi menu baru Demo Browser kategori Coffee harga 28000 dan stok 10. Server membuat ID otomatis dengan status 201 yang disimpan ke variabel idBaru. Kemudian kita lakukan pembaruan penuh empat field via PUT ke idBaru dengan stok menjadi 5, lalu memverifikasinya lewat GET detail.

### CH4 : Validasi Input (400) & Proteksi Autentikasi DELETE (401) (00:01:50.200 - 00:02:16.338)

- Durasi audio MP3: `24.94s`
- Teks narasi: Selanjutnya kita uji penanganan error validasi. Mengirim POST dengan objek kosong menghasilkan status 400 beserta pesan validasi. Lalu kita kirim DELETE ke idBaru tanpa header autentikasi. Server menolak dengan status 401 dan data tidak terhapus. Pesan token disamarkan menjadi REDACTED di Console agar rahasia tidak tampil, sedangkan variabel tokenDemo sudah disuntikkan melalui CDP sebelum perekaman.

### CH5 : Hapus Menu Terautentikasi (200) & Verifikasi 404 (00:02:16.338 - 00:02:33.933)

- Durasi audio MP3: `16.39s`
- Teks narasi: Sekarang kita kirim ulang request DELETE ke idBaru dengan menyertakan header x-auth-token menggunakan variabel tokenDemo, dan menu berhasil dihapus dengan status 200. Untuk memastikan data benar-benar terhapus, kita panggil GET ke idBaru lagi dan server mengembalikan status 404 tidak ditemukan.

### CH6 : Named Wildcard Express 5, 404 Global & Status Akhir (00:02:33.933 - 00:03:01.794)

- Durasi audio MP3: `19.46s`
- Teks narasi: Pada bagian akhir, kita menguji named wildcard route Express 5 melalui GET slash files slash images slash coffee slash latte dot jpg yang mengembalikan array segmen path dengan status 200. Lalu request ke rute tak dikenal slash unknown ditangani middleware 404 global. Terakhir, GET slash menus memastikan lima seed awal kembali utuh.

### CH7 : Penutup & Catatan Reproduksibilitas (00:03:01.794 - 00:03:24.404)

- Durasi audio MP3: `21.41s`
- Teks narasi: Sebagai penutup, seluruh data menu disimpan di memori array sehingga otomatis kembali ke lima seed awal saat proses Node.js dimulai ulang. Halaman GitHub Pages hanya menyajikan berkas statis presentasi dan video, bukan menjalankan server Express. Demo ini dapat direproduksi manual menggunakan npm start serta Console browser atau curl. Terima kasih.
