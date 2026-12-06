/**
 * Pembaca katalog publik — hanya Firestore, tanpa Auth.
 * Koleksi publik diisi dari panel admin lewat tombol "Terbitkan ke katalog".
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getFirestore, collection, doc, getDoc, getDocs, query, orderBy,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const millis = (v) => (v && typeof v.toMillis === 'function' ? v.toMillis() : 0);

function withTimeout(promise, ms = 12000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Koneksi ke katalog terlalu lama.')), ms)),
  ]);
}

export async function fetchCatalog() {
  const [itemsSnap, configSnap] = await Promise.all([
    withTimeout(getDocs(query(collection(db, 'public_items'), orderBy('publishedAt', 'desc')))),
    withTimeout(getDoc(doc(db, 'public_config', 'site')).catch(() => null)),
  ]);

  return {
    items: itemsSnap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        name: String(x.name || ''),
        description: String(x.description || ''),
        category: String(x.category || ''),
        condition: String(x.condition || ''),
        price: Number(x.price || 0),
        status: x.status === 'terjual' ? 'terjual' : x.status === 'tersedia' ? 'tersedia' : '',
        cover: String(x.cover || ''),
        publishedAt: millis(x.publishedAt),
      };
    }),
    config: configSnap && configSnap.exists() ? configSnap.data() : null,
  };
}

export async function fetchPublicPhotos(itemId) {
  const snap = await withTimeout(getDocs(query(
    collection(db, 'public_items', itemId, 'photos'),
    orderBy('order', 'asc'),
  )));
  return snap.docs
    .map((d) => String(d.data().data || ''))
    .filter(Boolean);
}
