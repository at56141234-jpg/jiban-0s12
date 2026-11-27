/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Team Page Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

export async function loadTeamPage() {
  try {
    const pages = await fetchSection('pages');
    if (pages) {
      const overline = document.querySelector('.page-hero .overline');
      const title = document.querySelector('.page-hero h1');
      const desc = document.querySelector('.page-hero p');
      if (overline && pages.team_hero_overline) overline.innerText = pages.team_hero_overline;
      if (title && pages.team_hero_title) title.innerText = pages.team_hero_title;
      if (desc && pages.team_hero_desc) desc.innerText = pages.team_hero_desc;
    }

    const team = await fetchSection('team_members');
    const ceo = await fetchSection('ceo');
    const container = document.getElementById('team-cards-container');
    
    if (!container) return;

    let html = '';

    // Render CEO first if available
    if (ceo) {
      html += `
        <div class="team-editorial-card reveal ceo-card" data-is-ceo="true" style="cursor: pointer; grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-xl); align-items: center;">
          <div class="team-editorial-img" style="aspect-ratio: 4/3;">
            <img src="${ceo.image_url}" alt="${ceo.name}">
          </div>
          <div class="team-editorial-info" style="padding: var(--space-lg);">
            <span class="overline" style="color: var(--lc-plum);">FOUNDER & CREATIVE DIRECTOR</span>
            <h2 style="margin: 0.5rem 0;">${ceo.name}</h2>
            <p style="font-size: 1.1rem; line-height: 1.6; margin-bottom: 1.5rem;">${ceo.bio_paragraph_1}</p>
            <p style="color: var(--lc-ink-muted);">${ceo.bio_paragraph_2}</p>
            <button class="btn btn-secondary btn-sm" style="margin-top: 1rem;">View Full Profile →</button>
          </div>
        </div>
      `;
    }

    // Render rest of the team
    if (team && team.length > 0) {
      html += team.filter(t => t.is_active).sort((a,b) => a.display_order - b.display_order).map((member, index) => `
        <div class="team-editorial-card reveal cursor-view" data-id="${member.id}" style="cursor: pointer; animation-delay: ${(index % 3) * 0.1}s">
          <div class="team-editorial-img">
            <img src="${member.image_url}" alt="${member.name}">
          </div>
          <div class="team-editorial-info">
            <h3>${member.name}</h3>
            <p>${member.role}</p>
          </div>
        </div>
      `).join('');
    }

    container.innerHTML = html;

    // Trigger reveals
    setTimeout(() => {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
    }, 100);

    // Bind drawer clicks
    container.querySelectorAll('.team-editorial-card').forEach(card => {
      card.addEventListener('click', () => {
        const isCeo = card.getAttribute('data-is-ceo') === 'true';
        if (isCeo) {
          openDrawer(ceo, true);
        } else {
          const memberId = card.getAttribute('data-id');
          const member = team.find(t => t.id === memberId);
          openDrawer(member, false);
        }
      });
    });

  } catch (e) {
    console.error('Failed to load team', e);
  }
}

function openDrawer(person, isCeo) {
  const overlay = document.getElementById('team-drawer-overlay');
  const drawer = document.getElementById('team-drawer');
  const content = document.getElementById('drawer-content');
  
  if (!overlay || !drawer || !content || !person) return;

  if (isCeo) {
    content.innerHTML = `
      <div style="aspect-ratio: 1/1; overflow: hidden; border-radius: var(--radius-sm); margin-bottom: 1.5rem;">
        <img src="${person.image_url}" alt="${person.name}" style="width:100%; height:100%; object-fit:cover;">
      </div>
      <span class="overline" style="color: var(--lc-plum);">${person.title}</span>
      <h2 style="margin: 0.5rem 0 1.5rem 0;">${person.name}</h2>
      
      <div style="font-size: 1.1rem; line-height: 1.6; margin-bottom: 1.5rem;">
        <p style="margin-bottom: 1rem;">${person.bio_paragraph_1}</p>
        <p style="margin-bottom: 1rem;">${person.bio_paragraph_2}</p>
        <p>${person.bio_paragraph_3 || ''}</p>
      </div>

      <div class="card" style="padding: 1.5rem; border-color: rgba(107,63,160,0.06); background: rgba(201,168,224,0.02); margin-top: 2rem;">
        <h4 style="margin-bottom: 1rem;">Core Beliefs</h4>
        <ul style="list-style: none; padding: 0;">
          ${(person.belief_statements || []).map(b => `<li style="margin-bottom: 0.75rem; display: flex; gap: 0.5rem;"><span style="color: var(--lc-plum);">✦</span> ${b}</li>`).join('')}
        </ul>
      </div>

      <div style="display: flex; gap: 1rem; margin-top: 2rem;">
        ${person.social_links?.linkedin ? `<a href="${person.social_links.linkedin}" target="_blank" class="btn btn-secondary btn-sm">LinkedIn ↗</a>` : ''}
        ${person.social_links?.instagram ? `<a href="${person.social_links.instagram}" target="_blank" class="btn btn-secondary btn-sm">Instagram ↗</a>` : ''}
      </div>
      
      <div style="margin-top: 2rem; border-top: 1px solid rgba(107,63,160,0.1); padding-top: 1.5rem;">
        <a href="./inquiry.html" class="btn btn-primary" style="width: 100%;">Begin Collaboration <span class="btn-arrow">→</span></a>
      </div>
    `;
  } else {
    content.innerHTML = `
      <div style="aspect-ratio: 1/1; overflow: hidden; border-radius: var(--radius-sm); margin-bottom: 1.5rem;">
        <img src="${person.image_url}" alt="${person.name}" style="width:100%; height:100%; object-fit:cover;">
      </div>
      <span class="overline" style="color: var(--lc-plum);">${person.role}</span>
      <h2 style="margin: 0.5rem 0 1.5rem 0;">${person.name}</h2>
      <p style="font-size: 1.1rem; line-height: 1.6;">${person.bio}</p>

      <div style="margin-top: 2.5rem; border-top: 1px solid rgba(107,63,160,0.1); padding-top: 1.5rem;">
        <a href="./inquiry.html" class="btn btn-primary" style="width: 100%;">Begin Collaboration <span class="btn-arrow">→</span></a>
      </div>
    `;
  }

  overlay.classList.add('active');
  setTimeout(() => drawer.classList.add('open'), 10);

  document.getElementById('close-drawer-btn').onclick = () => {
    drawer.classList.remove('open');
    setTimeout(() => overlay.classList.remove('active'), 400);
  };
}

// Real-time Sync Listeners
window.addEventListener('realtime_team_members', () => loadTeamData());

