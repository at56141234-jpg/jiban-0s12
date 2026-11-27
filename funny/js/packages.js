/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Packages Page Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

export async function loadPackagesPage() {
  try {
    const pages = await fetchSection('pages');
    if (pages) {
      const overline = document.querySelector('.page-hero .overline');
      const title = document.querySelector('.page-hero h1');
      const desc = document.querySelector('.page-hero p');
      if (overline && pages.packages_hero_overline) overline.innerText = pages.packages_hero_overline;
      if (title && pages.packages_hero_title) title.innerText = pages.packages_hero_title;
      if (desc && pages.packages_hero_desc) desc.innerText = pages.packages_hero_desc;
    }

    const packages = await fetchSection('packages');
    const addons = await fetchSection('package_addons');
    
    // 1. Render Packages
    const container = document.getElementById('packages-list-container');
    if (container && packages && packages.length > 0) {
      container.innerHTML = packages.filter(p => p.is_active).sort((a,b) => a.display_order - b.display_order).map((p, index) => `
        <div class="package-card ${p.is_recommended ? 'recommended' : ''} reveal" data-index="${index}">
          ${p.is_recommended ? '<div class="package-badge">Most Chosen</div>' : ''}
          <h3>${p.name}</h3>
          <p style="color: var(--lc-ink-muted); font-size: var(--text-sm); margin-bottom: 1.5rem;">${p.tagline}</p>
          <div class="package-price">
            <span class="amount">$${p.price.toLocaleString()}</span>
            <span class="period">/${p.price_period}</span>
          </div>
          
          <ul class="package-features">
            ${(p.features || []).map(f => `
              <li class="${f.included ? '' : 'disabled'}">
                <span class="check">${f.included ? '✓' : '—'}</span>
                ${f.text}
              </li>
            `).join('')}
          </ul>

          <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid rgba(107,63,160,0.06);">
            <p style="font-size: var(--text-xs); color: var(--lc-plum); font-weight: 500; margin-bottom: 0.5rem; letter-spacing: 0.05em; text-transform: uppercase;">Deliverables:</p>
            <ul style="list-style: none; padding: 0; font-size: var(--text-sm); color: var(--lc-ink-muted);">
              ${(p.deliverables || []).map(d => `<li style="margin-bottom: 0.25rem;">• ${d}</li>`).join('')}
            </ul>
          </div>
          <div style="margin-top: 1rem;">
            <p style="font-size: var(--text-sm);"><span style="color:var(--lc-plum); font-weight:500;">Timeline:</span> ${p.timeline}</p>
          </div>

          <button class="btn ${p.is_recommended ? 'btn-primary' : 'btn-secondary'} select-package-btn" data-id="${p.id}" data-price="${p.price}" data-name="${p.name}" style="width: 100%; margin-top: 1.5rem;">Begin Collaboration <span class="btn-arrow">→</span></button>
        </div>
      `).join('');
    }

    // 2. Render Add-ons
    const addonsContainer = document.getElementById('addons-list-container');
    if (addonsContainer && addons && addons.length > 0) {
      addonsContainer.innerHTML = addons.filter(a => a.is_active).sort((a,b) => a.display_order - b.display_order).map((addon, index) => `
        <label class="addon-row reveal" style="animation-delay: ${index * 0.1}s">
          <input type="checkbox" class="addon-checkbox" data-price="${addon.price}">
          <div>
            <div style="font-weight: 500;">${addon.name}</div>
            <div style="font-size: var(--text-xs); color: var(--lc-ink-muted);">${addon.description}</div>
          </div>
          <div style="font-weight: 500; color: var(--lc-plum);">+$${addon.price.toLocaleString()}</div>
        </label>
      `).join('');
    }

    // 3. Calculator Logic
    let basePrice = 0;
    let addonsTotal = 0;
    
    const packageNameNode = document.getElementById('calc-package-name');
    const addonsCountNode = document.getElementById('calc-addons-count');
    const totalPriceNode = document.getElementById('calc-total-price');
    
    // Create a dummy object for GSAP to tween the price
    const priceCounter = { value: 0 };

    function updateCalculator() {
      if (totalPriceNode) {
        const targetValue = basePrice + addonsTotal;
        gsap.to(priceCounter, {
          value: targetValue,
          duration: 0.8,
          ease: "power3.out",
          onUpdate: () => {
            totalPriceNode.innerText = `$${Math.round(priceCounter.value).toLocaleString()}`;
          }
        });
      }
    }

    // Bind package buttons
    document.querySelectorAll('.select-package-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.package-card').forEach(c => c.style.borderColor = 'rgba(107,63,160,0.06)');
        btn.closest('.package-card').style.borderColor = 'var(--lc-plum)';
        
        basePrice = parseInt(btn.getAttribute('data-price'));
        if (packageNameNode) packageNameNode.innerText = btn.getAttribute('data-name');
        updateCalculator();
        
        // Scroll to calculator
        document.querySelector('.calculator-widget').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    // Bind addons checkboxes
    document.querySelectorAll('.addon-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        const row = cb.closest('.addon-row');
        if (cb.checked) {
          row.classList.add('selected');
          addonsTotal += parseInt(cb.getAttribute('data-price'));
        } else {
          row.classList.remove('selected');
          addonsTotal -= parseInt(cb.getAttribute('data-price'));
        }
        
        const checkedCount = document.querySelectorAll('.addon-checkbox:checked').length;
        if (addonsCountNode) addonsCountNode.innerText = `${checkedCount} Selected`;
        updateCalculator();
      });
    });

    // Select recommended by default if exists
    const recBtn = document.querySelector('.package-card.recommended .select-package-btn');
    if (recBtn) recBtn.click();

    // Bind calc submit button
    const calcSubmitBtn = document.getElementById('calc-submit-btn');
    if (calcSubmitBtn) {
      calcSubmitBtn.addEventListener('click', () => {
        const pkgName = packageNameNode ? packageNameNode.innerText : '';
        const addons = Array.from(document.querySelectorAll('.addon-checkbox:checked')).map(cb => {
          return cb.closest('.addon-row').querySelector('div > div:first-child').innerText;
        });
        const params = new URLSearchParams();
        if (pkgName && pkgName !== 'None') params.append('package', pkgName);
        if (addons.length > 0) params.append('addons', addons.join(','));
        
        window.location.href = `./inquiry.html?${params.toString()}`;
      });
    }

  } catch (e) {
    console.error('Failed to load packages', e);
  }
}

// Real-time Sync Listeners
window.addEventListener('realtime_packages', () => loadPackagesData());

