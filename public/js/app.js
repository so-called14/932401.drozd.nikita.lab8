(() => {
  const $ = (s) => document.querySelector(s);

  async function refreshAll() {
    try {
      await UI.renderAlbumOptions();
      await UI.renderAlbumList();
      await UI.renderGrid();
    } 
    catch (e) {
      console.error('Ошибка загрузки:', e);
      alert('Не удалось загрузить данные: ' + e.message);
    }
  }


  document.querySelectorAll('[role="tab"]').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[role="tab"]').forEach((t) => {
        t.setAttribute('aria-selected', 'false');
        t.classList.remove('active');
      });
      tab.setAttribute('aria-selected', 'true');
      tab.classList.add('active');

      const target = tab.getAttribute('aria-controls');
      ['panel-gallery', 'panel-albums'].forEach((id) => {
        $('#' + id).hidden = id !== target;
      });
    });
  });


  $('#filter-album').addEventListener('change', (e) => {
    UI.state.albumId = e.target.value;
    UI.state.page = 1;
    UI.renderGrid();
  });
  $('#filter-tag').addEventListener('input', (e) => {
    UI.state.tag = e.target.value;
    UI.state.page = 1;
    UI.renderGrid();
  });
  $('#sort-order').addEventListener('change', (e) => {
    UI.state.sort = e.target.value;
    UI.state.page = 1;
    UI.renderGrid();
  });


  $('#prev-page').addEventListener('click', () => {
    UI.state.page = Math.max(1, UI.state.page - 1);
    UI.renderGrid();
  });
  $('#next-page').addEventListener('click', () => {
    UI.state.page += 1;
    UI.renderGrid();
  });


  $('#album-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#album-name');
    if (!input.value.trim()) 
      return;

    try {
      await DB.addAlbum(input.value);
      input.value = '';
      await refreshAll();
    } 
    catch (err) {
      alert('Ошибка: ' + err.message);
    }
  });


  $('#album-list').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) 
      return;

    const id = Number(btn.dataset.id);
    try {
      if (btn.dataset.action === 'delete') {
        if (confirm('Удалить альбом и все его фото?')) {
          await DB.deleteAlbum(id);
          await refreshAll();
        }
      } 
      else if (btn.dataset.action === 'rename') {
        const albums = await DB.getAlbums();
        const album = albums.find((a) => a.id === id);
        const name = prompt('Новое название альбома:', album.name);

        if (name && name.trim()) {
          await DB.updateAlbum(id, name);
          await refreshAll();
        }
      }
    } 
    catch (err) {
      alert('Ошибка: ' + err.message);
    }
  });


  $('#open-add-photo').addEventListener('click', async () => {
    const albums = await DB.getAlbums();
    if (!albums.length) {
      alert('Сначала создайте хотя бы один альбом.');
      return;
    }
    await UI.openPhotoForm();
  });


  $('#photo-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      album_id: $('#photo-album').value,
      filename: $('#photo-filename').value,
      caption: $('#photo-caption').value,
      tags: $('#photo-tags').value,
    };

    try {
      if (UI.state.editingId) {
        await DB.updatePhoto(UI.state.editingId, payload);
      } 
      else {
        await DB.addPhoto(payload);
      }

      $('#photo-modal').close();
      await refreshAll();
    } 
    catch (err) {
      alert('Ошибка: ' + err.message);
    }
  });
  $('#photo-cancel').addEventListener('click', () => $('#photo-modal').close());


  $('#photo-grid').addEventListener('click', async (e) => {
    const card = e.target.closest('.photo-card');
    if (!card) 
      return;

    try {
      const photo = await DB.getPhoto(Number(card.dataset.id));
      const albums = await DB.getAlbums();
      const albumName = albums.find((a) => a.id === photo.album_id)?.name;
      UI.openViewer(photo, albumName);
    } 
    catch (err) {
      alert('Ошибка: ' + err.message);
    }
  });


  $('#viewer-close').addEventListener('click', () => $('#viewer-modal').close());


  $('#viewer-edit').addEventListener('click', async () => {
    try {
      const photo = await DB.getPhoto(UI.state.viewingId);
      $('#viewer-modal').close();
      await UI.openPhotoForm(photo);
    } 
    catch (err) {
      alert('Ошибка: ' + err.message);
    }
  });


  $('#viewer-delete').addEventListener('click', async () => {
    if (!confirm('Удалить это фото?')) 
      return;

    try {
      await DB.deletePhoto(UI.state.viewingId);
      $('#viewer-modal').close();
      await refreshAll();
    } 
    catch (err) {
      alert('Ошибка: ' + err.message);
    }
  });

  refreshAll();
})();