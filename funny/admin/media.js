import { checkAuthAndInjectLayout } from './layout.js';
import { fetchSection, deleteRecord, uploadMedia } from '../js/supabase.js';

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Inject layout frame
  const auth = await checkAuthAndInjectLayout('Media Library');
  if (!auth) return;

  const grid = document.getElementById('media-library-grid');
  const uploadZone = document.getElementById('media-upload-zone');
  const fileInput = document.getElementById('media-file-input');
  const searchInput = document.getElementById('search-media');

  let currentMedia = [];

  function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  const renderGrid = (items) => {
    grid.innerHTML = items.map(item => `
      <div class="media-card" data-filename="${item.filename.toLowerCase()}">
        <span class="copy-toast">URL Copied!</span>
        ${item.file_type === 'video' 
          ? `<video src="${item.file_url}" class="media-preview" muted></video>`
          : `<img src="${item.file_url}" class="media-preview" alt="${item.filename}">`
        }
        <div class="media-info">
          <div class="media-name" title="${item.filename}">${item.filename}</div>
          <div class="media-meta">
            <span class="chip">${item.file_type || 'image'}</span>
            <span>${formatBytes(item.file_size)}</span>
          </div>
        </div>
        <div class="media-actions">
          <button class="btn btn-secondary btn-sm btn-copy-url" data-url="${item.file_url}" style="flex:1;">Copy URL</button>
          <button class="btn btn-ghost btn-sm btn-del-media" data-id="${item.id}" style="color:var(--cms-danger);">Del</button>
        </div>
      </div>
    `).join('');

    // Bind delete
    grid.querySelectorAll('.btn-del-media').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (confirm('Delete media file permanently? This cannot be undone.')) {
          await deleteRecord('media_library', btn.getAttribute('data-id'));
          window.showToast('File deleted', 'success');
          loadMedia();
        }
      });
    });

    // Bind copy URL
    grid.querySelectorAll('.btn-copy-url').forEach(btn => {
      btn.addEventListener('click', async () => {
        const url = btn.getAttribute('data-url');
        try {
          await navigator.clipboard.writeText(url);
          const card = btn.closest('.media-card');
          card.classList.add('copied');
          setTimeout(() => card.classList.remove('copied'), 2000);
        } catch(e) {
          window.showToast('Failed to copy URL', 'error');
        }
      });
    });
  };

  const loadMedia = async () => {
    const media = await fetchSection('media_library');
    // sort newest first
    currentMedia = media.sort((a,b) => new Date(b.uploaded_at || 0) - new Date(a.uploaded_at || 0));
    renderGrid(currentMedia);
  };

  // Search functionality
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      const filtered = currentMedia.filter(item => item.filename.toLowerCase().includes(term));
      renderGrid(filtered);
    });
  }

  // Drag and drop events
  if (uploadZone && fileInput) {
    uploadZone.addEventListener('click', () => fileInput.click());

    uploadZone.addEventListener('dragenter', (e) => {
      e.preventDefault();
      uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragleave', () => {
      uploadZone.classList.remove('dragover');
    });

    uploadZone.addEventListener('drop', async (e) => {
      e.preventDefault();
      uploadZone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        await uploadFiles(e.dataTransfer.files);
      }
    });

    fileInput.addEventListener('change', async () => {
      if (fileInput.files.length > 0) {
        await uploadFiles(fileInput.files);
      }
    });
  }

  const uploadFiles = async (files) => {
    const h4 = uploadZone.querySelector('h4');
    const origText = h4.innerText;
    h4.innerText = `Uploading ${files.length} file(s)...`;
    
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < files.length; i++) {
      try {
        // supabase.js uploadMedia handles the storage upload AND the db insert
        await uploadMedia(files[i], 'general');
        successCount++;
      } catch (err) {
        console.error('Failed to upload media:', err);
        failCount++;
      }
    }

    h4.innerText = origText;
    if (successCount > 0) window.showToast(`Successfully uploaded ${successCount} file(s)`, 'success');
    if (failCount > 0) window.showToast(`Failed to upload ${failCount} file(s)`, 'error');
    
    // Clear input to allow uploading the same file again
    fileInput.value = '';
    loadMedia();
  };

  // Initial load
  loadMedia();
});
