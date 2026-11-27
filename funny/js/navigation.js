/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Navigation UI Logic
   ═══════════════════════════════════════════════════════════════ */

export function initNavigation() {
  const nav = document.querySelector('.nav');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  // Scroll detection to toggle glass morphism header styling
  const handleScroll = () => {
    if (window.scrollY > 80) {
      nav.classList.add('scrolled');
      // If hero mode is active, remove it on scroll
      if (nav.classList.contains('hero-mode')) {
        nav.dataset.wasHero = 'true';
        nav.classList.remove('hero-mode');
      }
    } else {
      nav.classList.remove('scrolled');
      if (nav.dataset.wasHero === 'true') {
        nav.classList.add('hero-mode');
      }
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Initial check

  // Mobile menu toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      
      // Prevent body scrolling when menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
      
      // If menu is open, handle mobile menu links entrance animation
      const links = mobileMenu.querySelectorAll('.mobile-menu-link');
      if (isOpen) {
        links.forEach((link, index) => {
          link.style.opacity = '1';
          link.style.transform = 'translateY(0)';
          link.style.transition = `all 0.6s var(--ease-out-expo) ${0.1 + index * 0.08}s`;
        });
      } else {
        links.forEach(link => {
          link.style.opacity = '0';
          link.style.transform = 'translateY(30px)';
          link.style.transition = 'none';
        });
      }
    });

    // Close mobile menu on clicking any navigation link
    mobileMenu.addEventListener('click', (e) => {
      if (e.target.closest('.mobile-menu-link')) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  // Active Navigation link highlighter
  const highlightActiveLink = () => {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link, .mobile-menu-link');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;
      
      // Match path exactly or check subpath for dynamic directories
      const linkPath = new URL(href, window.location.origin).pathname;
      if (currentPath === linkPath || (currentPath.startsWith(linkPath) && linkPath !== '/')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  };

  highlightActiveLink();
}
