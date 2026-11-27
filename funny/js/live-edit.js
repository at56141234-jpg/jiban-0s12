import { mockAuth, fetchSection, updateRecord, insertRecord } from './supabase.js';

// Apply saved live edits (runs for ALL visitors, not just admin)
async function applyLiveEdits() {
  try {
    const settings = await fetchSection('site_settings');
    const storedEdits = {};
    
    // Extract live edits from the site_settings database
    settings.forEach(s => {
      if (s.type === 'live_edit') {
        try {
          storedEdits[s.key] = JSON.parse(s.value);
        } catch(e) {}
      }
    });

    Object.keys(storedEdits).forEach(pathKey => {
      const parts = pathKey.split('|');
      if (parts.length < 2) return;
      const page = parts[0];
      const selector = parts[1];
      
      // Only apply to current page
      if (window.location.pathname.replace(/\//g, '_') === page || window.location.pathname === '/' && page === '_index.html') {
        try {
          const el = selector.startsWith('#') ? document.getElementById(selector.substring(1)) : document.querySelector(selector);
          if (el) {
            const edit = storedEdits[pathKey];
            if (edit.type === 'image') {
              el.src = edit.value;
            } else {
              el.innerHTML = edit.value;
            }
          }
        } catch(e) {}
      }
    });
  } catch(e) {
    console.warn('Could not apply live edits:', e);
  }
}

function showToast(msg) {
  const toast = document.createElement('div');
  toast.innerText = msg;
  Object.assign(toast.style, {
    position: 'fixed', bottom: '80px', left: '50%', transform: 'translateX(-50%)',
    background: '#6b3fa0', color: 'white', padding: '10px 20px', borderRadius: '20px',
    zIndex: '9999999', fontFamily: 'monospace', fontSize: '12px',
    boxShadow: '0 5px 15px rgba(0,0,0,0.3)', transition: 'opacity 0.3s ease'
  });
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 2000);
}

