/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Portfolio Page Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

export async function loadPortfolioPage() {
  try {
    // 1. Load Page Hero
    const pages = await fetchSection('pages');
    if (pages) {
      const overline = document.querySelector('.page-hero .overline');
      const title = document.querySelector('.page-hero h1');
      const desc = document.querySelector('.page-hero p');
      if (overline && pages.portfolio_hero_overline) overline.innerText = pages.portfolio_hero_overline;
      if (title && pages.portfolio_hero_title) title.innerText = pages.portfolio_hero_title;
      if (desc && pages.portfolio_hero_desc) desc.innerText = pages.portfolio_hero_desc;
    }

    // 2. Load Portfolio Projects
    const projects = await fetchSection('portfolio_projects');
    const container = document.getElementById('portfolio-grid-container');
    const filtersContainer = document.getElementById('portfolio-category-filters');

    if (!projects || projects.length === 0) {
      if (container) container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--lc-ink-muted);">No commissions available yet.</p>';
      return;
    }

    // Generate unique categories for filters
    const categories = ['all', ...new Set(projects.filter(p => p.is_published).map(p => p.category_tag))];
    
    if (filtersContainer) {
      filtersContainer.innerHTML = categories.map(cat => 
        `<button class="btn btn-secondary btn-sm ${cat === 'all' ? 'active' : ''}" data-filter="${cat}" style="cursor: none;">${cat === 'all' ? 'All' : cat}</button>`
      ).join('');
    }

    // Render projects
    const renderProjects = (filterTag = 'all') => {
      const filtered = filterTag === 'all' 
        ? projects.filter(p => p.is_published).sort((a,b) => a.display_order - b.display_order)
        : projects.filter(p => p.is_published && p.category_tag === filterTag).sort((a,b) => a.display_order - b.display_order);

      if (container) {
        container.innerHTML = filtered.map(p => `
          <div class="portfolio-card reveal cursor-view" data-id="${p.id}" style="cursor:pointer;">
            <div class="portfolio-card-img">
              <img src="${p.thumbnail_url}" alt="${p.title}">
              <div class="portfolio-card-overlay">
                <span class="portfolio-card-tag">${p.category_tag}</span>
              </div>
            </div>
            <div class="portfolio-card-content">
              <h3>${p.title}</h3>
              <p>${p.client_name}</p>
            </div>
          </div>
        `).join('');

        // Re-trigger reveals
        setTimeout(() => {
          document.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
        }, 50);

        // Bind clicks to open modal
        container.querySelectorAll('.portfolio-card').forEach(card => {
          card.addEventListener('click', () => {
            const projId = card.getAttribute('data-id');
            const proj = projects.find(x => x.id === projId);
            openProjectModal(proj);
          });
        });
      }
    };

    renderProjects('all');

    // Filter clicks
    if (filtersContainer) {
      filtersContainer.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
          filtersContainer.querySelectorAll('button').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          renderProjects(e.target.getAttribute('data-filter'));
        }
      });
    }

  } catch (e) {
    console.error('Failed to load portfolio', e);
  }
}

function openProjectModal(project) {
  const modalOverlay = document.getElementById('project-modal-overlay');
  const modalContent = document.getElementById('modal-project-content');
  
  if (!modalOverlay || !modalContent || !project) return;

  let mediaHtml = '';
  
  // If there's a video, show it first
  if (project.video_url) {
    mediaHtml += `
      <div class="carousel-image-container" style="background:#000;">
        <video src="${project.video_url}" autoplay loop muted playsinline style="width:100%; height:100%; object-fit:cover;"></video>
      </div>
    `;
  } else if (project.images && project.images.length > 0) {
    // Show first image if no video
    mediaHtml += `
      <div class="carousel-image-container">
        <img src="${project.images[0]}" alt="${project.title}">
      </div>
    `;
  } else {
    // Fallback to thumbnail
    mediaHtml += `
      <div class="carousel-image-container">
        <img src="${project.thumbnail_url}" alt="${project.title}">
      </div>
    `;
  }

  // Audio player if exists
  if (project.audio_url) {
    mediaHtml += `
      <div style="margin-bottom: 1.5rem; background: rgba(107,63,160,0.05); padding: 1rem; border-radius: var(--radius-sm); display:flex; align-items:center; gap:1rem;">
        <div style="width:40px; height:40px; border-radius:50%; background:var(--lc-plum); color:white; display:flex; align-items:center; justify-content:center;">▶</div>
        <div style="flex:1;">
          <div style="font-size:var(--text-xs); color:var(--lc-ink-muted); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.25rem;">Cinematic Audio</div>
          <audio controls src="${project.audio_url}" style="width:100%; height:30px; outline:none;"></audio>
        </div>
      </div>
    `;
  }

  let resultsHtml = '';
  if (project.results && project.results.length > 0) {
    resultsHtml = `
      <div style="display:flex; gap:1.5rem; margin-top:1.5rem; padding-top:1.5rem; border-top:1px solid rgba(107,63,160,0.06);">
        ${project.results.map(r => `
          <div>
            <div style="font-family:var(--font-mono); font-size:1.5rem; color:var(--lc-plum); font-weight:600;">${r.metric}</div>
            <div style="font-size:var(--text-xs); color:var(--lc-ink-muted); text-transform:uppercase;">${r.label}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  modalContent.innerHTML = `
    <span class="overline">${project.category_tag}</span>
    <h2 style="margin-bottom: 0.5rem;">${project.title}</h2>
    <p style="color: var(--lc-ink-muted); margin-bottom: 1.5rem;">Client: ${project.client_name}</p>

    ${mediaHtml}

    <div class="split split-60-40" style="margin-top: 2rem;">
      <div>
        <h4 style="margin-bottom: 0.5rem;">The Challenge</h4>
        <p style="margin-bottom: 1.5rem;">${project.challenge}</p>
        
        <h4 style="margin-bottom: 0.5rem;">The Solution</h4>
        <p>${project.solution}</p>

        ${project.live_url ? `<a href="${project.live_url}" target="_blank" class="btn btn-secondary btn-sm" style="margin-top:1rem;">View Live Site ↗</a>` : ''}
      </div>
      <div>
        <div class="card" style="padding: 1.5rem; border-color: rgba(107,63,160,0.06); background: rgba(201,168,224,0.02);">
          ${project.client_quote ? `
            <p style="font-style: italic; font-size: 1.1rem; line-height: 1.6; margin-bottom: 1rem;">"${project.client_quote}"</p>
            <span style="font-weight: 500; font-size: var(--text-sm);">— ${project.client_name_for_quote || project.client_name}</span>
          ` : '<p style="color:var(--lc-ink-muted); font-style:italic;">No quote provided.</p>'}
        </div>
        ${resultsHtml}
      </div>
    </div>
  `;

  modalOverlay.classList.add('active');

  document.getElementById('close-modal-btn').onclick = () => {
    modalOverlay.classList.remove('active');
    // Stop audio/video when closing
    modalContent.querySelectorAll('video, audio').forEach(media => media.pause());
  };
}

// Real-time Sync Listeners
window.addEventListener('realtime_portfolio_projects', () => loadPortfolioData());

