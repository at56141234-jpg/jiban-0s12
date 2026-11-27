/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Page Transition Router (Elegant Fade)
   ═══════════════════════════════════════════════════════════════ */

export function initRouter() {
  const overlay = document.createElement('div');
  overlay.id = 'lc-fade-overlay';
  
  overlay.innerHTML = `
    <div class="fade-logo">
      <svg width="64" height="64" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="45" fill="none" stroke="var(--lc-rose)" stroke-width="1.5" />
        <text x="50" y="58" font-family="var(--font-display)" font-size="28" font-weight="400" fill="var(--lc-magenta)" text-anchor="middle">LC</text>
      </svg>
    </div>
  `;

  const styles = `
    #lc-fade-overlay {
      position: fixed; inset: 0; z-index: 99999;
      background: var(--lc-surface);
      display: flex; align-items: center; justify-content: center;
      pointer-events: none; opacity: 1;
      transition: opacity 0.8s var(--ease-in-out-soft);
    }
    .fade-logo {
      opacity: 1; transform: scale(1);
      transition: opacity 0.6s ease, transform 0.8s var(--ease-out-expo);
    }
    
    .page-wrapper {
      transition: opacity 0.6s var(--ease-out-expo), transform 0.8s var(--ease-out-expo);
      opacity: 1; transform: translateY(0);
    }
    .page-exit { opacity: 0; transform: translateY(-20px); }
    .page-enter { opacity: 0; transform: translateY(20px); }
  `;

  const styleSheet = document.createElement('style');
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
  document.body.appendChild(overlay);

  const wrapper = document.querySelector('.page-wrapper');
  const logo = overlay.querySelector('.fade-logo');

  const executeEntrance = () => {
    if (wrapper) wrapper.classList.add('page-enter');

    setTimeout(() => {
      overlay.style.opacity = '0';
      logo.style.opacity = '0';
      logo.style.transform = 'scale(0.9)';
      
      if (wrapper) {
        wrapper.classList.remove('page-enter');
        // NOTE: Do NOT add .revealed here — let ScrollTrigger handle it per-element
      }
    }, 400); // Give a moment for the user to see the logo
  };

  executeEntrance();

  document.addEventListener('click', (e) => {
    const targetLink = e.target.closest('a');
    if (!targetLink) return;

    const href = targetLink.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || targetLink.getAttribute('target') === '_blank' || targetLink.hasAttribute('download')) return;

    const linkUrl = new URL(href, window.location.href);
    if (linkUrl.origin !== window.location.origin) return;

    e.preventDefault();

    overlay.style.opacity = '1';
    logo.style.opacity = '1';
    logo.style.transform = 'scale(1)';

    if (wrapper) wrapper.classList.add('page-exit');

    setTimeout(() => {
      window.location.href = href;
    }, 800);
  });
}
