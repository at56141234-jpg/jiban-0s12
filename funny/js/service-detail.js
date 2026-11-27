/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Service Detail Dynamic Page Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

export async function loadServiceDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  let serviceSlug = urlParams.get('service');

  try {
    const services = await fetchSection('services', { is_active: true });
    if (services.length === 0) return;

    // Fallback if slug missing or not matched
    let service = services.find(s => s.slug === serviceSlug);
    if (!service) {
      service = services[0];
      serviceSlug = service.slug;
    }

    // Populate Meta tags & text
    document.title = `${service.name} Strategy — LightCraft Media`;
    setTextContent('serv-overline', 'Capability Strategy');
    setTextContent('serv-title', service.name);
    setTextContent('serv-tagline', service.tagline);
    setTextContent('serv-long-description', service.long_description || service.description);
    setTextContent('serv-expected-results', service.expected_results || 'Elevated product visual hierarchy.');

    // Update CTA button
    const ctaBtn = document.getElementById('serv-cta-btn');
    if (ctaBtn) {
      ctaBtn.href = `./inquiry.html?service=${service.id}`;
    }

    // Render Process Steps
    const processContainer = document.getElementById('serv-process-container');
    if (processContainer && service.process_steps) {
      try {
        const steps = Array.isArray(service.process_steps) ? service.process_steps : JSON.parse(service.process_steps || '[]');
        processContainer.innerHTML = steps.map(s => `
          <div class="process-step">
            <div>
              <h4 style="margin: 0 0 0.25rem 0; font-family: var(--font-body);">${s.title}</h4>
              <p style="margin: 0; font-size: var(--text-sm); color: var(--lc-ink-muted);">${s.description}</p>
            </div>
          </div>
        `).join('');
      } catch (e) {
        console.error(e);
      }
    }

    // Render Tools Curation
    const toolsContainer = document.getElementById('serv-tools-container');
    if (toolsContainer && service.tools) {
      try {
        const tools = Array.isArray(service.tools) ? service.tools : JSON.parse(service.tools || '[]');
        toolsContainer.innerHTML = tools.map(t => `
          <span class="chip">${t}</span>
        `).join('');
      } catch (e) {
        console.error(e);
      }
    }

    // Render FAQ Accordion
    const faqContainer = document.getElementById('serv-faq-container');
    if (faqContainer && service.faq) {
      try {
        const faq = Array.isArray(service.faq) ? service.faq : JSON.parse(service.faq || '[]');
        faqContainer.innerHTML = faq.map(item => `
          <div class="accordion-item">
            <div class="accordion-header">
              <span>${item.question}</span>
              <span class="accordion-icon">+</span>
            </div>
            <div class="accordion-content">
              <p>${item.answer}</p>
            </div>
          </div>
        `).join('');

        // Bind Accordion Click handlers
        const items = faqContainer.querySelectorAll('.accordion-item');
        items.forEach(item => {
          const header = item.querySelector('.accordion-header');
          header.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close other items
            items.forEach(i => i.classList.remove('active'));
            
            // Toggle clicked
            if (!isActive) {
              item.classList.add('active');
            }
          });
        });

      } catch (e) {
        console.error(e);
      }
    }

  } catch (e) {
    console.error('Error fetching service detail', e);
  }
}

function setTextContent(id, text) {
  const node = document.getElementById(id);
  if (node && text) node.innerText = text;
}
