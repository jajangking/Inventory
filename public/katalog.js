/* Katalog publik — baca Firestore tanpa login. */
import { fetchCatalog, fetchPublicPhotos } from './catalog-data.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const fmtIDR = (n) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(Number(n) || 0);

const CONDITION = {
  baru: 'Baru',
  baik: 'Baik',
  bekas_baik: 'Bekas, baik',
  rusak_ringan: 'Rusak ringan',
  rusak: 'Rusak',
};
const CONDITION_CHIP = {
  baru: 'chip-ok',
  baik: 'chip-primary',
  bekas_baik: 'chip-primary',
  rusak_ringan: 'chip-accent',
  rusak: 'chip-danger',
};

const state = {
  items: [],
  config: null,
  q: '',
  category: '',
  currentId: null,
};

let detailRequest = 0;

function waNumber(raw) {
  let n = String(raw || '').replace(/\D/g, '');
  if (!n) return '';
  if (n.startsWith('0')) n = `62${n.slice(1)}`;
  else if (n.startsWith('8')) n = `62${n}`;
  return n;
}

function applyConfig() {
  const c = state.config || {};
  const seller = String(c.sellerName || '').trim() || 'Katalog';
  document.title = seller === 'Katalog' ? 'Katalog' : `${seller} | Katalog`;
  $('#cat-seller').textContent = seller;
  $('#cat-title').textContent = 'Katalog';
  $('#cat-footer-name').textContent = String(c.area || '').trim()
    ? `${seller} · ${String(c.area).trim()}`
    : seller;

  const intro = String(c.intro || '').trim();
  const introEl = $('#cat-intro');
  introEl.textContent = intro;
  introEl.hidden = !intro;

  const area = String(c.area || '').trim();
  const areaEl = $('#cat-area');
  areaEl.textContent = area;
  areaEl.hidden = !area;

  const wa = waNumber(c.whatsapp);
  const waEl = $('#cat-wa');
  if (wa) {
    waEl.href = `https://wa.me/${wa}?text=${encodeURIComponent('Halo, saya melihat katalog ini.')}`;
    waEl.hidden = false;
  } else {
    waEl.hidden = true;
  }
}

