/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Reviews Page Logic
   ═══════════════════════════════════════════════════════════════ */

import { fetchSection } from './supabase.js';

export async function loadReviewsPage() {
  try {
    const pages = await fetchSection('pages');
    if (pages) {
      const overline = document.querySelector('.page-hero .overline');
      const title = document.querySelector('.page-hero h1');
      const desc = document.querySelector('.page-hero p');
      if (overline && pages.reviews_hero_overline) overline.innerText = pages.reviews_hero_overline;
      if (title && pages.reviews_hero_title) title.innerText = pages.reviews_hero_title;
      if (desc && pages.reviews_hero_desc) desc.innerText = pages.reviews_hero_desc;
      
      const quoteTitle = document.querySelector('.section h2');
      if (quoteTitle && pages.reviews_cinematic_quote) quoteTitle.innerText = pages.reviews_cinematic_quote;
    }

    const testimonials = await fetchSection('testimonials');
    const container = document.getElementById('reviews-grid-container');
    
    if (container && testimonials && testimonials.length > 0) {
      container.innerHTML = testimonials.filter(t => t.is_published).sort((a,b) => a.display_order - b.display_order).map((review, index) => `
        <div class="review-card reveal" style="animation-delay: ${index * 0.1}s">
          <div class="review-card-header">
            <img src="${review.client_photo}" alt="${review.client_name}" class="review-card-avatar">
            <div>
              <div class="review-card-name">${review.client_name}</div>
              <div class="review-card-role">${review.role}${review.company ? `, ${review.company}` : ''}</div>
            </div>
          </div>
          <div class="review-card-rating">
            ${Array.from({length: 5}).map((_, i) => `<span style="color: ${i < review.rating ? 'var(--lc-sparkle)' : 'rgba(107,63,160,0.15)'}; font-size: 1.25rem;">★</span>`).join('')}
          </div>
          <p class="review-card-content">"${review.content}"</p>
          ${review.result_metric ? `
            <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(107,63,160,0.06);">
              <div style="font-family: var(--font-mono); font-size: 1.25rem; font-weight: 600; color: var(--lc-plum);">${review.result_metric}</div>
              <div style="font-size: var(--text-xs); color: var(--lc-ink-muted); text-transform: uppercase;">${review.result_label}</div>
            </div>
          ` : ''}
        </div>
      `).join('');
    }

    // Interactive Star Rating Logic for Form
    const stars = document.querySelectorAll('.rating-star-btn');
    const ratingInput = document.getElementById('review-rating-value');
    
    if (stars.length > 0 && ratingInput) {
      stars.forEach(star => {
        star.addEventListener('click', (e) => {
          const rating = parseInt(e.target.getAttribute('data-rating'));
          ratingInput.value = rating;
          
          stars.forEach(s => {
            if (parseInt(s.getAttribute('data-rating')) <= rating) {
              s.classList.add('active');
            } else {
              s.classList.remove('active');
            }
          });
        });
      });
    }

    // Audio Testimonial Play Logic
    const playBtn = document.getElementById('play-statement-btn');
    const audioEl = document.getElementById('testimonial-audio');
    
    if (playBtn && audioEl) {
      playBtn.addEventListener('click', () => {
        if (audioEl.paused) {
          audioEl.play();
          playBtn.innerText = 'Pause Statement ❚❚';
        } else {
          audioEl.pause();
          playBtn.innerText = 'Play Statement ▻';
        }
      });
      
      audioEl.addEventListener('ended', () => {
        playBtn.innerText = 'Play Statement ▻';
      });
    }

  } catch (e) {
    console.error('Failed to load reviews', e);
  }
}

// Real-time Sync Listeners
window.addEventListener('realtime_testimonials', () => loadReviewsData());

