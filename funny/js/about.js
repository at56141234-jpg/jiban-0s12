/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — About Page Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

export async function loadAboutData() {
  try {
    const about = await fetchSection('about');
    const pages = await fetchSection('pages');

    if (!about) return;

    // Helper to safely set HTML/Text
    const setText = (id, text) => {
      const node = document.getElementById(id);
      if (node && text) {
        if (text.includes('<') && text.includes('>')) node.innerHTML = text;
        else node.innerText = text;
      }
    };
    
    const setImg = (id, url) => {
      const node = document.getElementById(id);
      if (node && url) node.src = url;
    };

    // Hero Section
    if (pages) {
      setText('about-hero-overline', pages.meta_title_about || 'OUR ORIGIN'); // fallback, or could use pages object if defined there
      // Wait, we defined the about hero texts in the `about` object in site-data.json, not `pages`.
    }
    
    setText('about-hero-overline', about.hero_overline);
    setText('about-hero-title', about.hero_title);
    setText('about-hero-desc', about.hero_desc);

    // Origin Stories
    setText('about-origin1-title', about.origin1_title);
    setText('about-origin1-text', about.origin1_text);
    setImg('about-origin1-image', about.origin1_image);

    setText('about-origin2-title', about.origin2_title);
    setText('about-origin2-text', about.origin2_text);
    setImg('about-origin2-image', about.origin2_image);

    // Mission & Vision
    setText('about-mission-heading', about.mission_heading);
    setText('about-mission-text', about.mission_text);
    setText('about-vision-heading', about.vision_heading);
    setText('about-vision-text', about.vision_text);

    // Render Core Values
    const valuesContainer = document.getElementById('about-values-container');
    if (valuesContainer && about.values && Array.isArray(about.values)) {
      valuesContainer.innerHTML = about.values.map(v => `
        <div class="value-card">
          <div class="value-card-icon">${v.icon || '✧'}</div>
          <h4>${v.name}</h4>
          <p>${v.description}</p>
        </div>
      `).join('');
    }

    // Render Milestones
    const milestonesContainer = document.getElementById('about-milestones-container');
    if (milestonesContainer && about.milestones && Array.isArray(about.milestones)) {
      milestonesContainer.innerHTML = about.milestones.map(m => `
        <div class="milestone">
          <div class="milestone-year">${m.year}</div>
          <h4>${m.title}</h4>
          <p>${m.description}</p>
        </div>
      `).join('');
    }

    // Render Culture Gallery
    const cultureContainer = document.getElementById('about-culture-container');
    if (cultureContainer && about.culture_gallery && Array.isArray(about.culture_gallery)) {
      cultureContainer.innerHTML = about.culture_gallery.map(item => `
        <div class="culture-card reveal">
          <div class="culture-card-img">
            <img src="${item.img}" alt="${item.title}">
          </div>
          <div class="culture-card-content">
            <h4>${item.title}</h4>
            <p>${item.desc}</p>
          </div>
        </div>
      `).join('');
    }

    // Trigger page elements reveal
    setTimeout(() => {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
    }, 100);

  } catch (e) {
    console.error('Error loading about data', e);
  }
}

// Real-time Sync Listeners
window.addEventListener('realtime_about', () => loadAboutData());