function renderChips() {
  const cats = [...new Set(state.items.map((i) => i.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'id'));
  const all = `<button class="cat-chip${state.category === '' ? ' active' : ''}" type="button" data-cat="" aria-pressed="${state.category === ''}">Semua</button>`;
  $('#cat-chips').innerHTML = all + cats.map((c) => `
    <button class="cat-chip${state.category === c ? ' active' : ''}" type="button" data-cat="${esc(c)}" aria-pressed="${state.category === c}">${esc(c)}</button>`).join('');
  $('#cat-chips').hidden = state.items.length === 0;
}

function filteredItems() {
  const q = state.q.trim().toLowerCase();
  return state.items
    .filter((i) => !state.category || i.category === state.category)
    .filter((i) => !q
      || i.name.toLowerCase().includes(q)
      || i.description.toLowerCase().includes(q)
      || i.category.toLowerCase().includes(q))
    .sort((a, b) => {
      const soldA = a.status === 'terjual' ? 1 : 0;
      const soldB = b.status === 'terjual' ? 1 : 0;
      return soldA - soldB || b.publishedAt - a.publishedAt || a.name.localeCompare(b.name, 'id');
    });
}

const boxIcon = `<span class="cat-photo-empty" aria-hidden="true">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 7l9-4 9 4v10l-9 4-9-4V7z" /><path d="M3 7l9 4 9-4M12 11v10" />
  </svg></span>`;

function cardHtml(it) {
  const sold = it.status === 'terjual';
  const price = it.price > 0 ? fmtIDR(it.price) : 'Tanya harga';
  const cond = CONDITION[it.condition] || it.condition || 'Kondisi belum diisi';
  const cover = it.cover
    ? `<img src="${esc(it.cover)}" alt="" loading="lazy" />`
    : boxIcon;

  return `
    <a class="card item-card cat-card${sold ? ' is-sold' : ''}" href="#/item/${encodeURIComponent(it.id)}" data-id="${esc(it.id)}">
      <div class="item-thumb cat-thumb">
        ${cover}
        ${sold ? '<span class="cat-status sold">Terjual</span>' : ''}
      </div>
      <div class="item-body">
        <h2 class="item-name">${esc(it.name)}</h2>
        <div class="item-meta">
          ${it.category ? `<span class="chip chip-primary">${esc(it.category)}</span>` : ''}
          <span class="chip ${CONDITION_CHIP[it.condition] || ''}">${esc(cond)}</span>
        </div>
        <div class="item-foot">
          <span class="item-value cat-price">${esc(price)}</span>
        </div>
      </div>
    </a>`;
}

function renderGrid() {
  const items = filteredItems();
  const hasFilter = !!state.q.trim() || !!state.category;
  $('#cat-count').textContent = `${items.length} barang${hasFilter ? ` dari ${state.items.length}` : ''}`;

  if (!items.length) {
    $('#cat-grid').innerHTML = '';
    $('#cat-empty').hidden = false;
    $('#cat-reset').hidden = !hasFilter;
    $('#cat-empty-title').textContent = hasFilter ? 'Tidak ada barang yang cocok' : 'Belum ada barang yang tayang';
    $('#cat-empty-text').textContent = hasFilter
      ? 'Ubah kata kunci atau pilih kategori lain.'
      : 'Daftar barang akan muncul di sini setelah penjual menerbitkannya.';
    return;
  }

  $('#cat-empty').hidden = true;
  $('#cat-grid').innerHTML = items.map(cardHtml).join('');
}

async function openDetail(item) {
  if (state.currentId === item.id && $('#cat-modal').firstElementChild) return;
  state.currentId = item.id;
  const req = ++detailRequest;

  const sold = item.status === 'terjual';
  const available = item.status === 'tersedia';
  const statusLabel = sold ? 'Terjual' : available ? 'Tersedia' : 'Status belum diisi';
  const statusClass = sold ? 'chip-danger' : available ? 'chip-ok' : '';
  const price = item.price > 0 ? fmtIDR(item.price) : 'Tanya harga';
  const cond = CONDITION[item.condition] || item.condition || 'Kondisi belum diisi';
  const wa = waNumber(state.config?.whatsapp);
  const waHref = wa
    ? `https://wa.me/${wa}?text=${encodeURIComponent(`Halo, saya melihat "${item.name}" di katalog. Apakah masih tersedia?`)}`
    : '';
  const cover = item.cover
    ? `<img id="cat-photo" src="${esc(item.cover)}" alt="${esc(item.name)}" />`
    : '<span class="cat-photo-empty">Foto belum tersedia</span>';

  $('#cat-modal').innerHTML = `
    <div class="modal-overlay cat-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="cat-detail-title">
      <div class="modal cat-detail">
        <button class="cat-detail-close" type="button" aria-label="Tutup">×</button>
        <div class="cat-detail-gallery">
          <div class="gallery-main cat-gallery-main">${cover}</div>
          <div class="gallery-thumbs" id="cat-thumbs" hidden></div>
        </div>
        <div class="cat-detail-body">
          <div class="item-meta">
            ${item.category ? `<span class="chip chip-primary">${esc(item.category)}</span>` : ''}
            <span class="chip ${CONDITION_CHIP[item.condition] || ''}">${esc(cond)}</span>
            <span class="chip ${statusClass}">${statusLabel}</span>
          </div>
          <h2 id="cat-detail-title" class="cat-detail-name">${esc(item.name)}</h2>
          <div class="cat-detail-price">${esc(price)}</div>
          ${item.description ? `<p class="cat-detail-desc">${esc(item.description)}</p>` : ''}
          ${sold
            ? '<p class="hint">Barang ini sudah terjual.</p>'
            : waHref
              ? `<a class="btn btn-primary btn-lg cat-wa-cta" href="${waHref}" target="_blank" rel="noopener">Tanya lewat WhatsApp</a>`
              : '<p class="hint">Kontak penjual belum diisi.</p>'}
        </div>
      </div>
    </div>`;

  document.body.style.overflow = 'hidden';

  const closeBtn = $('.cat-detail-close');
  closeBtn.addEventListener('click', () => closeDetail());
  $('.cat-detail-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDetail();
  });
  closeBtn.focus();

  try {
    const photos = await fetchPublicPhotos(item.id);
    if (req !== detailRequest || state.currentId !== item.id) return;

    if (photos.length) {
      let main = $('#cat-photo');
      if (!main) {
        $('.cat-gallery-main').innerHTML = `<img id="cat-photo" src="${esc(photos[0])}" alt="${esc(item.name)}" />`;
        main = $('#cat-photo');
      } else {
        main.src = photos[0];
      }

      if (photos.length > 1) {
        const thumbs = $('#cat-thumbs');
        thumbs.hidden = false;
        thumbs.innerHTML = photos.map((p, i) => `
          <button class="g-thumb${i === 0 ? ' selected' : ''}" type="button" data-src="${esc(p)}" aria-label="Foto ${i + 1}">
            <img src="${esc(p)}" alt="" loading="lazy" />
          </button>`).join('');
        thumbs.addEventListener('click', (e) => {
          const b = e.target.closest('[data-src]');
          if (!b) return;
          if (main) main.src = b.dataset.src;
          $$('.g-thumb', thumbs).forEach((x) => x.classList.remove('selected'));
          b.classList.add('selected');
        });
      }
    }
  } catch (err) {
    console.error(err);
  }
}

