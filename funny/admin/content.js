// content.js
import { checkAuthAndInjectLayout } from './layout.js';
import { fetchSection, insertRecord, updateRecord, deleteRecord, uploadMedia } from '../js/supabase.js';

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Inject layout frame
  const auth = await checkAuthAndInjectLayout('CMS Management');
  if (!auth) return;

  // 2. Keyboard shortcut for saving (Ctrl+S)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      const activePanelId = document.querySelector('.cms-panel.active').id;
      const saveBtnId = 'btn-save-' + activePanelId.replace('panel-', '');
      const saveBtn = document.getElementById(saveBtnId);
      if (saveBtn) saveBtn.click();
    }
  });

  // 3. Tab switching logic
  const nav = document.getElementById('cms-tabs-nav');
  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('.cms-tab-btn');
    if (!btn) return;
    nav.querySelectorAll('.cms-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.cms-panel').forEach(p => p.classList.remove('active'));
    document.getElementById(btn.getAttribute('data-target')).classList.add('active');
  });

  // 4. Accordion logic
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const accordion = header.parentElement;
      accordion.classList.toggle('active');
    });
  });

  // 5. Modal close logic
  const modalOverlay = document.getElementById('cms-modal-overlay');
  document.querySelectorAll('.close-modal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
      document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    });
  });

  window.showModal = function(id) {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    document.getElementById(id).style.display = 'block';
    modalOverlay.classList.add('active');
  };

  // ── FILE UPLOAD LOGIC ──
  function setupUploadZone(zoneId, inputId, targetFieldId, folder = 'general', previewId = null) {
    const zone = document.getElementById(zoneId);
    const input = document.getElementById(inputId);
    const target = document.getElementById(targetFieldId);
    if (!zone || !input || !target) return;

    zone.addEventListener('click', () => input.click());
    zone.addEventListener('dragenter', e => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => { zone.classList.remove('dragover'); });

    const handleFile = async (file) => {
      const h4 = zone.querySelector('h4');
      const origText = h4 ? h4.innerText : '';
      if (h4) h4.innerText = 'Uploading...';
      try {
        const res = await uploadMedia(file, folder);
        target.value = res.url || res.filepath; // Support local fallback obj URL
        if (h4) h4.innerText = '✓ ' + file.name;
        if (previewId) window.updatePreview(target, previewId);
        window.showToast('Upload successful', 'success');
      } catch(err) {
        if (h4) h4.innerText = 'Error: ' + err.message;
        window.showToast('Upload failed', 'error');
      }
      setTimeout(() => { if (h4) h4.innerText = origText; }, 3000);
    };

    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('dragover');
      if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });
    input.addEventListener('change', () => {
      if (input.files.length) handleFile(input.files[0]);
    });
  }

  setupUploadZone('ceo-upload-zone', 'ceo-file-input', 'ceo-image', 'ceo', 'ceo-preview');
  setupUploadZone('member-upload-zone', 'member-file-input', 'member-image', 'team', 'member-preview');
  setupUploadZone('portfolio-upload-zone', 'portfolio-file-input', 'project-thumbnail', 'portfolio', 'project-preview');
  setupUploadZone('portfolio-video-zone', 'portfolio-video-input', 'project-video', 'portfolio');
  setupUploadZone('portfolio-audio-zone', 'portfolio-audio-input', 'project-audio', 'portfolio');
  setupUploadZone('test-upload-zone', 'test-file-input', 'testimonial-photo', 'testimonials', 'testimonial-preview');

  // ── GLOBAL SEARCH HELPER ──
  function setupTableSearch(inputId, tableBodyId) {
    const searchInput = document.getElementById(inputId);
    const tableBody = document.getElementById(tableBodyId);
    if (!searchInput || !tableBody) return;
    
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      const rows = tableBody.querySelectorAll('tr');
      rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
      });
    });
  }

  setupTableSearch('search-team', 'cms-team-table-body');
  setupTableSearch('search-services', 'cms-services-table-body');
  setupTableSearch('search-portfolio', 'cms-portfolio-table-body');
  setupTableSearch('search-testimonials', 'cms-testimonials-table-body');

  // ── VISUAL LIST EDITOR HELPERS ──
  window.addListItem = function(containerId, value = '') {
    const container = document.getElementById(containerId);
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'list-editor-item';
    div.innerHTML = `
      <input type="text" class="form-input" value="${value.replace(/"/g, '&quot;')}">
      <button type="button" class="btn-remove-item" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(div);
  };

  function getListItems(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return [];
    const inputs = container.querySelectorAll('input');
    return Array.from(inputs).map(inp => inp.value).filter(val => val.trim() !== '');
  }

  function populateListEditor(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    if (Array.isArray(items)) {
      items.forEach(item => window.addListItem(containerId, item));
    }
  }

  // ── IMAGE PREVIEW HELPER ──
  window.updatePreview = function(input, previewId) {
    const img = document.getElementById(previewId);
    if (img && input.value) {
      img.src = input.value;
      img.classList.add('visible');
      img.onerror = () => { img.classList.remove('visible'); };
    } else if (img) {
      img.classList.remove('visible');
    }
  };

  // ── LOAD & SAVE LOGIC: Global & Pages ──
  
  const loadGlobal = async () => {
    const global = await fetchSection('global');
    Object.keys(global).forEach(key => {
      const el = document.getElementById(`g-${key}`);
      if (el) el.value = global[key];
    });
  };

  const saveGlobal = async () => {
    const global = await fetchSection('global');
    const updates = {};
    Object.keys(global).forEach(key => {
      const el = document.getElementById(`g-${key}`);
      if (el) updates[key] = el.value;
    });
    await updateRecord('global', null, updates);
    window.showToast('Global settings saved successfully', 'success');
  };
  document.getElementById('btn-save-global').addEventListener('click', saveGlobal);

  const loadHome = async () => {
    const home = await fetchSection('home');
    Object.keys(home).forEach(key => {
      const el = document.getElementById(`h-${key}`);
      if (el) {
        if (key === 'marquee_items') populateListEditor('h-marquee-editor', home[key] || []);
        else if (key === 'signature_lines') populateListEditor('h-signature-editor', home[key] || []);
        else if (Array.isArray(home[key])) el.value = JSON.stringify(home[key], null, 2);
        else el.value = home[key];
      }
    });
  };

  const saveHome = async () => {
    const home = await fetchSection('home');
    const updates = {};
    Object.keys(home).forEach(key => {
      const el = document.getElementById(`h-${key}`);
      if (el) {
        try {
          if (key === 'marquee_items') updates[key] = getListItems('h-marquee-editor');
          else if (key === 'signature_lines') updates[key] = getListItems('h-signature-editor');
          else updates[key] = el.value;
        } catch(e) {
          updates[key] = home[key]; // fallback if parse fails
        }
      }
    });
    // Catch manually added list editors in case loop missed them
    updates.marquee_items = getListItems('h-marquee-editor');
    updates.signature_lines = getListItems('h-signature-editor');
    
    await updateRecord('home', null, updates);
    window.showToast('Home page content saved', 'success');
  };
  document.getElementById('btn-save-home').addEventListener('click', saveHome);

  const loadAbout = async () => {
    const about = await fetchSection('about');
    Object.keys(about).forEach(key => {
      const el = document.getElementById(`a-${key}`);
      if (el) {
        if (Array.isArray(about[key])) el.value = JSON.stringify(about[key], null, 2);
        else el.value = about[key];
        
        // Trigger image previews
        if (key === 'origin1_image') window.updatePreview(el, 'a-origin1_preview');
        if (key === 'origin2_image') window.updatePreview(el, 'a-origin2_preview');
      }
    });
  };

  const saveAbout = async () => {
    const about = await fetchSection('about');
    const updates = {};
    Object.keys(about).forEach(key => {
      const el = document.getElementById(`a-${key}`);
      if (el) {
        try {
          if (['values', 'milestones', 'culture_gallery'].includes(key)) {
            updates[key] = JSON.parse(el.value);
          } else {
            updates[key] = el.value;
          }
        } catch(e) {}
      }
    });
    await updateRecord('about', null, updates);
    window.showToast('About content saved', 'success');
  };
  document.getElementById('btn-save-about').addEventListener('click', saveAbout);

  const loadPages = async () => {
    const pages = await fetchSection('pages');
    Object.keys(pages).forEach(key => {
      const el = document.getElementById(`p-${key}`);
      if (el) el.value = pages[key];
    });
  };

  const savePages = async () => {
    const pages = await fetchSection('pages');
    const updates = {};
    Object.keys(pages).forEach(key => {
      const el = document.getElementById(`p-${key}`);
      if (el) updates[key] = el.value;
    });
    await updateRecord('pages', null, updates);
    window.showToast('Page heroes saved', 'success');
  };
  document.getElementById('btn-save-pages').addEventListener('click', savePages);

  // ── CEO Profile ──
  const loadCeo = async () => {
    const ceo = await fetchSection('ceo');
    if (ceo) {
      document.getElementById('ceo-name').value = ceo.name || '';
      document.getElementById('ceo-title').value = ceo.title || '';
      document.getElementById('ceo-image').value = ceo.image_url || '';
      document.getElementById('ceo-vision').value = ceo.vision_statement || '';
      document.getElementById('ceo-bio-1').value = ceo.bio_paragraph_1 || '';
      document.getElementById('ceo-bio-2').value = ceo.bio_paragraph_2 || '';
      document.getElementById('ceo-bio-3').value = ceo.bio_paragraph_3 || '';
      document.getElementById('ceo-linkedin').value = ceo.social_links?.linkedin || '';
      document.getElementById('ceo-instagram').value = ceo.social_links?.instagram || '';
      document.getElementById('ceo-achievements').value = JSON.stringify(ceo.achievements || [], null, 2);
      document.getElementById('ceo-quotes').value = JSON.stringify(ceo.quotes || [], null, 2);
      
      populateListEditor('ceo-beliefs-editor', ceo.belief_statements || []);
      window.updatePreview(document.getElementById('ceo-image'), 'ceo-preview');
    }
  };
  document.getElementById('btn-save-ceo').addEventListener('click', async () => {
    const updates = {
      name: document.getElementById('ceo-name').value,
      title: document.getElementById('ceo-title').value,
      image_url: document.getElementById('ceo-image').value,
      vision_statement: document.getElementById('ceo-vision').value,
      bio_paragraph_1: document.getElementById('ceo-bio-1').value,
      bio_paragraph_2: document.getElementById('ceo-bio-2').value,
      bio_paragraph_3: document.getElementById('ceo-bio-3').value,
      social_links: {
        linkedin: document.getElementById('ceo-linkedin').value,
        instagram: document.getElementById('ceo-instagram').value
      },
      belief_statements: getListItems('ceo-beliefs-editor')
    };
    try { updates.achievements = JSON.parse(document.getElementById('ceo-achievements').value || '[]'); } catch(e){}
    try { updates.quotes = JSON.parse(document.getElementById('ceo-quotes').value || '[]'); } catch(e){}
    
    await updateRecord('ceo', null, updates);
    window.showToast('Founder profile saved', 'success');
  });

  // ── TEAM CRUD ──
  let teamList = [];
  const loadTeam = async () => {
    teamList = await fetchSection('team_members');
    teamList.sort((a,b) => a.display_order - b.display_order);
    const tbody = document.getElementById('cms-team-table-body');
    tbody.innerHTML = teamList.map(t => `
      <tr>
        <td><img src="${t.image_url}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;"></td>
        <td>${t.name}</td>
        <td>${t.role}</td>
        <td>${t.display_order}</td>
        <td>
          <button class="btn btn-secondary btn-sm btn-edit-member" data-id="${t.id}">Edit</button>
          <button class="btn btn-ghost btn-sm btn-del-member" data-id="${t.id}" style="color:var(--lc-blush);">Del</button>
        </td>
      </tr>
    `).join('');
    
    if (window.Sortable) {
      Sortable.create(tbody, {
        animation: 150,
        onEnd: async function (evt) {
          const rows = Array.from(tbody.querySelectorAll('tr'));
          for (let i = 0; i < rows.length; i++) {
            const btn = rows[i].querySelector('.btn-edit-member');
            if (btn) {
              const id = btn.getAttribute('data-id');
              await updateRecord('team_members', id, { display_order: i + 1 });
            }
          }
          window.showToast('Reordered successfully', 'success');
        }
      });
    }
    
    tbody.querySelectorAll('.btn-edit-member').forEach(btn => btn.addEventListener('click', () => {
      const member = teamList.find(t => t.id === btn.getAttribute('data-id'));
      document.getElementById('member-id').value = member.id;
      document.getElementById('member-name').value = member.name;
      document.getElementById('member-role').value = member.role;
      document.getElementById('member-image').value = member.image_url;
      document.getElementById('member-bio').value = member.bio || '';
      document.getElementById('member-order').value = member.display_order;
      document.getElementById('member-featured').checked = member.is_featured;
      window.updatePreview(document.getElementById('member-image'), 'member-preview');
      document.getElementById('member-modal-title').innerText = 'Edit Member';
      window.showModal('cms-member-modal');
    }));
    tbody.querySelectorAll('.btn-del-member').forEach(btn => btn.addEventListener('click', async () => {
      if (confirm('Delete member?')) { 
        await deleteRecord('team_members', btn.getAttribute('data-id')); 
        loadTeam();
        window.showToast('Member deleted');
      }
    }));
  };
  
  document.getElementById('btn-add-team-member').addEventListener('click', () => {
    document.getElementById('form-team-member').reset();
    document.getElementById('member-id').value = '';
    document.getElementById('member-order').value = '0';
    window.updatePreview(document.getElementById('member-image'), 'member-preview');
    document.getElementById('member-modal-title').innerText = 'Add Member';
    window.showModal('cms-member-modal');
  });

  document.getElementById('form-team-member').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('member-id').value;
    const record = {
      name: document.getElementById('member-name').value,
      role: document.getElementById('member-role').value,
      image_url: document.getElementById('member-image').value,
      bio: document.getElementById('member-bio').value,
      display_order: parseInt(document.getElementById('member-order').value),
      is_featured: document.getElementById('member-featured').checked,
      is_active: true
    };
    if (id) await updateRecord('team_members', id, record);
    else await insertRecord('team_members', record);
    modalOverlay.classList.remove('active');
    loadTeam();
    window.showToast('Member saved successfully');
  });

  // ── SERVICES CRUD ──
  let servicesList = [];
  const loadServices = async () => {
    servicesList = await fetchSection('services');
    servicesList.sort((a,b) => a.display_order - b.display_order);
    const tbody = document.getElementById('cms-services-table-body');
    tbody.innerHTML = servicesList.map(s => `
      <tr>
        <td><strong>${s.name}</strong></td>
        <td>${s.tagline}</td>
        <td><input type="checkbox" class="cb-service-active" data-id="${s.id}" ${s.is_active ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--lc-plum);"></td>
        <td>${s.display_order}</td>
        <td><button class="btn btn-secondary btn-sm btn-edit-service" data-id="${s.id}">Edit</button></td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.cb-service-active').forEach(cb => cb.addEventListener('change', async () => {
      await updateRecord('services', cb.getAttribute('data-id'), { is_active: cb.checked });
      window.showToast('Service status updated');
    }));
    
    tbody.querySelectorAll('.btn-edit-service').forEach(btn => btn.addEventListener('click', () => {
      const s = servicesList.find(x => x.id === btn.getAttribute('data-id'));
      document.getElementById('service-id').value = s.id;
      document.getElementById('service-name').value = s.name;
      document.getElementById('service-slug').value = s.slug || '';
      document.getElementById('service-tagline').value = s.tagline || '';
      document.getElementById('service-description').value = s.description || '';
      document.getElementById('service-long-description').value = s.long_description || '';
      document.getElementById('service-features').value = JSON.stringify(s.features || [], null, 2);
      document.getElementById('service-process').value = JSON.stringify(s.process_steps || [], null, 2);
      document.getElementById('service-tools').value = JSON.stringify(s.tools || [], null, 2);
      document.getElementById('service-results').value = JSON.stringify(s.results_list || [], null, 2);
      document.getElementById('service-faq').value = JSON.stringify(s.faq || [], null, 2);
      document.getElementById('service-order').value = s.display_order || 0;
      document.getElementById('service-active').checked = s.is_active;
      window.showModal('cms-services-modal');
    }));
  };

  document.getElementById('form-service').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('service-id').value;
    const updates = {
      name: document.getElementById('service-name').value,
      slug: document.getElementById('service-slug').value,
      tagline: document.getElementById('service-tagline').value,
      description: document.getElementById('service-description').value,
      long_description: document.getElementById('service-long-description').value,
      display_order: parseInt(document.getElementById('service-order').value),
      is_active: document.getElementById('service-active').checked
    };
    try { updates.features = JSON.parse(document.getElementById('service-features').value || '[]'); } catch(e){}
    try { updates.process_steps = JSON.parse(document.getElementById('service-process').value || '[]'); } catch(e){}
    try { updates.tools = JSON.parse(document.getElementById('service-tools').value || '[]'); } catch(e){}
    try { updates.results_list = JSON.parse(document.getElementById('service-results').value || '[]'); } catch(e){}
    try { updates.faq = JSON.parse(document.getElementById('service-faq').value || '[]'); } catch(e){}
    
    await updateRecord('services', id, updates);
    modalOverlay.classList.remove('active');
    loadServices();
    window.showToast('Service updated successfully');
  });

  // ── PORTFOLIO CRUD ──
  let portfolioList = [];
  const loadPortfolio = async () => {
    portfolioList = await fetchSection('portfolio_projects');
    portfolioList.sort((a,b) => a.display_order - b.display_order);
    const tbody = document.getElementById('cms-portfolio-table-body');
    tbody.innerHTML = portfolioList.map(p => `
      <tr>
        <td><img src="${p.thumbnail_url}" style="width:40px; aspect-ratio:4/3; border-radius:var(--radius-sm); object-fit:cover;"></td>
        <td><strong>${p.title}</strong></td>
        <td>${p.client_name}</td>
        <td><span class="chip">${p.category_tag}</span></td>
        <td><input type="checkbox" class="cb-project-featured" data-id="${p.id}" ${p.is_featured ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--lc-plum);"></td>
        <td>
          <button class="btn btn-secondary btn-sm btn-edit-project" data-id="${p.id}">Edit</button>
          <button class="btn btn-ghost btn-sm btn-del-project" data-id="${p.id}" style="color:var(--lc-blush);">Del</button>
        </td>
      </tr>
    `).join('');

    if (window.Sortable) {
      Sortable.create(tbody, {
        animation: 150,
        onEnd: async function (evt) {
          const rows = Array.from(tbody.querySelectorAll('tr'));
          for (let i = 0; i < rows.length; i++) {
            const btn = rows[i].querySelector('.btn-edit-project');
            if (btn) {
              const id = btn.getAttribute('data-id');
              await updateRecord('portfolio_projects', id, { display_order: i + 1 });
            }
          }
          window.showToast('Reordered successfully', 'success');
        }
      });
    }

    tbody.querySelectorAll('.cb-project-featured').forEach(cb => cb.addEventListener('change', async () => {
      await updateRecord('portfolio_projects', cb.getAttribute('data-id'), { is_featured: cb.checked });
      window.showToast('Featured status updated');
    }));
    
    tbody.querySelectorAll('.btn-del-project').forEach(btn => btn.addEventListener('click', async () => {
      if (confirm('Delete project?')) { await deleteRecord('portfolio_projects', btn.getAttribute('data-id')); loadPortfolio(); window.showToast('Project deleted'); }
    }));
    
    tbody.querySelectorAll('.btn-edit-project').forEach(btn => btn.addEventListener('click', () => {
      const p = portfolioList.find(x => x.id === btn.getAttribute('data-id'));
      document.getElementById('project-id').value = p.id;
      document.getElementById('project-title').value = p.title;
      document.getElementById('project-client').value = p.client_name;
      document.getElementById('project-tag').value = p.category_tag;
      document.getElementById('project-thumbnail').value = p.thumbnail_url;
      document.getElementById('project-video').value = p.video_url || '';
      document.getElementById('project-audio').value = p.audio_url || '';
      document.getElementById('project-images').value = JSON.stringify(p.images || [], null, 2);
      document.getElementById('project-desc').value = p.description || '';
      document.getElementById('project-challenge').value = p.challenge || '';
      document.getElementById('project-solution').value = p.solution || '';
      document.getElementById('project-link').value = p.live_url || '';
      document.getElementById('project-results').value = JSON.stringify(p.results || [], null, 2);
      document.getElementById('project-quote').value = p.client_quote || '';
      document.getElementById('project-quote-author').value = p.client_name_for_quote || '';
      document.getElementById('project-order').value = p.display_order || 0;
      document.getElementById('project-featured').checked = p.is_featured;
      window.updatePreview(document.getElementById('project-thumbnail'), 'project-preview');
      document.getElementById('portfolio-modal-title').innerText = 'Edit Project';
      window.showModal('cms-portfolio-modal');
    }));
  };

  document.getElementById('btn-add-project').addEventListener('click', () => {
    document.getElementById('form-portfolio-project').reset();
    document.getElementById('project-id').value = '';
    document.getElementById('project-order').value = '0';
    document.getElementById('project-images').value = '[]';
    document.getElementById('project-results').value = '[]';
    window.updatePreview(document.getElementById('project-thumbnail'), 'project-preview');
    document.getElementById('portfolio-modal-title').innerText = 'Add Project';
    window.showModal('cms-portfolio-modal');
  });

  document.getElementById('form-portfolio-project').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('project-id').value;
    const record = {
      title: document.getElementById('project-title').value,
      client_name: document.getElementById('project-client').value,
      category_tag: document.getElementById('project-tag').value,
      thumbnail_url: document.getElementById('project-thumbnail').value,
      video_url: document.getElementById('project-video').value,
      audio_url: document.getElementById('project-audio').value,
      description: document.getElementById('project-desc').value,
      challenge: document.getElementById('project-challenge').value,
      solution: document.getElementById('project-solution').value,
      live_url: document.getElementById('project-link').value,
      client_quote: document.getElementById('project-quote').value,
      client_name_for_quote: document.getElementById('project-quote-author').value,
      display_order: parseInt(document.getElementById('project-order').value),
      is_featured: document.getElementById('project-featured').checked,
      is_published: true
    };
    try { record.images = JSON.parse(document.getElementById('project-images').value || '[]'); } catch(e){}
    try { record.results = JSON.parse(document.getElementById('project-results').value || '[]'); } catch(e){}

    if (id) await updateRecord('portfolio_projects', id, record);
    else await insertRecord('portfolio_projects', record);
    modalOverlay.classList.remove('active');
    loadPortfolio();
    window.showToast('Project saved successfully');
  });

  // ── PACKAGES CRUD ──
  let packagesList = [];
  const loadPackages = async () => {
    packagesList = await fetchSection('packages');
    packagesList.sort((a,b) => a.display_order - b.display_order);
    const tbody = document.getElementById('cms-packages-table-body');
    tbody.innerHTML = packagesList.map(p => `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td>${p.tagline}</td>
        <td>$${p.price.toLocaleString()}</td>
        <td><input type="checkbox" class="cb-package-rec" data-id="${p.id}" ${p.is_recommended ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--lc-plum);"></td>
        <td>
          <button class="btn btn-secondary btn-sm btn-edit-package" data-id="${p.id}">Edit</button>
          <button class="btn btn-ghost btn-sm btn-del-package" data-id="${p.id}" style="color:var(--lc-blush);">Del</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.cb-package-rec').forEach(cb => cb.addEventListener('change', async () => {
      await updateRecord('packages', cb.getAttribute('data-id'), { is_recommended: cb.checked });
    }));
    
    tbody.querySelectorAll('.btn-del-package').forEach(btn => btn.addEventListener('click', async () => {
      if (confirm('Delete package?')) { await deleteRecord('packages', btn.getAttribute('data-id')); loadPackages(); }
    }));
    
    tbody.querySelectorAll('.btn-edit-package').forEach(btn => btn.addEventListener('click', () => {
      const p = packagesList.find(x => x.id === btn.getAttribute('data-id'));
      document.getElementById('package-id').value = p.id;
      document.getElementById('package-name').value = p.name;
      document.getElementById('package-slug').value = p.slug || '';
      document.getElementById('package-tagline').value = p.tagline || '';
      document.getElementById('package-price').value = p.price || 0;
      document.getElementById('package-period').value = p.price_period || 'project';
      document.getElementById('package-timeline').value = p.timeline || '';
      document.getElementById('package-outcome').value = p.expected_outcome || '';
      document.getElementById('package-features').value = JSON.stringify(p.features || [], null, 2);
      document.getElementById('package-deliverables').value = JSON.stringify(p.deliverables || [], null, 2);
      document.getElementById('package-order').value = p.display_order || 0;
      document.getElementById('package-recommended').checked = p.is_recommended;
      document.getElementById('packages-modal-title').innerText = 'Edit Package';
      window.showModal('cms-packages-modal');
    }));
  };

  document.getElementById('btn-add-package').addEventListener('click', () => {
    document.getElementById('form-package').reset();
    document.getElementById('package-id').value = '';
    document.getElementById('package-features').value = '[]';
    document.getElementById('package-deliverables').value = '[]';
    document.getElementById('package-order').value = '0';
    document.getElementById('packages-modal-title').innerText = 'Add Package';
    window.showModal('cms-packages-modal');
  });

  document.getElementById('form-package').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('package-id').value;
    const record = {
      name: document.getElementById('package-name').value,
      slug: document.getElementById('package-slug').value,
      tagline: document.getElementById('package-tagline').value,
      price: parseFloat(document.getElementById('package-price').value),
      price_period: document.getElementById('package-period').value,
      timeline: document.getElementById('package-timeline').value,
      expected_outcome: document.getElementById('package-outcome').value,
      display_order: parseInt(document.getElementById('package-order').value),
      is_recommended: document.getElementById('package-recommended').checked,
      is_active: true
    };
    try { record.features = JSON.parse(document.getElementById('package-features').value || '[]'); } catch(e){}
    try { record.deliverables = JSON.parse(document.getElementById('package-deliverables').value || '[]'); } catch(e){}

    if (id) await updateRecord('packages', id, record);
    else await insertRecord('packages', record);
    modalOverlay.classList.remove('active');
    loadPackages();
    window.showToast('Package saved');
  });

  // ── PACKAGE ADDONS CRUD ──
  let addonsList = [];
  const loadAddons = async () => {
    addonsList = await fetchSection('package_addons');
    addonsList.sort((a,b) => a.display_order - b.display_order);
    const tbody = document.getElementById('cms-addons-table-body');
    tbody.innerHTML = addonsList.map(a => `
      <tr>
        <td><strong>${a.name}</strong></td>
        <td>${a.description || ''}</td>
        <td>$${a.price.toLocaleString()}</td>
        <td>${a.period}</td>
        <td>
          <button class="btn btn-secondary btn-sm btn-edit-addon" data-id="${a.id}">Edit</button>
          <button class="btn btn-ghost btn-sm btn-del-addon" data-id="${a.id}" style="color:var(--lc-blush);">Del</button>
        </td>
      </tr>
    `).join('');
    
    tbody.querySelectorAll('.btn-del-addon').forEach(btn => btn.addEventListener('click', async () => {
      if (confirm('Delete add-on?')) { await deleteRecord('package_addons', btn.getAttribute('data-id')); loadAddons(); }
    }));
    
    tbody.querySelectorAll('.btn-edit-addon').forEach(btn => btn.addEventListener('click', () => {
      const a = addonsList.find(x => x.id === btn.getAttribute('data-id'));
      document.getElementById('addon-id').value = a.id;
      document.getElementById('addon-name').value = a.name;
      document.getElementById('addon-desc').value = a.description || '';
      document.getElementById('addon-price').value = a.price || 0;
      document.getElementById('addon-period').value = a.period || 'one-time';
      document.getElementById('addon-order').value = a.display_order || 0;
      document.getElementById('addons-modal-title').innerText = 'Edit Add-on';
      window.showModal('cms-addons-modal');
    }));
  };

  document.getElementById('btn-add-addon').addEventListener('click', () => {
    document.getElementById('form-addon').reset();
    document.getElementById('addon-id').value = '';
    document.getElementById('addon-order').value = '0';
    document.getElementById('addons-modal-title').innerText = 'Add Add-on';
    window.showModal('cms-addons-modal');
  });

  document.getElementById('form-addon').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('addon-id').value;
    const record = {
      name: document.getElementById('addon-name').value,
      description: document.getElementById('addon-desc').value,
      price: parseFloat(document.getElementById('addon-price').value),
      period: document.getElementById('addon-period').value,
      display_order: parseInt(document.getElementById('addon-order').value),
      is_active: true
    };
    if (id) await updateRecord('package_addons', id, record);
    else await insertRecord('package_addons', record);
    modalOverlay.classList.remove('active');
    loadAddons();
    window.showToast('Add-on saved');
  });

  // ── TESTIMONIALS CRUD ──
  let testimonialsList = [];
  const loadTestimonials = async () => {
    testimonialsList = await fetchSection('testimonials');
    testimonialsList.sort((a,b) => a.display_order - b.display_order);
    const tbody = document.getElementById('cms-testimonials-table-body');
    tbody.innerHTML = testimonialsList.map(t => `
      <tr>
        <td><img src="${t.client_photo}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;"></td>
        <td><strong>${t.client_name}</strong></td>
        <td>${t.company || ''}</td>
        <td>${t.rating}/5</td>
        <td><input type="checkbox" class="cb-test-featured" data-id="${t.id}" ${t.is_featured ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--lc-plum);"></td>
        <td>
          <button class="btn btn-secondary btn-sm btn-edit-test" data-id="${t.id}">Edit</button>
          <button class="btn btn-ghost btn-sm btn-del-test" data-id="${t.id}" style="color:var(--lc-blush);">Del</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.cb-test-featured').forEach(cb => cb.addEventListener('change', async () => {
      await updateRecord('testimonials', cb.getAttribute('data-id'), { is_featured: cb.checked });
    }));
    
    tbody.querySelectorAll('.btn-del-test').forEach(btn => btn.addEventListener('click', async () => {
      if (confirm('Delete testimonial?')) { await deleteRecord('testimonials', btn.getAttribute('data-id')); loadTestimonials(); }
    }));
    
    tbody.querySelectorAll('.btn-edit-test').forEach(btn => btn.addEventListener('click', () => {
      const t = testimonialsList.find(x => x.id === btn.getAttribute('data-id'));
      document.getElementById('testimonial-id').value = t.id;
      document.getElementById('testimonial-name').value = t.client_name;
      document.getElementById('testimonial-company').value = t.company || '';
      document.getElementById('testimonial-role').value = t.role || '';
      document.getElementById('testimonial-photo').value = t.client_photo || '';
      document.getElementById('testimonial-content').value = t.content || '';
      document.getElementById('testimonial-rating').value = t.rating || 5;
      document.getElementById('testimonial-metric').value = t.result_metric || '';
      document.getElementById('testimonial-label').value = t.result_label || '';
      document.getElementById('testimonial-order').value = t.display_order || 0;
      document.getElementById('testimonial-featured').checked = t.is_featured;
      window.updatePreview(document.getElementById('testimonial-photo'), 'testimonial-preview');
      document.getElementById('testimonials-modal-title').innerText = 'Edit Testimonial';
      window.showModal('cms-testimonials-modal');
    }));
  };

  document.getElementById('btn-add-testimonial').addEventListener('click', () => {
    document.getElementById('form-testimonial').reset();
    document.getElementById('testimonial-id').value = '';
    document.getElementById('testimonial-order').value = '0';
    document.getElementById('testimonial-rating').value = '5';
    window.updatePreview(document.getElementById('testimonial-photo'), 'testimonial-preview');
    document.getElementById('testimonials-modal-title').innerText = 'Add Testimonial';
    window.showModal('cms-testimonials-modal');
  });

  document.getElementById('form-testimonial').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('testimonial-id').value;
    const record = {
      client_name: document.getElementById('testimonial-name').value,
      company: document.getElementById('testimonial-company').value,
      role: document.getElementById('testimonial-role').value,
      client_photo: document.getElementById('testimonial-photo').value,
      content: document.getElementById('testimonial-content').value,
      rating: parseInt(document.getElementById('testimonial-rating').value),
      result_metric: document.getElementById('testimonial-metric').value,
      result_label: document.getElementById('testimonial-label').value,
      display_order: parseInt(document.getElementById('testimonial-order').value),
      is_featured: document.getElementById('testimonial-featured').checked,
      type: 'written',
      is_published: true
    };
    if (id) await updateRecord('testimonials', id, record);
    else await insertRecord('testimonials', record);
    modalOverlay.classList.remove('active');
    loadTestimonials();
    window.showToast('Testimonial saved');
  });

  // Init Load
  loadGlobal();
  loadHome();
  loadAbout();
  loadPages();
  loadCeo();
  loadTeam();
  loadServices();
  loadPortfolio();
  loadPackages();
  loadAddons();
  loadTestimonials();
});
