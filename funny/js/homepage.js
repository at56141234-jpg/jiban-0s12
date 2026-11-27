/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Homepage Data Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

function setTextContent(id, text) {
  const node = document.getElementById(id);
  if (node && text) {
    if (text.includes('<span') || text.includes('<br>')) {
      node.innerHTML = text;
    } else {
      node.innerText = text;
    }
  }
}

export async function loadHomepageData() {
  try {
    // Batch ALL fetches in parallel for maximum speed
    const [
      home, ceo, team, portfolio, packages, servicesList, testimonials
    ] = await Promise.all([
      fetchSection('home'),
      fetchSection('ceo'),
      fetchSection('team_members'),
      fetchSection('portfolio_projects'),
      fetchSection('packages'),
      fetchSection('services'),
      fetchSection('testimonials')
    ]);
    
    // 1. Hero Section
    setTextContent('hero-overline-node', home.hero_overline);
    setTextContent('hero-headline-node', home.hero_headline);
    setTextContent('hero-subheadline-node', home.hero_subheadline);
    
    const btn1 = document.getElementById('hero-cta-btn1-node');
    if (btn1 && home.hero_btn1_text) {
      btn1.innerHTML = `${home.hero_btn1_text} <span class="btn-arrow">→</span>`;
      if (home.hero_btn1_link) btn1.href = home.hero_btn1_link;
    }
    const btn2 = document.getElementById('hero-cta-btn2-node');
    if (btn2 && home.hero_btn2_text) {
      btn2.innerText = home.hero_btn2_text;
      if (home.hero_btn2_link) btn2.href = home.hero_btn2_link;
    }
    setTextContent('hero-scroll-label-node', home.hero_scroll_label);

    // 2. Trust Stats
    document.querySelectorAll('.trust-stat').forEach((node, i) => {
      const idx = i + 1;
      const valueNode = node.querySelector('.trust-stat-value');
      const labelNode = node.querySelector('.trust-stat-label');
      if (valueNode && home[`stat${idx}_value`]) valueNode.innerText = home[`stat${idx}_value`] + home[`stat${idx}_suffix`];
      if (labelNode && home[`stat${idx}_label`]) labelNode.innerText = home[`stat${idx}_label`];
    });

    // 3. Marquee Items
    const marqueeContainer = document.getElementById('client-marquee-track');
    if (marqueeContainer && home.marquee_items && Array.isArray(home.marquee_items)) {
      marqueeContainer.innerHTML = home.marquee_items.map(item => `
        <span class="marquee-promo-text">${item}</span>
      `).join('');
      marqueeContainer.innerHTML += marqueeContainer.innerHTML;
    }

    // 4. Section Headers
    setTextContent('services-overline-node', home.services_overline);
    setTextContent('services-title-node', home.services_title);
    setTextContent('services-desc-node', home.services_desc);
    
    setTextContent('team-overline-node', home.team_overline);
    setTextContent('team-title-node', home.team_title);
    setTextContent('team-desc-node', home.team_desc);
    
    const teamBtn = document.getElementById('team-btn-node');
    if (teamBtn) teamBtn.innerText = home.team_btn_text;

    setTextContent('portfolio-overline-node', home.portfolio_overline);
    setTextContent('portfolio-title-node', home.portfolio_title);
    setTextContent('portfolio-desc-node', home.portfolio_desc);
    
    const portBtn = document.getElementById('portfolio-btn-node');
    if (portBtn && home.portfolio_btn_text) portBtn.innerHTML = `${home.portfolio_btn_text} <span class="btn-arrow">→</span>`;

    setTextContent('packages-overline-node', home.packages_overline);
    setTextContent('packages-title-node', home.packages_title);
    setTextContent('packages-desc-node', home.packages_desc);
    
    const pkgBtn = document.getElementById('packages-btn-node');
    if (pkgBtn) pkgBtn.innerText = home.packages_btn_text;

    setTextContent('cta-headline-node', home.cta_headline);
    setTextContent('cta-subline-node', home.cta_subline);
    const ctaBtn = document.getElementById('cta-btn-node');
    if (ctaBtn && home.cta_btn_text) ctaBtn.innerHTML = `${home.cta_btn_text} <span class="btn-arrow">→</span>`;

    // 5. Signature Lines
    const signatureContainer = document.getElementById('signature-lines-container');
    if (signatureContainer && home.signature_lines) {
      signatureContainer.innerHTML = home.signature_lines.map(line => `
        <div class="signature-line">
          ${line.split('').map(char => `<span class="sig-char">${char === ' ' ? '&nbsp;' : char}</span>`).join('')}
        </div>
      `).join('');
    }
    // Update signature name from CEO data
    const sigName = document.getElementById('signature-name');
    if (sigName && ceo && ceo.name) sigName.innerText = `— ${ceo.name}`;

    // 6. CEO Data
    if (ceo && (ceo.id || ceo.name)) {
      const ceoImg = document.getElementById('ceo-spotlight-image');
      if (ceoImg && ceo.image_url) ceoImg.src = ceo.image_url;
      
      setTextContent('ceo-spotlight-name', ceo.name);
      setTextContent('ceo-spotlight-title', ceo.title);
      setTextContent('ceo-spotlight-bio', ceo.bio_paragraph_1);
      
      const beliefsContainer = document.getElementById('ceo-beliefs-container');
      if (beliefsContainer && ceo.belief_statements) {
        const beliefs = Array.isArray(ceo.belief_statements)
          ? ceo.belief_statements
          : (typeof ceo.belief_statements === 'string' ? JSON.parse(ceo.belief_statements) : []);
        beliefsContainer.innerHTML = beliefs.map(b => `
          <div class="ceo-belief">✶ ${b}</div>
        `).join('');
      }

      const ceoBtn = document.getElementById('ceo-btn-node');
      if (ceoBtn) ceoBtn.innerText = home.ceo_btn_text || 'Read the Full Story';
    }

    // 7. Team Teaser — with premium animated cards
    if (team && team.length > 0) {
      const featuredTeam = team.filter(t => t.is_active && t.is_featured).sort((a,b) => a.display_order - b.display_order).slice(0, 3);
      const displayTeam = featuredTeam.length > 0 ? featuredTeam : team.filter(t => t.is_active).sort((a,b) => a.display_order - b.display_order).slice(0, 3);
      const teamGrid = document.getElementById('team-portraits-container');
      if (teamGrid) {
        teamGrid.innerHTML = displayTeam.map((member, i) => `
          <div class="team-card team-card-animated" style="--card-delay: ${i * 120}ms">
            <div class="team-card-image-wrap">
              <img src="${member.image_url}" alt="${member.name}" loading="lazy">
              <div class="team-card-shine"></div>
              <div class="team-card-overlay">
                <p class="team-card-bio">${member.bio || ''}</p>
              </div>
            </div>
            <div class="team-card-info">
              <h4 class="team-card-name">${member.name}</h4>
              <p class="team-card-role">${member.role}</p>
              <div class="team-card-line"></div>
            </div>
          </div>
        `).join('');
      }
    }

    // 8. Portfolio Teaser
    if (portfolio && portfolio.length > 0) {
      const featuredProjects = portfolio.filter(p => p.is_published && p.is_featured).sort((a,b) => a.display_order - b.display_order).slice(0, 4);
      const portGrid = document.getElementById('portfolio-teaser-container');
      if (portGrid && featuredProjects.length > 0) {
        portGrid.innerHTML = featuredProjects.map(p => `
          <a href="./portfolio.html" class="portfolio-teaser-item reveal" data-cursor-text="View">
            <div class="portfolio-teaser-img-wrapper">
              <img src="${p.thumbnail_url}" alt="${p.title}" loading="lazy">
            </div>
            <div class="portfolio-teaser-info">
              <span class="portfolio-teaser-tag">${p.category_tag}</span>
              <h3 class="portfolio-teaser-title">${p.title}</h3>
            </div>
          </a>
        `).join('');
      }
    }

    // 9. Packages Teaser
    if (packages && packages.length > 0) {
      const pkgs = packages.filter(p => p.is_active).sort((a,b) => a.display_order - b.display_order).slice(0, 3);
      const pkgGrid = document.getElementById('packages-preview-container');
      if (pkgGrid) {
        pkgGrid.innerHTML = pkgs.map(p => `
          <div class="package-card ${p.is_recommended ? 'recommended' : ''} reveal">
            ${p.is_recommended ? '<div class="package-badge">Most Chosen</div>' : ''}
            <h3>${p.name}</h3>
            <p style="color: var(--lc-ink-muted); font-size: var(--text-sm); margin-bottom: 1.5rem;">${p.tagline}</p>
            <div class="package-price">
              <span class="amount">$${p.price.toLocaleString()}</span>
              <span class="period">/${p.price_period}</span>
            </div>
            <ul class="package-features">
              ${(p.features || []).slice(0, 3).map(f => `
                <li class="${f.included ? '' : 'disabled'}">
                  <span class="check">${f.included ? '✓' : '—'}</span>
                  ${f.text}
                </li>
              `).join('')}
            </ul>
          </div>
        `).join('');
      }
    }

    // 10. Services Load
    const container = document.getElementById('services-horizontal-track');
    if (container && servicesList && servicesList.length > 0) {
      container.innerHTML = '';
      servicesList.filter(s => s.is_active).sort((a,b) => a.display_order - b.display_order).forEach((service, idx) => {
        const div = document.createElement('div');
        div.className = 'service-card';
        div.innerHTML = `
          <span class="service-card-number">0${idx + 1}</span>
          <div class="service-card-icon">${['✧', '✦', '✷'][idx % 3]}</div>
          <h3 class="service-card-name">${service.name}</h3>
          <span class="service-card-tagline">${service.tagline || ''}</span>
          <p class="service-card-description">${service.description}</p>
          <a href="./service-detail.html?service=${service.slug}" class="service-card-link">
            Explore Strategy <span class="btn-arrow">→</span>
          </a>
        `;
        container.appendChild(div);
      });
    }

    // 11. Featured Review
    const reviewContainer = document.getElementById('featured-review-container');
    if (reviewContainer && testimonials && testimonials.length > 0) {
      const review = testimonials.find(t => t.is_featured && t.is_published) || testimonials[0];
      const stars = review.rating || 5;
      reviewContainer.innerHTML = `
        <div class="review-card-featured reveal">
          <div class="review-stars">
            ${'<span class="star-filled">★</span>'.repeat(stars)}${'<span class="star-empty">★</span>'.repeat(5 - stars)}
          </div>
          <p class="review-quote">"${review.content}"</p>
          <div class="review-author-row">
            <img class="review-author-photo" src="${review.client_photo}" alt="${review.client_name}">
            <div class="review-author-info">
              <div class="review-author-name">${review.client_name}</div>
              <div class="review-author-role">${review.role}, ${review.company}</div>
            </div>
          </div>
          ${review.result_metric ? `
          <div class="review-metric">
            <span class="review-metric-value">${review.result_metric}</span>
            <span class="review-metric-label">${review.result_label}</span>
          </div>
          ` : ''}
        </div>
      `;
    }

  } catch (e) {
    console.error('Failed to load homepage data:', e);
  }
}

// Real-time Sync Listeners
window.addEventListener('realtime_home', () => loadHomepageData());
window.addEventListener('realtime_ceo', () => loadHomepageData());
window.addEventListener('realtime_team_members', () => loadHomepageData());
window.addEventListener('realtime_portfolio_projects', () => loadHomepageData());
window.addEventListener('realtime_packages', () => loadHomepageData());
window.addEventListener('realtime_services', () => loadHomepageData());
window.addEventListener('realtime_testimonials', () => loadHomepageData());

