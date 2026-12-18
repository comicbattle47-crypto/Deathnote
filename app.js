// Registrasi Service Worker untuk PWA & PWABuilder
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Elemen Tampilan
const coverView = document.getElementById('cover-view');
const rulesView = document.getElementById('rules-view');
const pagesView = document.getElementById('pages-view');

// Tombol Navigasi
document.querySelector('.leather-texture').addEventListener('click', () => {
  switchView(rulesView);
});

document.getElementById('btn-close-book').addEventListener('click', () => {
  switchView(coverView);
});

document.getElementById('btn-to-pages').addEventListener('click', () => {
  switchView(pagesView);
});

document.getElementById('btn-back-rules').addEventListener('click', () => {
  switchView(rulesView);
});

function switchView(targetView) {
  [coverView, rulesView, pagesView].forEach(v => v.classList.remove('active'));
  targetView.classList.add('active');
}

// Penyimpanan Catatan Death Note
const STORAGE_KEY = 'death_note_entries_v1';
let entries = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const targetNameInput = document.getElementById('target-name');
const deathCauseInput = document.getElementById('death-cause');
const deathDetailsInput = document.getElementById('death-details');
const entriesList = document.getElementById('entries-list');
const pageNumEl = document.getElementById('page-num');

// Tulis Nama Baru
document.getElementById('btn-write-entry').addEventListener('click', () => {
  const name = targetNameInput.value.trim();
  if (!name) {
    targetNameInput.focus();
    return;
  }

  const cause = deathCauseInput.value.trim() || 'Heart Attack (Serangan Jantung)';
  const details = deathDetailsInput.value.trim();

  const newEntry = {
    id: Date.now(),
    name,
    cause,
    details,
    createdAt: Date.now()
  };

  entries.unshift(newEntry);
  saveEntries();

  targetNameInput.value = '';
  deathCauseInput.value = '';
  deathDetailsInput.value = '';
  renderEntries();
});

// Hapus Semua Halaman
document.getElementById('btn-clear-all').addEventListener('click', () => {
  if (entries.length === 0) return;
  if (confirm('Hapus semua catatan nama dari halaman ini?')) {
    entries = [];
    saveEntries();
    renderEntries();
  }
});

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function renderEntries() {
  pageNumEl.textContent = Math.max(1, Math.ceil(entries.length / 5));

  if (entries.length === 0) {
    entriesList.innerHTML = `<p style="color:#6e6759; font-size:0.85rem; text-align:center; margin-top:24px;">Halaman masih kosong. Tulis nama sambil membayangkan wajahnya...</p>`;
    return;
  }

  const now = Date.now();
  entriesList.innerHTML = entries.map(item => {
    const elapsedSec = Math.floor((now - item.createdAt) / 1000);
    const remaining = 40 - elapsedSec;

    let statusHtml = '';
    if (remaining > 0) {
      statusHtml = `<div class="entry-status">⏳ Waktu penyebab kematian: ${remaining} detik tersisa...</div>`;
    } else {
      statusHtml = `<div class="entry-status sealed">✒️ Tinta mengering — Tercatat permanen</div>`;
    }

    return `
      <div class="entry-card">
        <div class="entry-name">${escapeHtml(item.name)}</div>
        <div class="entry-cause">Penyebab: ${escapeHtml(item.cause)}</div>
        ${item.details ? `<div class="entry-details">Detail: ${escapeHtml(item.details)}</div>` : ''}
        ${statusHtml}
      </div>
    `;
  }).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Perbarui hitung mundur 40 detik setiap 1 detik
setInterval(renderEntries, 1000);
renderEntries();