function closeDetail({ updateHash = true } = {}) {
  detailRequest += 1;
  state.currentId = null;
  $('#cat-modal').innerHTML = '';
  document.body.style.overflow = '';
  if (updateHash && location.hash.startsWith('#/item/')) {
    history.replaceState({}, '', location.pathname + location.search);
  }
}

function syncFromHash() {
  const raw = location.hash || '';
  let id = '';
  try {
    const m = decodeURIComponent(raw).match(/^#\/item\/(.+)$/);
    if (m) id = m[1];
  } catch { /* hash tidak valid */ }

  if (!id) {
    closeDetail({ updateHash: false });
    return;
  }
  const item = state.items.find((x) => x.id === id);
  if (item) openDetail(item);
  else closeDetail({ updateHash: false });
}

async function boot() {
  $('#cat-error').hidden = true;
  $('#cat-content').hidden = true;
  $('#cat-loading').hidden = false;

  try {
    const data = await fetchCatalog();
    state.items = data.items.filter((i) => i.name);
    state.config = data.config;
    applyConfig();
    renderChips();
    renderGrid();
    $('#cat-loading').hidden = true;
    $('#cat-content').hidden = false;
    syncFromHash();
  } catch (err) {
    console.error(err);
    $('#cat-loading').hidden = true;
    $('#cat-error').hidden = false;
  }
}

$('#cat-search').addEventListener('input', (e) => {
  state.q = e.target.value;
  renderGrid();
});

$('#cat-chips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  state.category = b.dataset.cat;
  renderChips();
  renderGrid();
  const active = $(`#cat-chips [data-cat="${CSS.escape(state.category)}"]`);
  active?.focus();
});

$('#cat-reset').addEventListener('click', () => {
  state.q = '';
  state.category = '';
  $('#cat-search').value = '';
  renderChips();
  renderGrid();
  $('#cat-search').focus();
});

$('#cat-retry').addEventListener('click', boot);

window.addEventListener('hashchange', syncFromHash);
window.addEventListener('popstate', syncFromHash);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.currentId) closeDetail();
});

boot();
