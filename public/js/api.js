const DB = (() => {
  const request = async (url, options = {}) => {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' }, ...options,
    });
    
    if (!res.ok) {
      let msg = `${res.status} ${res.statusText}`;

      try {
        const err = await res.json();
        if (err.error) 
          msg = err.error;
      } 
      catch {}

      throw new Error(msg);
    }

    return res.status === 204 ? null : res.json();
  };

  return {
    getAlbums: () => 
      request('/api/albums'),

    addAlbum: (name) =>
      request('/api/albums', { method: 'POST', body: JSON.stringify({ name }) }),

    updateAlbum: (id, name) =>
      request(`/api/albums/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),

    deleteAlbum: (id) => 
      request(`/api/albums/${id}`, { method: 'DELETE' }),

    getPhotos: (params = {}) => {
      const q = new URLSearchParams();
      if (params.albumId) 
        q.set('album', params.albumId);

      if (params.tag) 
        q.set('tag', params.tag);

      if (params.sort) 
        q.set('sort', params.sort);

      if (params.page) 
        q.set('page', params.page);

      if (params.perPage) 
        q.set('perPage', params.perPage);

      const qs = q.toString();
      return request('/api/photos' + (qs ? '?' + qs : ''));
    },

    getPhoto: (id) => 
      request(`/api/photos/${id}`),

    addPhoto: (p) =>
      request('/api/photos', { method: 'POST', body: JSON.stringify(p) }),

    updatePhoto: (id, p) =>
      request(`/api/photos/${id}`, { method: 'PUT', body: JSON.stringify(p) }),

    deletePhoto: (id) => 
      request(`/api/photos/${id}`, { method: 'DELETE' }),
  };
})();