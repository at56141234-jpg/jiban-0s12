/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Inquiry Page Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection, insertRecord } from './supabase.js';

export async function loadInquiryPage() {
  try {
    const pages = await fetchSection('pages');
    if (pages) {
      const overline = document.querySelector('.page-hero .overline');
      const title = document.querySelector('.page-hero h1');
      const desc = document.querySelector('.page-hero p');
      if (overline && pages.inquiry_hero_overline) overline.innerText = pages.inquiry_hero_overline;
      if (title && pages.inquiry_hero_title) title.innerText = pages.inquiry_hero_title;
      if (desc && pages.inquiry_hero_desc) desc.innerText = pages.inquiry_hero_desc;
    }

    const services = await fetchSection('services');
    const packages = await fetchSection('packages');
    const addons = await fetchSection('package_addons');
    
    // Populate Services Checkboxes
    const servicesContainer = document.getElementById('inquiry-services-checkboxes');
    if (servicesContainer && services && services.length > 0) {
      servicesContainer.innerHTML = services.filter(s => s.is_active).sort((a,b) => a.display_order - b.display_order).map(s => `
        <label class="checkbox-card cursor-pointer">
          <input type="checkbox" name="services[]" value="${s.name}">
          <span>${s.name}</span>
        </label>
      `).join('');
    }

    // Populate Packages Radios
    const packagesContainer = document.getElementById('inquiry-packages-radios');
    if (packagesContainer && packages && packages.length > 0) {
      packagesContainer.innerHTML = packages.filter(p => p.is_active).sort((a,b) => a.display_order - b.display_order).map(p => `
        <label class="checkbox-card cursor-pointer" style="flex-direction: column; align-items: flex-start; gap: 0.25rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <input type="radio" name="package" value="${p.name}" required ${p.is_recommended ? 'checked' : ''} style="accent-color: var(--lc-plum);">
            <span style="font-weight: 500;">${p.name}</span>
          </div>
          <span style="font-size: var(--text-xs); color: var(--lc-ink-muted); padding-left: 1.5rem;">~$${p.price.toLocaleString()}</span>
        </label>
      `).join('');
    }

    // Populate Add-ons Checkboxes
    const addonsContainer = document.getElementById('inquiry-addons-checkboxes');
    if (addonsContainer && addons && addons.length > 0) {
      addonsContainer.innerHTML = addons.filter(a => a.is_active).sort((a,b) => a.display_order - b.display_order).map(a => `
        <label class="checkbox-card cursor-pointer">
          <input type="checkbox" name="addons[]" value="${a.name}">
          <span>${a.name}</span>
        </label>
      `).join('');
    }

    // Checkbox styling toggle logic
    document.querySelectorAll('.checkbox-card input[type="checkbox"], .checkbox-card input[type="radio"]').forEach(input => {
      input.addEventListener('change', (e) => {
        if (input.type === 'radio') {
          // unselect all radios in same group
          document.querySelectorAll(`input[name="${input.name}"]`).forEach(radio => {
            radio.closest('.checkbox-card').classList.remove('selected');
          });
        }
        
        if (input.checked) {
          input.closest('.checkbox-card').classList.add('selected');
        } else {
          input.closest('.checkbox-card').classList.remove('selected');
        }
      });
      // Initial state
      if (input.checked) input.closest('.checkbox-card').classList.add('selected');
    });

    // Multi-step Form Logic
    let currentStep = 1;
    const totalSteps = 5;

    function showStep(step) {
      document.querySelectorAll('.inquiry-step-panel').forEach(p => p.classList.remove('active'));
      document.getElementById(`panel-step-${step}`).classList.add('active');

      document.querySelectorAll('.inquiry-step').forEach(s => {
        const sNum = parseInt(s.querySelector('.inquiry-step-number').innerText);
        if (sNum === step) s.classList.add('active');
        else if (sNum < step) {
          s.classList.add('active');
          s.style.opacity = '0.5';
        } else {
          s.classList.remove('active');
          s.style.opacity = '1';
        }
      });
    }

    document.querySelectorAll('.next-step-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Simple validation check before proceeding
        const currentPanel = document.getElementById(`panel-step-${currentStep}`);
        const requiredInputs = currentPanel.querySelectorAll('input[required], textarea[required], select[required]');
        let valid = true;
        
        requiredInputs.forEach(input => {
          if (!input.value.trim()) {
            valid = false;
            input.style.borderColor = 'var(--lc-blush)';
          } else {
            input.style.borderColor = '';
          }
        });

        if (valid && currentStep < totalSteps) {
          currentStep++;
          showStep(currentStep);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (!valid) {
          alert('Please fill out all required fields before proceeding.');
        }
      });
    });

    document.querySelectorAll('.prev-step-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (currentStep > 1) {
          currentStep--;
          showStep(currentStep);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    // Form Submission & Live Admin Sync
    const form = document.getElementById('lead-inquiry-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = 'Transmitting...';
        submitBtn.disabled = true;

        try {
          const formData = new FormData(form);
          const services = formData.getAll('services[]');
          const addons = formData.getAll('addons[]');
          
          const leadData = {
            name: formData.get('name'),
            company: formData.get('company'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            budget: formData.get('budget'),
            timeline: formData.get('timeline'),
            brief: formData.get('brief'),
            selected_package: formData.get('package'),
            services: services,
            addons: addons,
            status: 'new'
          };

          // Save to local JSON API which syncs to Admin
          await insertRecord('leads', leadData);

          // Show Success State
          const container = document.querySelector('.inquiry-container');
          container.innerHTML = `
            <div class="card reveal" style="text-align: center; padding: var(--space-3xl) var(--space-xl); border-color: var(--lc-plum); background: rgba(201,168,224,0.03);">
              <div style="font-size: 3rem; color: var(--lc-rose); margin-bottom: 1rem;">✧</div>
              <h2 style="margin-bottom: 1rem; font-size: 2.5rem;">Brief Transmitted</h2>
              <p style="color: var(--lc-ink-muted); font-size: 1.1rem; max-width: 500px; margin: 0 auto 2rem;">
                Your project parameters have been received by our studio. We will review the brief and an architect will be in touch within 24 hours to schedule our first alignment.
              </p>
              <a href="./index.html" class="btn btn-secondary">Return to Studio</a>
            </div>
          `;
          
          // Trigger reveal animation
          setTimeout(() => {
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
          }, 50);

        } catch (err) {
          console.error('Submission failed', err);
          alert('Transmission failed. Please try again or email us directly.');
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }
      });
    }

  } catch (e) {
    console.error('Failed to load inquiry page logic', e);
  }
}
