/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Elegant Custom Cursor
   ═══════════════════════════════════════════════════════════════ */

export function initCustomCursor() {
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;

  const dot = document.createElement('div');
  const ring = document.createElement('div');

  dot.id = 'lc-cursor-dot';
  ring.id = 'lc-cursor-ring';

  const styles = `
    #lc-cursor-dot, #lc-cursor-ring {
      position: fixed; top: 0; left: 0; pointer-events: none; z-index: var(--z-cursor);
      border-radius: 50%; transform: translate(-50%, -50%);
    }
    #lc-cursor-dot {
      width: 6px; height: 6px; background-color: var(--lc-magenta);
      transition: width 0.2s, height 0.2s, opacity 0.2s;
    }
    #lc-cursor-ring {
      width: 40px; height: 40px; border: 1.5px solid rgba(244, 172, 183, 0.6);
      transition: width 0.4s var(--ease-out-expo), height 0.4s var(--ease-out-expo), background-color 0.4s;
      display: flex; align-items: center; justify-content: center;
      font-family: var(--font-mono); font-size: 8px; color: var(--lc-magenta); text-transform: uppercase; letter-spacing: 0.1em;
    }
  `;

  const styleSheet = document.createElement('style');
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
  document.body.appendChild(dot);
  document.body.appendChild(ring);

  let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
  });

  const render = () => {
    ringX += (mouseX - ringX) * 0.15; // Smooth trailing
    ringY += (mouseY - ringY) * 0.15;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  window.addEventListener('mousedown', () => {
    dot.style.width = '4px'; dot.style.height = '4px';
    ring.style.width = '30px'; ring.style.height = '30px';
  });

  window.addEventListener('mouseup', () => {
    dot.style.width = '6px'; dot.style.height = '6px';
    ring.style.width = '40px'; ring.style.height = '40px';
  });

  // Use Event Delegation instead of MutationObserver to save CPU
  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest('a, button, .interactive, input');
    if (el) {
      dot.style.opacity = '0';
      ring.style.width = '64px'; ring.style.height = '64px';
      ring.style.backgroundColor = 'rgba(250, 249, 246, 0.8)';
      ring.style.borderColor = 'var(--lc-rose)';
      const text = el.getAttribute('data-cursor-text');
      if (text) ring.innerText = text;
    }
  });

  document.addEventListener('mouseout', (e) => {
    const el = e.target.closest('a, button, .interactive, input');
    if (el) {
      dot.style.opacity = '1';
      ring.style.width = '40px'; ring.style.height = '40px';
      ring.style.backgroundColor = 'transparent';
      ring.style.borderColor = 'rgba(244, 172, 183, 0.6)';
      ring.innerText = '';
    }
  });
}