export async function initLiveEditor() {
  // 1. Apply saved live edits immediately (visible to all visitors)
  await applyLiveEdits();

  // 2. Inject a tiny Admin Lock Icon (bottom-right corner)
  const lockTrigger = document.createElement('div');
  lockTrigger.innerHTML = '⚿';
  Object.assign(lockTrigger.style, {
    position: 'fixed', bottom: '15px', right: '15px', fontSize: '12px',
    color: '#999', cursor: 'pointer', zIndex: '9999998', opacity: '0.3'
  });
  lockTrigger.title = 'Admin Access';
  document.body.appendChild(lockTrigger);

  // 3. Inject floating toolbar (Hidden by default)
  const toolbar = document.createElement('div');
  toolbar.id = 'live-edit-toolbar';
  toolbar.style.display = 'none';
  toolbar.innerHTML = `
    <div style="position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: #1a1a1a; padding: 12px 24px; border-radius: 30px; display: flex; gap: 20px; align-items: center; z-index: 9999999; box-shadow: 0 10px 40px rgba(0,0,0,0.6); border: 1px solid rgba(244, 172, 183, 0.2); backdrop-filter: blur(10px);">
      <span style="color: #e8b4c8; font-weight: 600; font-size: 16px;">Live Editor</span>
      <button id="live-edit-toggle" style="background: #c9a8e0; color: #1a1a1a; border: none; border-radius: 20px; padding: 6px 18px; cursor: pointer; font-size: 13px; font-weight: bold;">Enable Editing</button>
      <button id="live-edit-add-img" style="background: rgba(255,255,255,0.1); color: #faf9f6; border: 1px solid rgba(255,255,255,0.15); border-radius: 20px; padding: 6px 14px; cursor: pointer; font-size: 12px;">+ Add Image</button>
      <a href="./admin/index.html" style="color: #faf9f6; font-size: 13px; text-decoration: none; opacity: 0.8;">Dashboard</a>
    </div>
  `;
  document.body.appendChild(toolbar);

  // Hidden file input for image drag-and-drop
  const hiddenImgInput = document.createElement('input');
  hiddenImgInput.type = 'file';
  hiddenImgInput.accept = 'image/*';
  hiddenImgInput.style.display = 'none';
  document.body.appendChild(hiddenImgInput);

  let isUnlocked = false;
  let isEditing = false;

  // 4. Lock trigger — requires password every time
  lockTrigger.addEventListener('click', () => {
    if (isUnlocked) return;
    const id = prompt('Enter Admin ID:');
    if (!id) return;
    const pass = prompt('Enter Password:');
    
    if (id === 'Anish@Thapa' && pass === '20661116') {
      isUnlocked = true;
      lockTrigger.style.display = 'none';
      toolbar.style.display = 'block';
      showToast('Admin Access Granted. Editor Unlocked.');
    } else {
      alert('Access Denied. Invalid credentials.');
    }
  });

  const toggleBtn = document.getElementById('live-edit-toggle');
  const addImgBtn = document.getElementById('live-edit-add-img');

  toggleBtn.addEventListener('click', () => {
    isEditing = !isEditing;
    toggleBtn.innerText = isEditing ? 'Disable Editing' : 'Enable Editing';
    toggleBtn.style.background = isEditing ? '#6b3fa0' : '#c9a8e0';
    toggleBtn.style.color = isEditing ? '#fff' : '#1a1a1a';
    
    if (isEditing) {
      enableEditing();
      showToast('Click any text or image to change it.');
    } else {
      disableEditing();
    }
  });

  // Add Image button — click to pick, then append to page
  addImgBtn.addEventListener('click', () => hiddenImgInput.click());
  hiddenImgInput.addEventListener('change', () => {
    if (hiddenImgInput.files.length > 0) {
      const file = hiddenImgInput.files[0];
      const url = URL.createObjectURL(file);
      const container = document.querySelector('main') || document.querySelector('.page-content') || document.body;
      const wrapper = document.createElement('div');
      wrapper.style.cssText = 'text-align:center; padding: 2rem 0;';
      wrapper.innerHTML = `<img src="${url}" style="max-width:600px; width:100%; border-radius:16px; box-shadow: 0 10px 30px rgba(0,0,0,0.12);" alt="Added via Live Editor">`;
      container.appendChild(wrapper);
      showToast('Image added to page!');
      hiddenImgInput.value = '';
    }
  });

  function getElementPath(el) {
    if (el.id) return '#' + el.id;
    let path = [];
    while (el && el.nodeType === Node.ELEMENT_NODE && el.tagName !== 'BODY') {
      let index = 0;
      let sibling = el.previousSibling;
      while (sibling) {
        if (sibling.nodeType === Node.ELEMENT_NODE && sibling.tagName === el.tagName) {
          index++;
        }
        sibling = sibling.previousSibling;
      }
      path.unshift(el.tagName.toLowerCase() + ':nth-of-type(' + (index + 1) + ')');
      el = el.parentNode;
    }
    return window.location.pathname.replace(/\//g, '_') + '|' + path.join('>');
  }

  function enableEditing() {
    // Make text elements editable
    const textTags = 'h1, h2, h3, h4, h5, p, span:not(.btn-arrow):not(.highlight), li';
    const textEls = document.querySelectorAll(textTags);
    
    textEls.forEach(el => {
      if (el.closest('#live-edit-toolbar') || el.closest('.admin-sidebar') || el.closest('.nav')) return;
      if (el.children.length > 1) return;
      
      el.setAttribute('contenteditable', 'true');
      el.style.outline = '2px dashed rgba(201,168,224,0.6)';
      el.style.outlineOffset = '2px';
      el.style.cursor = 'text';
      
      el.addEventListener('blur', async function handleBlur() {
        if (!isEditing) return;
        const pathKey = getElementPath(el);
        const val = el.innerHTML;
        await saveEdit(pathKey, val, 'text');
      });
    });

    // Make images clickable to change
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      if (img.closest('.admin-sidebar') || img.closest('#live-edit-toolbar') || img.closest('.nav')) return;
      img.style.outline = '3px solid #e8b4c8';
      img.style.outlineOffset = '2px';
      img.style.cursor = 'pointer';
      img.title = 'Click to change this image';
      
      img.addEventListener('click', async function handleClick(e) {
        if (!isEditing) return;
        e.preventDefault();
        e.stopPropagation();
        
        // Offer choice: URL or file upload
        const choice = prompt('Enter new image URL, or type "upload" to browse files:', img.src);
        if (!choice) return;
        
        if (choice.toLowerCase() === 'upload') {
          const tempInput = document.createElement('input');
          tempInput.type = 'file';
          tempInput.accept = 'image/*';
          tempInput.addEventListener('change', async () => {
            if (tempInput.files.length > 0) {
              const newUrl = URL.createObjectURL(tempInput.files[0]);
              img.src = newUrl;
              const pathKey = getElementPath(img);
              await saveEdit(pathKey, newUrl, 'image');
            }
          });
          tempInput.click();
        } else if (choice !== img.src) {
          img.src = choice;
          const pathKey = getElementPath(img);
          await saveEdit(pathKey, choice, 'image');
        }
      });
    });
  }

  function disableEditing() {
    document.querySelectorAll('[contenteditable="true"]').forEach(el => {
      el.removeAttribute('contenteditable');
      el.style.outline = '';
      el.style.outlineOffset = '';
      el.style.cursor = '';
    });
    document.querySelectorAll('img').forEach(img => {
      img.style.outline = '';
      img.style.outlineOffset = '';
      img.style.cursor = '';
      img.title = '';
    });
  }

  async function saveEdit(key, value, type) {
    try {
      const payload = JSON.stringify({ value, type });
      const settings = await fetchSection('site_settings');
      const existing = settings.find(s => s.key === key && s.type === 'live_edit');

      if (existing) {
        await updateRecord('site_settings', key, { value: payload });
      } else {
        await insertRecord('site_settings', { 
          key, 
          value: payload, 
          type: 'live_edit', 
          label: 'Live Edit: ' + key 
        });
      }
      showToast('✓ Change saved live!');
    } catch (err) {
      console.error('Failed to save edit', err);
      showToast('Error saving: ' + err.message);
    }
  }
}
