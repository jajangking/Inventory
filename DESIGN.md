# Desain Katalog Publik

Dokumen ini hanya mengatur halaman katalog publik (`public/katalog.html`). Panel admin memakai design system yang sudah ada di `public/style.css`.

## Tujuan

Pembeli bisa melihat barang yang dijual, harga, kondisi, dan menghubungi penjual tanpa login. Penjual mengatur isi lewat panel admin.

Bukan bagian dari halaman ini: keranjang, pembayaran, akun pembeli, chat internal, ulasan, dan rekomendasi.

## Bahasa visual

Halaman memakai token yang sudah ada di `style.css`, bukan tema baru.

| Peran | Token | Pemakaian |
|---|---|---|
| Aksi utama | `--primary-strong` `#0b7568` | tombol WhatsApp, harga, chip aktif |
| Aksen | `--primary` `#0e9384` | ring fokus, tautan |
| Peringatan kondisi | `--accent` `#f59e0b` | kondisi rusak ringan |
| Bahaya / terjual | `--danger` `#e5484d` | badge terjual, kondisi rusak |
| Latar | `--bg` `#f2f6f8` | latar halaman, tanpa gradient blob |
| Permukaan | `--card` `#ffffff` | kartu, header, modal |
| Garis | `--line` `#e2ebef` | pemisah, border kartu |

Mode gelap mengikuti `prefers-color-scheme` dari `style.css`.

## Tipografi

Font: Plus Jakarta Sans, sama dengan panel admin.

| Peran | Ukuran | Berat |
|---|---|---|
| Judul halaman | `clamp(1.6rem, 1.2rem + 2vw, 2.25rem)` | 800 |
| Nama barang di kartu | 0.95rem | 700 |
| Harga | 1rem | 800, angka tabular |
| Nama barang di detail | `clamp(1.3rem, 1.05rem + 1.4vw, 1.75rem)` | 800 |
| Harga di detail | `clamp(1.25rem, 1rem + 1.2vw, 1.55rem)` | 800 |
| Teks bantu | 0.8–0.92rem | 400–650 |

## Spacing dan grid

- Skala 4px. Jarak kartu `clamp(12px, 2vw, 18px)`.
- Lebar konten maksimum 1180px.
- Grid: `repeat(auto-fill, minmax(220px, 1fr))`. Di bawah 640px minimum 150px sehingga 360px masih muat dua kolom.
- Gambar kartu rasio 1:1. Gambar detail rasio 4:3, menjadi 1:1 di ponsel.
- Header setinggi 56–60px, sticky, dengan latar setengah transparan dan blur.

## Komponen

- **Header**: nama penjual, area, tombol WhatsApp. Area disembunyikan di bawah 480px karena sudah ada di footer. Tanpa menu tersembunyi.
- **Pencarian**: satu kolom, mencari nama, deskripsi, dan kategori.
- **Chip kategori**: berasal dari kategori barang yang tayang. Tidak ada kategori karangan.
- **Kartu barang**: foto, nama, kategori, kondisi, harga. Barang terjual diberi badge dan diletakkan di belakang.
- **Detail**: modal dua kolom di desktop, satu kolom di ponsel. Foto, harga, kondisi, status, deskripsi, tombol WhatsApp.
- **Keadaan kosong**: menjelaskan bahwa belum ada barang tayang. Tanpa data contoh.
- **Keadaan error**: pesan singkat dan tombol muat ulang. Detail teknis hanya di console.

## Referensi

1. Carousell, https://www.carousell.com/: mengambil kepadatan kartu dan penempatan harga serta kondisi. Tidak mengambil feed tanpa akhir dan iklan.
2. Facebook Marketplace, https://www.facebook.com/marketplace: mengambil urutan harga, area, dan kontak penjual. Tidak mengambil login wall dan feed algoritmik.
3. Vinted, https://www.vinted.com/: mengambil grid bersih dan filter kategori. Tidak mengambil gamifikasi dan notifikasi palsu.

## Batasan anti-slop

- Tanpa hero besar, tiga kolom fitur, atau gradient blob.
- Tanpa foto stok. Foto berasal dari barang yang benar-benar diterbitkan.
- Tanpa kalimat urgensi, diskon fiktif, atau testimoni karangan.
- Tanpa angka atau label yang tidak berasal dari data.
- Hanya field publik yang disalin: nama, deskripsi, kategori, kondisi, harga, status, foto. Lokasi penyimpanan dan catatan pribadi tidak ikut.
- Emoji tidak dipakai di halaman publik.

## Aksesibilitas

- Kontras teks minimal 4.5:1 memakai token yang ada.
- Fokus keyboard terlihat pada kartu, chip, tombol, dan tautan.
- Gambar kartu memakai `alt=""` karena nama barang ada di teks sebelahnya. Gambar detail memakai nama barang sebagai `alt`.
- Modal bisa ditutup lewat tombol, klik latar, dan Escape.
- Diuji di lebar 360px dan 1280px.
