const UI = (() => {
  const $ = (sel) => document.querySelector(sel);

  const state = {
    albumId: '',
    tag: '',
    sort: 'desc',
    page: 1,
    editingId: null,
    viewingId: null,
  };

  const placeholder = (name) =>
    `https://placehold.co/400x300?text=${encodeURIComponent(name)}`;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  async function renderAlbumOptions() {
    const albums = await DB.getAlbums();
    const filter = $('#filter-album');
    const formSelect = $('#photo-album');

    const prev = filter.value;
    filter.innerHTML = '<option value="">Все альбомы</option>' + albums.map((a) => 
      `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join('');

    if (prev && albums.some((a) => String(a.id) === prev)) 
      filter.value = prev;

    formSelect.innerHTML = albums.map((a) => 
      `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join('');
  }

  async function renderAlbumList() {
    const list = $('#album-list');
    const albums = await DB.getAlbums();

    if (!albums.length) {
      list.innerHTML = '<li class="muted">Альбомов пока нет.</li>';
      return;
    }

    list.innerHTML = albums.map((a) => 
      `<li class="album-item">
        <span>${escapeHtml(a.name)}</span>
        <span class="actions">
          <button type="button" class="btn btn-sm" data-action="rename" data-id="${a.id}">Переименовать</button>
          <button type="button" class="btn btn-sm btn-danger" data-action="delete" data-id="${a.id}">Удалить</button>
        </span>
      </li>`
      ).join('');
  }

  async function renderGrid() {
    const { items, page, totalPages } = await DB.getPhotos({
      albumId: state.albumId || null,
      tag: state.tag,
      sort: state.sort,
      page: state.page,
    });
    state.page = page;

    const grid = $('#photo-grid');
    grid.innerHTML = items.map((p) => 
      `<li class="photo-card" data-id="${p.id}">
        <button type="button" class="photo-thumb" aria-label="Открыть фото «${escapeHtml(p.caption || p.filename)}»">
          <img src="${placeholder(p.filename)}" alt="${escapeHtml(p.caption || p.filename)}" loading="lazy">
        </button>
        <div class="photo-body">
          <strong>${escapeHtml(p.caption || p.filename)}</strong>
          <p class="muted">${escapeHtml(p.tags || '')}</p>
        </div>
      </li>`
      ).join('');

    $('#empty-state').hidden = items.length > 0;
    $('#page-info').textContent = `Стр. ${page} из ${totalPages}`;
    $('#prev-page').disabled = page <= 1;
    $('#next-page').disabled = page >= totalPages;
  }

  async function openPhotoForm(photo = null) {
    state.editingId = photo?.id ?? null;
    $('#photo-modal-title').textContent = photo ? 'Редактировать фото' : 'Добавить фото';
    $('#photo-id').value = photo?.id ?? '';

    const albums = await DB.getAlbums();
    $('#photo-album').value = photo?.album_id ?? albums[0]?.id ?? '';
    $('#photo-filename').value = photo?.filename ?? '';
    $('#photo-caption').value = photo?.caption ?? '';
    $('#photo-tags').value = photo?.tags ?? '';
    $('#photo-modal').showModal();
  }

  function openViewer(photo, albumName) {
    state.viewingId = photo.id;
    $('#viewer-img').src = placeholder(photo.filename);
    $('#viewer-img').alt = photo.caption || photo.filename;
    $('#viewer-caption').textContent = photo.caption || photo.filename;
    $('#viewer-meta').textContent =
      `Альбом: ${albumName ?? '—'} · Теги: ${photo.tags || '—'} · ` +
      `Добавлено: ${new Date(photo.created_at).toLocaleString('ru-RU')}`;
    $('#viewer-modal').showModal();
  }

  return {
    state,
    renderAlbumOptions,
    renderAlbumList,
    renderGrid,
    openPhotoForm,
    openViewer,
  };
})();