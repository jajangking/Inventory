# 📦 Inventory + Katalog Publik

Web app untuk mencatat barang pribadi sekaligus menerbitkan sebagian barang ke katalog publik. Panel admin mencatat **nama, qty, nilai (Rp), tempat penyimpanan, kondisi, tanggal beli, foto, dan timestamp**. Halaman publik menampilkan barang yang sengaja diterbitkan: nama, deskripsi, kategori, kondisi, harga, status, dan foto.

Data tersimpan di **Firebase** (akun Google kamu): login via **Google Sign-In**, data & foto di **Firestore**: 100% gratis di plan Spark, **tanpa kartu kredit**. Bisa dibuka dari HP maupun laptop.

> 💡 Kenapa foto di Firestore, bukan Cloud Storage? Sejak 3 Feb 2026, Cloud Storage wajib plan Blaze (berbayar). Foto disimpan sebagai base64 di dokumen Firestore (kompres otomatis ≤ ~850KB/foto), gratis, privat per user, tanpa billing.

## ✨ Fitur

- **Login Google**: privat per akun, tiap user cuma bisa akses datanya sendiri
- **Katalog publik**: halaman tanpa login yang hanya menampilkan barang yang diterbitkan, lengkap dengan pencarian, filter kategori, harga, status, dan tombol WhatsApp
- **Terbitkan per barang**: pilih harga tayang dan status, lalu salin nama, deskripsi, kategori, kondisi, dan foto ke koleksi publik. Lokasi penyimpanan dan catatan pribadi tidak ikut.
- **CRUD barang**: nama, deskripsi, kategori, lokasi, qty + satuan, nilai satuan (Rp), kondisi, tanggal beli, catatan
- **Foto barang**: multi-foto (maks 10), otomatis dikompres ke JPG, pilih foto utama, galeri + lightbox
- **Loading spinner**: spinner global + spinner di tombol tiap aksi yang nunggu respon server (simpan, hapus, import, backup, login)
- **Riwayat stok masuk/keluar**: tombol `+`/`−` qty cepat di daftar barang & halaman detail, penyesuaian manual dengan alasan, serta log lengkap per item (kapan, dari berapa ke berapa, alasannya)
- **Tracker peminjaman**: pinjamkan barang ke teman/keluarga, catat siapa, kapan, dan tenggat kembali, dengan pengingat "terlambat/H-n" di dashboard
- **Grafik statistik**: tren nilai inventaris 12 bulan, nilai per kategori & lokasi, komposisi kondisi barang (tanpa library eksternal)
- **Timestamp otomatis**: kapan barang dibuat & terakhir diubah
- **Dashboard**: total jenis barang, total qty, total nilai (Rp), rekap nilai per lokasi & per kategori, barang terbaru & termahal
- **Pencarian & filter**: cari nama/deskripsi/catatan, filter kategori & lokasi, sortir (terbaru, nama, nilai, qty)
- **Kategori & lokasi**: kelola bebas, rename/hapus otomatis menyesuaikan item
- **Export CSV**: ramah Excel (UTF-8 BOM)
- **Backup JSON**: seluruh data + foto (base64), bisa di-restore lewat Import
- **Data contoh**: tombol sekali-klik buat isi 8 item demo
- **Responsive**: nyaman di HP & desktop, dark mode otomatis

## 🚀 Cara Menjalankan

```bash
npm install
npm start
# katalog publik: http://localhost:3000
# panel admin:    http://localhost:3000/admin.html
```

> Server-nya hanya static file server. Semua data & auth ditangani Firebase dari sisi browser.

## 🔥 Setup Firebase Console (WAJIB, sekali saja)

