/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Cinematic Film Grain
   ═══════════════════════════════════════════════════════════════ */

export function initFilmGrain() {
  const grainDiv = document.createElement('div');
  grainDiv.id = 'lc-film-grain';

  const svgNoise = `
    <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
      <filter id="noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.1 0"/>
      </filter>
      <rect width="100%" height="100%" filter="url(%23noise)"/>
    </svg>
  `;
  
  const encoded = btoa(svgNoise.trim());

  const styles = `
    #lc-film-grain {
      position: fixed; top: -100%; left: -100%; width: 300vw; height: 300vh;
      z-index: var(--z-grain); pointer-events: none;
      opacity: 0.03; mix-blend-mode: overlay;
      background-image: url("data:image/svg+xml;base64,${encoded}");
      animation: grain-animation 0.8s steps(4) infinite;
      will-change: transform;
    }
    @keyframes grain-animation {
      0%, 100% { transform: translate(0, 0); }
      25% { transform: translate(10%, 10%); }
      50% { transform: translate(-10%, 5%); }
      75% { transform: translate(5%, -10%); }
    }
  `;

  const styleSheet = document.createElement('style');
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
  document.body.appendChild(grainDiv);
}
