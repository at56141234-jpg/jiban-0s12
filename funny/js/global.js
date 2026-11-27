/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Global Data Injection (Header/Footer/SEO)
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

export async function loadGlobalData() {
  try {
    const global = await fetchSection('global');
    if (!global) return;

    // 1. Meta Description
    if (global.meta_description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = "description";
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = global.meta_description;
    }

    // 2. Footer Copyright & Texts
    const footerBottom = document.querySelector('.footer-bottom p');
    if (footerBottom && global.copyright_text) {
      footerBottom.innerText = global.copyright_text;
    }
    
    const setGlobalText = (id, text) => {
      const node = document.getElementById(id);
      if (node && text) node.innerText = text;
    };
    
    setGlobalText('footer-tagline-node', global.footer_tagline);
    setGlobalText('footer-description-node', global.footer_description);
    setGlobalText('footer-email-node', global.contact_email);
    setGlobalText('footer-phone-node', global.contact_phone);
    setGlobalText('footer-address-node', global.address);

    // 3. Social Links
    // In a full implementation, we'd target specific social link nodes.
    // Assuming we have them, we would inject global.social_instagram, etc.

    // 4. Update Meta Title based on current page
    const path = window.location.pathname;
    if (path.includes('about.html') && global.meta_title_about) document.title = global.meta_title_about;
    else if (path.includes('services.html') && global.meta_title_services) document.title = global.meta_title_services;
    else if (path.includes('portfolio.html') && global.meta_title_portfolio) document.title = global.meta_title_portfolio;
    else if (path.includes('reviews.html') && global.meta_title_reviews) document.title = global.meta_title_reviews;
    else if (path.includes('packages.html') && global.meta_title_packages) document.title = global.meta_title_packages;
    else if (path.includes('team.html') && global.meta_title_team) document.title = global.meta_title_team;
    else if (path.includes('inquiry.html') && global.meta_title_inquiry) document.title = global.meta_title_inquiry;
    else if ((path.endsWith('/') || path.includes('index.html')) && global.meta_title_home) document.title = global.meta_title_home;

  } catch (e) {
    console.error('Failed to load global data', e);
  }
}

// Auto-init on script load
document.addEventListener('DOMContentLoaded', loadGlobalData);
