/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Services Page Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

export async function loadServicesPage() {
  const container = document.getElementById('services-list-container');
  if (!container) return;

  try {
    const services = await fetchSection('services', { is_active: true });
    
    // Sort by display order
    services.sort((a, b) => a.display_order - b.display_order);

    container.innerHTML = services.map((service, idx) => {
      let features = [];
      try {
        features = JSON.parse(service.features) || [];
      } catch (e) {}

      let results = [];
      try {
        results = JSON.parse(service.results_list) || [];
      } catch (e) {}

      const featuresHTML = features.map(f => `
        <span class="chip">${f}</span>
      `).join('');

      const resultsHTML = results.map(r => `
        <div style="margin-right: 1.5rem;">
          <div style="font-family: var(--font-mono); font-size: var(--text-xl); color: var(--lc-plum); font-weight: 500;">${r.metric}</div>
          <div style="font-size: var(--text-xs); color: var(--lc-ink-muted); text-transform: uppercase;">${r.label}</div>
        </div>
      `).join('');

      // Alternating classes done via CSS, but we make sure the markup order matches
      return `
        <div class="service-block reveal">
          <div class="service-block-content">
            <span class="overline">Capability 0${idx + 1}</span>
            <h2 style="margin-top: 0.5rem; margin-bottom: 1rem;">${service.name}</h2>
            <h4 style="font-style: italic; font-weight: 400; color: var(--lc-ink-muted); margin-bottom: var(--space-md);">${service.tagline}</h4>
            <p style="margin-bottom: var(--space-md);">${service.description}</p>
            
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: var(--space-md);">
              ${featuresHTML}
            </div>

            <div style="display: flex; margin-bottom: var(--space-lg);">
              ${resultsHTML}
            </div>

            <a href="./service-detail.html?service=${service.slug}" class="btn btn-secondary">
              Explore Strategy Details & FAQ →
            </a>
          </div>
          <div>
            <!-- Custom stylized shape to represent the service if no illustration_url -->
            <div style="width: 100%; aspect-ratio: 4/3; background: linear-gradient(135deg, rgba(201,168,224,0.08) 0%, rgba(245,200,168,0.08) 100%); border: 1px solid rgba(107,63,160,0.06); border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden;">
              <div style="position: absolute; width: 180px; height: 180px; background: var(--grad-brand); filter: blur(50px); opacity: 0.15; border-radius: 50%; animation: drift 8s infinite alternate ease-in-out;"></div>
              <div style="font-family: var(--font-display); font-size: 5rem; font-weight: 300; opacity: 0.35; color: var(--lc-plum); filter: drop-shadow(0 2px 10px rgba(107,63,160,0.15));">
                ${service.name.split(' ').map(w => w[0]).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Trigger reveal transitions
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));

  } catch (e) {
    console.error('Error rendering services', e);
  }
}

// Real-time Sync Listeners
window.addEventListener('realtime_services', () => loadServicesData());

