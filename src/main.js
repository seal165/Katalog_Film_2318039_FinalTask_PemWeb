import './style.css';
import { getPopular, searchMovies, getDetail, img } from './api.js';

const app = document.getElementById('app');
const input = document.getElementById('search');
const state = { q: '', page: 1, total: 1, items: [] };

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const year = (d) => (d ? d.slice(0, 4) : '-');
const showLoading = () => (app.innerHTML = '<p class="note">Memuat...</p>');
const showError = (e) =>
  (app.innerHTML = `<p class="note error">${esc(e.message)} Periksa koneksi lalu muat ulang halaman.</p>`);

/* ---------- Daftar & pencarian ---------- */
async function loadList(reset = false) {
  if (reset) { state.page = 1; state.items = []; showLoading(); }
  try {
    const data = state.q ? await searchMovies(state.q, state.page) : await getPopular(state.page);
    state.items.push(...data.results.filter((m) => m.poster_path));
    state.total = data.total_pages;
    renderList();
  } catch (e) { showError(e); }
}

function renderList() {
  const title = state.q ? `Hasil pencarian "${esc(state.q)}"` : 'Sedang ramai ditonton';
  if (!state.items.length) {
    app.innerHTML = `<h1>${title}</h1><p class="note">Tidak ada film yang cocok. Coba kata kunci lain.</p>`;
    return;
  }
  const cards = state.items.map((m) => `
    <a class="card" href="#/movie/${m.id}">
      <img src="${img(m.poster_path)}" alt="Poster ${esc(m.title)}" loading="lazy" />
      <span class="rate">${m.vote_average.toFixed(1)}</span>
      <h2>${esc(m.title)}</h2>
      <p>${year(m.release_date)}</p>
    </a>`).join('');
  const more = state.page < state.total ? '<button id="more">Muat lebih banyak</button>' : '';
  app.innerHTML = `<h1>${title}</h1><div class="grid">${cards}</div><div class="center">${more}</div>`;
  document.getElementById('more')?.addEventListener('click', () => { state.page++; loadList(); });
}

/* ---------- Detail ---------- */
async function renderDetail(id) {
  showLoading();
  try {
    const m = await getDetail(id);
    const trailer = m.videos.results.find((v) => v.site === 'YouTube' && v.type === 'Trailer');
    const cast = m.credits.cast.slice(0, 8).map((c) => esc(c.name)).join(', ');
    const dir = m.credits.crew.find((c) => c.job === 'Director');
    const genres = m.genres.map((g) => `<span class="tag">${esc(g.name)}</span>`).join('');
    app.innerHTML = `
      <a class="back" href="#/">Kembali ke daftar</a>
      <section class="detail">
        <img src="${img(m.poster_path, 'w500')}" alt="Poster ${esc(m.title)}" />
        <div>
          <h1>${esc(m.title)}</h1>
          <p class="meta">${year(m.release_date)} &middot; ${m.runtime || '-'} menit &middot; Rating ${m.vote_average.toFixed(1)}</p>
          <div class="tags">${genres}</div>
          ${m.tagline ? `<p class="tagline">${esc(m.tagline)}</p>` : ''}
          <p>${esc(m.overview) || 'Sinopsis belum tersedia.'}</p>
          <dl>
            <dt>Sutradara</dt><dd>${esc(dir?.name || '-')}</dd>
            <dt>Pemeran</dt><dd>${cast || '-'}</dd>
          </dl>
          ${trailer ? `<a class="btn" href="https://www.youtube.com/watch?v=${trailer.key}" target="_blank" rel="noopener">Tonton trailer</a>` : ''}
        </div>
      </section>`;
    window.scrollTo(0, 0);
  } catch (e) { showError(e); }
}

/* ---------- Router & event ---------- */
function route() {
  const m = location.hash.match(/^#\/movie\/(\d+)/);
  if (m) renderDetail(m[1]);
  else if (state.items.length) renderList();
  else loadList(true);
}
window.addEventListener('hashchange', route);

let timer;
input.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    state.q = input.value.trim();
    state.items = [];
    if (location.hash && location.hash !== '#/') location.hash = '#/';
    else loadList(true);
  }, 400);
});

route();