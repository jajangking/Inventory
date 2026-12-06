/**
 * Inventory — static server (data disimpan di Firebase: Auth, Firestore, Storage).
 * Jalankan: npm start  (default http://localhost:3000)
 */
const express = require('express');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

app.disable('x-powered-by');

// Halaman publik di root. Panel admin di /admin.html.
app.get('/', (req, res) => res.redirect('/katalog.html'));
app.get(['/katalog', '/katalog/'], (req, res) => res.redirect('/katalog.html'));
app.get(['/admin', '/admin/'], (req, res) => res.redirect('/admin.html'));

// no-cache = browser wajib revalidate setiap request (304 kalau tidak berubah).
// Mencegah file JS/CSS basi yang menyebabkan error seperti "state.movements is not iterable".
app.use(express.static(path.join(__dirname, '..', 'public'), {
  setHeaders(res) {
    res.setHeader('Cache-Control', 'no-cache');
  },
}));

// Tidak ada fallback ke admin.html. Routing admin memakai hash (#/...), jadi
// path server selalu /admin.html. Path lain yang tidak ada memang 404.
app.listen(PORT, HOST, () => {
  console.log(`✅ Inventory berjalan di http://${HOST}:${PORT}`);
});
