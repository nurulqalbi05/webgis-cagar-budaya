# Panduan

## Ganti file di GitHub
1. Ekstrak ZIP di komputer.
2. Buka repository > **Add file** > **Upload files**.
3. Seret **isi** folder (index.html, css, js, data, legend, markers, webfonts, dll.), bukan folder pembungkusnya.
4. Klik **Commit changes**. File bernama sama otomatis tertimpa.
5. **Settings > Pages** > Source: *Deploy from a branch* > Branch `main`, folder `/ (root)` > **Save**.
6. Tunggu beberapa menit, buka link yang muncul, lalu tekan Ctrl+F5.

## Pemetaan fitur wajib
| Fitur | Lokasi |
|---|---|
| Judul dan abstrak | Header dan kartu Abstrak (tab Jelajah) |
| Daftar layer + legenda | Tab Layer |
| Alat ukur | Ikon penggaris di kiri atas peta |
| Popup atribut beralias | Klik objek di peta |
| Pencarian | Tab Jelajah (nama, periode, fungsi, akses) |
| Skala dan basemap | Skala kiri bawah; basemap di tab Layer |
| Hover, geolocate, filter, label, cluster | Hover di peta; ikon lokasi; filter kategori dan kecamatan; opsi di tab Layer |
| Widget lain | Tab Analisis: buffer dan query spasial |

## Uji fungsi
- [ ] Semua layer tampil; ikon cagar budaya berbeda per kategori
- [ ] Total 28; Bangunan 13, Kawasan 6, Struktur 5, Situs 4
- [ ] Filter kecamatan: Tengah 20, Utara 5, Selatan 3
- [ ] Cari "plengkung" lalu klik hasilnya
- [ ] Hover pada ikon, zona, jalan, dan kecamatan: warna emas muncul
- [ ] Tab Layer: matikan tiap layer, centang label, cluster, ganti basemap
- [ ] Tab Analisis: pilih objek, radius 500 m, jalankan buffer
- [ ] Ukur jarak dan luas; tombol lokasi saya (perlu HTTPS)
- [ ] Buka di HP
