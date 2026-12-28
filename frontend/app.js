(() => {
  'use strict';
  const API_BASE_URL = (window.FLIPPLAY_CONFIG?.API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
  const TOKEN_KEY = 'flipplay_access_token';
  const USER_KEY = 'flipplay_user';
  const $ = (selector, root = document) => root.querySelector(selector);
  const state = { token: localStorage.getItem(TOKEN_KEY), user: readUser(), media: [], studioMedia: [], authMode: 'login' };
  let pendingAuthNotice = ''; 

  function readUser() { try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; } }
  function saveSession(token, user) { state.token = token; state.user = user; localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)); updateHeader(); }
  function clearSession() { state.token = null; state.user = null; localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); updateHeader(); }
  function updateHeader() {
    $('#studioNav').classList.toggle('hidden', state.user?.role !== 'creator');
    $('#accountArea').innerHTML = state.user
      ? `<span class="muted" style="font-size:12px;margin-right:5px">Hai, ${escapeHtml(state.user.name || 'Pengguna')}</span><button class="btn btn-ghost btn-small" id="logoutButton">Keluar</button>`
      : '<a class="btn btn-ghost btn-small" href="#login">Masuk</a><a class="btn btn-primary btn-small" href="#register">Daftar</a>';
    $('#logoutButton')?.addEventListener('click', logout);
  }
  function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); }
  function toast(message, type = 'success') { const node = document.createElement('div'); node.className = `toast ${type}`; node.textContent = message; $('#toastRegion').append(node); setTimeout(() => node.remove(), 3800); }
  function showNotice(selector, message, type = 'error') { const el = $(selector); el.textContent = message; el.classList.remove('hidden', 'success'); if (type === 'success') el.classList.add('success'); }
  function clearNotice(selector) { const el = $(selector); el.textContent = ''; el.classList.add('hidden'); el.classList.remove('success'); }
  function clearFieldErrors(form) { form.querySelectorAll('.field-error').forEach(el => el.textContent = ''); }
  function showFieldErrors(form, errors = {}) { Object.entries(errors).forEach(([field, messages]) => { const target = form.querySelector(`[data-error="${CSS.escape(field)}"]`); if (target) target.textContent = Array.isArray(messages) ? messages[0] : String(messages); }); }
  function responseMessage(data, fallback) { return data?.message || fallback; }

  // Semua request API melewati satu fungsi ini: base URL, token, header, dan response.ok terpusat.
  async function apiFetch(path, options = {}) {
    // Sinkronkan dengan Local Storage agar penghapusan token lewat DevTools langsung terdeteksi.
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (storedToken !== state.token) {
      state.token = storedToken;
      if (!storedToken) { state.user = null; localStorage.removeItem(USER_KEY); updateHeader(); }
    }
    const headers = new Headers(options.headers || {});
    if (state.token) headers.set('Authorization', `Bearer ${state.token}`);
    const isFormData = options.body instanceof FormData;
    if (!isFormData && options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    headers.set('Accept', 'application/json');
    let response;
    try {
      response = await fetch(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`, { ...options, headers });
    } catch (error) {
      throw new Error('Tidak dapat terhubung ke server. Pastikan Laravel berjalan dan CORS sudah mengizinkan alamat frontend.');
    }
    const raw = await response.text();
    let data = {}; try { data = raw ? JSON.parse(raw) : {}; } catch { data = { message: raw || 'Respons server tidak dapat dibaca.' }; }
    if (!response.ok) {
      const error = new Error(responseMessage(data, `Request gagal (${response.status}).`));
      error.status = response.status; error.errors = data.errors || {}; error.data = data;
      const protectedRequest = path.includes('/creator/studio/') || path.includes('/my/collection') || path.includes('/auth/me') || path.includes('/auth/logout') || path.includes('/auth/refresh');
      if (response.status === 401 && protectedRequest) {
        clearSession(); pendingAuthNotice = 'Sesi berakhir atau token tidak valid. Silakan login kembali.'; location.hash = '#login';
      }
      if (response.status === 403) error.message = responseMessage(data, 'Akses ditolak. Akun kamu tidak memiliki izin.');
      throw error;
    }
    return data;
  }
  function unwrapList(payload) { if (Array.isArray(payload)) return payload; if (Array.isArray(payload?.data)) return payload.data; return []; }
  function mediaCard(item) {
    const isImage = item.file_url && /\.(jpg|jpeg|png|webp)(\?|$)/i.test(item.file_url);
    const cover = isImage
      ? `<img src="${escapeHtml(item.file_url)}" alt="Cover ${escapeHtml(item.title)}" loading="lazy">`
      : `<span class="cover-placeholder">${escapeHtml((item.title || 'F').slice(0,1).toUpperCase())}</span>`;
    const fileLink = item.file_url ? `<a class="file-link" href="${escapeHtml(item.file_url)}" target="_blank" rel="noopener noreferrer">${isImage ? 'Lihat cover ↗' : 'Buka file ↗'}</a>` : '';
    return `<article class="media-card"><div class="media-cover">${cover}</div><div class="media-info"><span class="media-type">${escapeHtml((item.type || 'media').replace('_',' '))}</span><h3 title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description || item.genre || 'Konten pilihan dari FlipPlay.')}</p><div class="media-meta"><span>${escapeHtml(item.genre || 'Tanpa genre')}</span><span>${escapeHtml(item.release_year || '')}</span></div>${fileLink}</div></article>`;
  }
  async function loadCatalog() {
    $('#catalogStatus').textContent = 'Memuat katalog...'; $('#mediaGrid').innerHTML = ''; $('#catalogEmpty').classList.add('hidden');
    try { const payload = await apiFetch('/media'); state.media = unwrapList(payload); $('#mediaGrid').innerHTML = state.media.map(mediaCard).join(''); $('#catalogStatus').textContent = `${state.media.length} konten ditampilkan`; $('#catalogEmpty').classList.toggle('hidden', state.media.length > 0); }
    catch (error) { $('#catalogStatus').textContent = error.message; }
  }
  function studioCard(item) {
    const isImage = item.file_url && /\.(jpg|jpeg|png|webp)(\?|$)/i.test(item.file_url);
    return `<article class="studio-item"><div class="studio-thumb">${isImage ? `<img src="${escapeHtml(item.file_url)}" alt="Cover" loading="lazy">` : escapeHtml((item.title || 'F').slice(0,1).toUpperCase())}</div><div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml((item.type || '').replace('_',' '))}${item.release_year ? ` · ${escapeHtml(item.release_year)}` : ''}</p></div><button class="delete-btn" data-delete-id="${Number(item.id)}">Hapus</button></article>`;
  }
  async function loadStudio() {
    $('#studioStatus').textContent = 'Memuat konten...'; $('#studioGrid').innerHTML = ''; $('#studioEmpty').classList.add('hidden');
    try { const payload = await apiFetch('/creator/studio/media'); state.studioMedia = unwrapList(payload); $('#studioGrid').innerHTML = state.studioMedia.map(studioCard).join(''); $('#studioStatus').textContent = `${state.studioMedia.length} konten milikmu`; $('#studioEmpty').classList.toggle('hidden', state.studioMedia.length > 0); }
    catch (error) { $('#studioStatus').textContent = error.message; showNotice('#studioNotice', error.message); }
  }
  function showPage(name) {
    ['homePage','authPage','studioPage'].forEach(id => $(`#${id}`).classList.add('hidden'));
    const target = name === 'login' || name === 'register' ? 'authPage' : name === 'studio' ? 'studioPage' : 'homePage';
    $(`#${target}`).classList.remove('hidden');
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === name));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function route() {
    const routeName = (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0];
    if (routeName === 'studio') {
      if (!state.token || !state.user) { pendingAuthNotice = 'Silakan login menggunakan akun creator untuk membuka Creator Studio.'; location.hash = '#login'; return; }
      if (state.user.role !== 'creator') { location.hash = '#home'; toast('Akses Creator Studio hanya tersedia untuk role creator.', 'error'); return; }
      showPage('studio'); $('#creatorName').textContent = state.user.name || 'Creator'; clearNotice('#studioNotice'); loadStudio(); return;
    }
    if (routeName === 'login' || routeName === 'register') { state.authMode = routeName; configureAuth(); showPage(routeName); if (pendingAuthNotice) { showNotice('#authNotice', pendingAuthNotice); pendingAuthNotice = ''; } return; }
    showPage('home'); loadCatalog();
  }
  function configureAuth() {
    const register = state.authMode === 'register';
    $('#authTitle').textContent = register ? 'Buat akun baru' : 'Masuk ke akunmu';
    $('#authSubtitle').textContent = register ? 'Daftar sebagai pengguna dan mulai menjelajah.' : 'Lanjutkan perjalanan ceritamu.';
    $('#registerNameGroup').classList.toggle('hidden', !register); $('#confirmPasswordGroup').classList.toggle('hidden', !register);
    $('#authPassword').autocomplete = register ? 'new-password' : 'current-password';
    $('#authSubmit').textContent = register ? 'Buat akun' : 'Masuk';
    $('#authSwitch').innerHTML = register ? 'Sudah punya akun? <a href="#login">Masuk</a>' : 'Belum punya akun? <a href="#register">Daftar sekarang</a>';
    $('#authForm').reset(); clearFieldErrors($('#authForm')); clearNotice('#authNotice');
  }
  async function submitAuth(event) {
    event.preventDefault(); const form = event.currentTarget; clearFieldErrors(form); clearNotice('#authNotice');
    const register = state.authMode === 'register'; const button = $('#authSubmit'); button.disabled = true; button.textContent = 'Memproses...';
    const payload = { email: $('#authEmail').value.trim(), password: $('#authPassword').value };
    if (register) { payload.name = $('#authName').value.trim(); payload.password_confirmation = $('#authPasswordConfirmation').value; }
    try {
      const data = await apiFetch(register ? '/auth/register' : '/auth/login', { method: 'POST', body: JSON.stringify(payload) });
      if (!data.access_token || !data.user) throw new Error('Respons autentikasi tidak lengkap. Periksa respons API Laravel.');
      saveSession(data.access_token, data.user); toast(register ? 'Registrasi berhasil. Kamu masuk sebagai user.' : 'Login berhasil. Selamat datang!'); location.hash = '#home';
    } catch (error) { if (error.status === 422) showFieldErrors(form, error.errors); showNotice('#authNotice', error.message); }
    finally { button.disabled = false; button.textContent = register ? 'Buat akun' : 'Masuk'; }
  }
  async function logout() {
    const oldToken = state.token;
    try { if (oldToken) await apiFetch('/auth/logout', { method: 'POST' }); }
    catch (error) { if (error.status !== 401) toast(`Logout lokal dilakukan. ${error.message}`, 'error'); }
    finally { clearSession(); location.hash = '#home'; toast('Kamu sudah logout.'); }
  }
  async function createMedia(event) {
    event.preventDefault(); const form = event.currentTarget; clearFieldErrors(form); clearNotice('#studioNotice');
    const button = $('#mediaSubmit'); button.disabled = true; button.textContent = 'Mengunggah...';
    const body = new FormData(); body.append('title', $('#mediaTitle').value.trim()); body.append('type', $('#mediaType').value);
    if ($('#mediaGenre').value.trim()) body.append('genre', $('#mediaGenre').value.trim());
    if ($('#mediaDescription').value.trim()) body.append('description', $('#mediaDescription').value.trim());
    if ($('#mediaYear').value) body.append('release_year', $('#mediaYear').value);
    if ($('#mediaFile').files[0]) body.append('file', $('#mediaFile').files[0]);
    try { await apiFetch('/creator/studio/media', { method: 'POST', body }); form.reset(); toast('Konten berhasil dipublikasikan.'); await Promise.all([loadStudio(), loadCatalog()]); }
    catch (error) { if (error.status === 422) showFieldErrors(form, error.errors); showNotice('#studioNotice', error.message); }
    finally { button.disabled = false; button.innerHTML = 'Publikasikan konten <span>↗</span>'; }
  }
  async function deleteMedia(id) {
    const item = state.studioMedia.find(media => Number(media.id) === Number(id));
    if (!item || !confirm(`Hapus konten "${item.title}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    try { await apiFetch(`/creator/studio/media/${id}`, { method: 'DELETE' }); toast('Konten berhasil dihapus.'); await Promise.all([loadStudio(), loadCatalog()]); }
    catch (error) { showNotice('#studioNotice', error.message); toast(error.message, 'error'); }
  }
  $('#authForm').addEventListener('submit', submitAuth); $('#mediaForm').addEventListener('submit', createMedia);
  $('#refreshCatalog').addEventListener('click', loadCatalog); $('#refreshStudio').addEventListener('click', loadStudio);
  $('#studioGrid').addEventListener('click', event => { const button = event.target.closest('[data-delete-id]'); if (button) deleteMedia(button.dataset.deleteId); });
  window.addEventListener('hashchange', route); updateHeader(); route();
})();
