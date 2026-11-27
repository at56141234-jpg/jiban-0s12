/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — GSAP & ScrollTrigger Setup (Premium Elegant)
   ═══════════════════════════════════════════════════════════════ */

export function initScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // ── HERO ENTRANCE (Slow, elegant) ──
  const heroTL = gsap.timeline({ delay: 0.8 }); // Wait for router fade
  
  heroTL.to('#hero-overline-node', { opacity: 1, y: 0, duration: 1, ease: 'power2.out' });

  const headline = document.getElementById('hero-headline-node');
  if (headline) {
    const text = headline.innerHTML; // It contains <span> tags now
    // We will just do a simple opacity/y fade for the whole block to not break the spans
    gsap.set(headline, { opacity: 0, y: 30 });
    heroTL.to(headline, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }, '-=0.6');
  }

  heroTL.to(['#hero-subheadline-node', '#hero-cta-node', '#hero-scroll-container'], {
    opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: 'power2.out'
  }, '-=0.8');

  // ── STATS COUNT-UP (Smooth) ──
  const stats = [{ id: 'stat-projects', endVal: 120 }, { id: 'stat-clients', endVal: 45 }, { id: 'stat-years', endVal: 15 }];
  stats.forEach(stat => {
    const el = document.getElementById(stat.id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: () => {
        let count = 0;
        const timer = setInterval(() => {
          count += stat.endVal / 60;
          if (count >= stat.endVal) { el.innerText = `${stat.endVal}+`; clearInterval(timer); } 
          else { el.innerText = `${Math.floor(count)}+`; }
        }, 30);
      }
    });
  });

  // ── SERVICES CARDS REVEAL (Grid-based, no more horizontal scroll) ──
  // Support both .service-card (CSS class) and .service-panel (rendered by homepage.js)
  const serviceCards = document.querySelectorAll('.service-card, .service-panel');
  if (serviceCards.length > 0) {
    gsap.set(serviceCards, { opacity: 0, y: 30 });
    ScrollTrigger.create({
      trigger: '#pinned-services-section',
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.to(serviceCards, {
          opacity: 1, y: 0, stagger: 0.1, duration: 0.8, ease: 'power2.out'
        });
      }
    });
  }

  // ── CEO BELIEFS (Elegant reveal) ──
  document.querySelectorAll('.ceo-belief').forEach(belief => {
    ScrollTrigger.create({ trigger: belief, start: 'top 85%', once: true, onEnter: () => belief.classList.add('visible') });
  });

  // ── SIGNATURE WRITING ANIMATION (Word-by-word handwriting effect) ──
  const sigChars = document.querySelectorAll('.sig-char');
  if (sigChars.length > 0) {
    ScrollTrigger.create({
      trigger: '#signature-section',
      start: 'top 70%',
      once: true,
      onEnter: () => {
        sigChars.forEach((char, i) => {
          setTimeout(() => {
            char.classList.add('visible');
          }, i * 25); // Fast character-by-character reveal
        });

        // Show signature name after all chars
        const sigName = document.getElementById('signature-name');
        if (sigName) {
          setTimeout(() => {
            sigName.classList.add('visible');
          }, sigChars.length * 25 + 300);
        }
      }
    });
  }

  // ── TEAM CARDS REVEAL ──
  const teamCards = document.querySelectorAll('.team-card');
  if (teamCards.length > 0) {
    gsap.set(teamCards, { opacity: 0, y: 30 });
    ScrollTrigger.create({
      trigger: '#team-portraits-container',
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(teamCards, {
          opacity: 1, y: 0, stagger: 0.1, duration: 0.8, ease: 'power2.out'
        });
      }
    });
  }

  // ── PORTFOLIO ITEMS REVEAL ──
  const portfolioItems = document.querySelectorAll('.portfolio-teaser-item');
  if (portfolioItems.length > 0) {
    gsap.set(portfolioItems, { opacity: 0, y: 30 });
    ScrollTrigger.create({
      trigger: '#portfolio-teaser-container',
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(portfolioItems, {
          opacity: 1, y: 0, stagger: 0.1, duration: 0.8, ease: 'power2.out'
        });
      }
    });
  }
  // ── WORD HIGHLIGHTING ANIMATION ──
  const highlightBlocks = document.querySelectorAll('.word-highlight-block');
  highlightBlocks.forEach(block => {
    if (!block.classList.contains('split-done')) {
      const text = block.innerText;
      const words = text.split(' ');
      block.innerHTML = '';
      words.forEach(word => {
        const span = document.createElement('span');
        span.className = 'highlight-word';
        span.innerText = word + ' ';
        block.appendChild(span);
      });
      block.classList.add('split-done');
    }

    const words = block.querySelectorAll('.highlight-word');
    ScrollTrigger.create({
      trigger: block,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        words.forEach((w, i) => {
          setTimeout(() => {
            w.classList.add('highlighted');
          }, i * 150); // Stagger by 150ms
        });
      }
    });
  });

  // ── GENERAL REVEALS ──
  document.querySelectorAll('.reveal').forEach(el => {
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => el.classList.add('revealed') });
  });
}