App ini memakai Firebase project **`dimonitor-1c806`** (config ada di `public/firebase-config.js`). Supaya jalan, lakukan 3 langkah ini di [Firebase Console](https://console.firebase.google.com):

### 1. Aktifkan Google Sign-In
**Authentication → Sign-in method → Google → Enable → Save**

### 2. Daftarkan domain preview / domain kamu
**Authentication → Settings → Authorized domains → Add domain**
- Kalau jalan lokal: `localhost` sudah terdaftar otomatis
- Kalau dibuka lewat preview Arena: tambahkan domain-nya persis seperti di address bar (format `xxxx-xxxxx.e2b.app`)

> ⚠️ Tanpa ini, login akan gagal dengan error `auth/unauthorized-domain`.

### 3. Buat Firestore + Security Rules
**Firestore Database → Create database**, lalu deploy aturan dari repo:

```bash
npx firebase-tools deploy --only firestore:rules
```

Atau buka tab **Rules** di Firebase Console dan tempel isi `firestore.rules`.

Aturan di file itu membatasi:

- `users/{uid}/...` hanya bisa dibaca dan ditulis oleh pemilik akun.
- `public_items` dan `public_config` bisa dibaca semua orang.
- Penulisan koleksi publik hanya oleh UID yang tercatat di `public_config/site.ownerUid`.

Dokumen `public_config/site` dibuat otomatis saat kamu pertama kali menyimpan profil publik atau menerbitkan barang dari akun pemilik. Simpan profil publik dulu sebelum membagikan link katalog. **Cloud Storage tidak dipakai**: tidak perlu setup Storage/rules/billing sama sekali.

## 🗂 Struktur Data

Data privat:

```
users/{uid}/
├── items/{itemId}        → name, category, location, qty, unit, value,
│                           condition, purchaseDate, notes,
│                           photoRefs[], primaryPhotoIndex,
│                           published, publicPrice, publicStatus,
│                           createdAt, updatedAt
├── photos/{photoId}      → itemId, data (base64 dataURL), createdAt
├── categories/{id}       → name, createdAt
└── locations/{id}        → name, description, createdAt
```

Data publik:

```
public_config/site        → ownerUid, sellerName, whatsapp, area, intro, updatedAt
public_items/{itemId}     → name, description, category, condition, price, status,
                            cover (thumbnail base64), photoCount, sourceItemId,
                            publishedAt, updatedAt
public_items/{itemId}/photos/{photoId}
                          → data (base64 dataURL), order, createdAt
```

- `category` & `location` disimpan sebagai **nama string** (hapus/rename kategori otomatis menyesuaikan item lewat batch write)
- `value` = nilai per satuan dalam Rupiah; **total nilai = qty × value**
- `published` menandai item privat sudah tayang. `publicPrice` dan `publicStatus` menyimpan pilihan tayangan.
- Timestamp disimpan sebagai Firestore Timestamp (ditampilkan dalam waktu lokal)
- **Foto** disimpan di dokumen terpisah (`photos/`) supaya list barang tetap ringan; diambil on-demand + di-cache di browser. Setiap foto otomatis dikompres (JPG, ≤ ~850KB). Batas ukuran dokumen Firestore 1MB
- Foto publik disimpan di subkoleksi `public_items/{itemId}/photos`. Dokumen item publik hanya menyimpan thumbnail kecil `cover` supaya grid cepat dimuat.
- Field privat seperti lokasi, catatan, tanggal beli, dan riwayat stok tidak disalin ke koleksi publik.

## 💾 Backup & Restore

| Aksi | Cara |
|---|---|
| Export CSV | Pengaturan → **Export CSV** (langsung download) |
| Backup lengkap | Pengaturan → **Backup JSON** (data + foto base64) |
| Restore / pindah device | Pengaturan → **Import JSON** (data digabung, tidak menimpa) |

## 🧱 Struktur Proyek

```
├── server/index.js        # static server (Express)
├── firestore.rules        # aturan Firestore privat + publik
├── firebase.json          # konfigurasi Firebase Hosting
├── .firebaserc            # project Firebase default
├── DESIGN.md              # arah desain halaman katalog publik
└── public/
    ├── index.html         # redirect ke katalog publik
    ├── katalog.html       # halaman katalog publik
    ├── katalog.js         # logika katalog (pencarian, filter, detail)
    ├── katalog.css        # layout katalog publik
    ├── catalog-data.js    # pembaca Firestore tanpa Auth
    ├── admin.html         # shell panel admin
    ├── app.js             # view & logika panel admin
    ├── firebase.js        # Auth Google + Firestore privat + terbitkan katalog
    ├── firebase-config.js # config Firebase project
    ├── style.css          # design system (light + dark auto)
    └── assets/            # ilustrasi & foto data contoh
```

## 🌐 Deploy Katalog Publik

Halaman publik dan panel admin adalah file statis. Deploy ke Firebase Hosting:

```bash
npx firebase-tools login
npx firebase-tools deploy --only hosting,firestore:rules
```

Setelah deploy:

1. Buka `https://dimonitor-1c806.web.app/` untuk katalog publik.
2. Buka `https://dimonitor-1c806.web.app/admin.html` untuk panel admin.
3. Tambahkan domain `dimonitor-1c806.web.app` di **Authentication → Settings → Authorized domains**.
4. Login, buka **Pengaturan**, isi nama penjual, WhatsApp, area, lalu simpan. Ini membuat `public_config/site`.
5. Buka detail barang, klik **Terbitkan ke katalog**, isi harga dan status.

Hosting statis lain (Netlify, Vercel, Cloudflare Pages) juga bisa: upload folder `public/` dan pastikan domainnya ditambahkan ke Authorized domains.

## 🔑 Catatan Keamanan

- `apiKey` pada config web Firebase **bersifat public by design**, bukan rahasia. Keamanan data diatur oleh Google Sign-In dan Security Rules.
- Data privat di `users/{uid}/...` hanya bisa dibaca dan ditulis oleh akun pemilik.
- Data publik di `public_items` dan `public_config` memang bisa dibaca siapa saja. Hanya UID pemilik yang bisa menulis, ditentukan oleh `public_config/site.ownerUid`.
- `public_config/site` dibuat oleh akun pertama yang menyimpan profil atau menerbitkan barang. Lakukan langkah 4 segera setelah deploy supaya akun lain tidak mengklaimnya. Untuk mengunci lebih awal, buat dokumen `public_config/site` manual di Firestore Console dengan field `ownerUid` berisi UID akun kamu.
- Jangan pernah menaruh service account key / private key di repo ini.

## 🗺️ Roadmap Fitur Berikutnya

Rencana pengembangan ke depan (bisa berubah sesuai kebutuhan):

- [ ] **Lokasi berjenjang + QR Code**: struktur lokasi bertingkat (Rumah → Kamar → Lemari → Rak → Kotak) + QR code per item untuk menemukan barang fisik
- [ ] **Pengingat garansi & perawatan**: tanggal garansi berakhir & jadwal servis, dengan panel "Perlu Perhatian" di dashboard
- [x] **Grafik statistik**: chart nilai per kategori & lokasi, tren nilai inventaris per bulan
- [x] **Tracker peminjaman**: catat barang dipinjam siapa, kapan harus dikembalikan
- [ ] **PWA**: pasang aplikasi ke HP langsung dari browser (installable)
- [ ] **Export PDF**: laporan inventaris siap cetak
- [ ] **Tag fleksibel**: label tambahan di luar kategori (mis. "favorit", "penting", "hibahkan")
