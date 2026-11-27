/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Shared Admin Layout Helper (v3)
   Auto-injects sidebar, topbar, checks auth, and handles logout.
   ═══════════════════════════════════════════════════════════════ */

import { mockAuth, supabase } from '../js/supabase.js';

export async function checkAuthAndInjectLayout(pageTitle) {
  const session = await mockAuth.getSession();
  if (!session) {
    window.location.href = './login.html';
    return false;
  }
  injectLayoutHTML(pageTitle);
  return true;
}

function injectLayoutHTML(pageTitle) {
  const originalContent = document.body.innerHTML;

  document.body.innerHTML = `
    <div class="toast-container" id="toast-container"></div>
    <div class="modal-overlay" id="sidebar-overlay" style="z-index: 40; background: rgba(0,0,0,0.5);"></div>
    <div class="admin-layout" id="admin-main-layout">
      <!-- Sidebar -->
      <aside class="admin-sidebar" id="admin-sidebar">
        <div class="admin-sidebar-header">
          <div class="admin-logo">LightCraft OS</div>
        </div>

        <nav class="admin-nav">
          <a href="./index.html" class="admin-nav-item" id="nav-dash">
            <span class="admin-nav-icon">⎔</span> Dashboard
          </a>
          <a href="./crm.html" class="admin-nav-item" id="nav-crm">
            <span class="admin-nav-icon">⎗</span> CRM Leads
          </a>
          <a href="./content.html" class="admin-nav-item" id="nav-cms">
            <span class="admin-nav-icon">⌬</span> CMS Content
          </a>
          <a href="./live-editor.html" class="admin-nav-item" id="nav-live">
            <span class="admin-nav-icon">⎈</span> Live Editor
          </a>
          <a href="./media.html" class="admin-nav-item" id="nav-media">
            <span class="admin-nav-icon">⌺</span> Media Library
          </a>
          <a href="./finance.html" class="admin-nav-item" id="nav-finance">
            <span class="admin-nav-icon">⌸</span> Finance Ledger
          </a>
        </nav>

        <div style="padding: 1.5rem; border-top: 1px solid var(--cms-border);">
          <div class="sync-status" style="margin-bottom: 1rem;">
            <div class="sync-dot" style="${!supabase ? 'background-color: var(--cms-danger); box-shadow: 0 0 8px var(--cms-danger);' : ''}"></div>
            ${supabase ? 'Supabase Connected' : 'Local Fallback'}
          </div>
          <button class="btn btn-ghost" id="admin-logout-btn" style="width: 100%; justify-content: flex-start; color: var(--cms-danger);">
            <span style="margin-right: 0.5rem;">⏏</span> Logout
          </button>
        </div>
      </aside>

      <!-- Main Panel -->
      <main class="admin-main">
        <header class="admin-topbar">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <button class="menu-toggle" id="hamburger-btn" aria-label="Toggle sidebar">
              ≡
            </button>
            <div class="admin-topbar-title">${pageTitle}</div>
          </div>
          <div class="admin-topbar-actions">
            <div style="cursor: pointer; position: relative;">
              <span>🔔</span>
              <div id="notifications-badge" style="display: none; position: absolute; top: -5px; right: -5px; width: 8px; height: 8px; background: var(--cms-primary); border-radius: 50%;"></div>
            </div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-left: 1rem;">
              <div style="width:32px;height:32px;border-radius:50%;background:var(--cms-primary);display:flex;align-items:center;justify-content:center;color:#fff;font-size:0.8rem;font-weight:600;">D</div>
              <span style="font-size: 0.9rem; font-weight: 500;">Dipa</span>
            </div>
          </div>
        </header>

        <div class="admin-content-scroll">
          ${originalContent}
        </div>
      </main>
    </div>
  `;

  // Highlight current active link
  const path = window.location.pathname;
  if (path.endsWith('index.html') || path.endsWith('/admin/')) document.getElementById('nav-dash')?.classList.add('active');
  else if (path.includes('crm.html')) document.getElementById('nav-crm')?.classList.add('active');
  else if (path.includes('content.html')) document.getElementById('nav-cms')?.classList.add('active');
  else if (path.includes('live-editor.html')) document.getElementById('nav-live')?.classList.add('active');
  else if (path.includes('media.html')) document.getElementById('nav-media')?.classList.add('active');
  else if (path.includes('finance.html')) document.getElementById('nav-finance')?.classList.add('active');

  // Logout
  document.getElementById('admin-logout-btn')?.addEventListener('click', async () => {
    await mockAuth.signOut();
    window.location.href = './login.html';
  });

  // Mobile hamburger menu
  const sidebar = document.getElementById('admin-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const hamburger = document.getElementById('hamburger-btn');

  hamburger?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  });
  overlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  });
  // Close sidebar on nav link click (mobile)
  document.querySelectorAll('.admin-nav-item').forEach(link => {
    link.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  });

  // Notifications
  checkUnreadLeadsCount();
  window.addEventListener('realtime_leads', (e) => {
    if (e.detail && e.detail.event === 'INSERT') triggerNotificationBadge();
  });
}

function checkUnreadLeadsCount() {
  const leads = JSON.parse(localStorage.getItem('lc_leads') || '[]');
  const unreadCount = leads.filter(l => l.status === 'new').length;
  const badge = document.getElementById('notifications-badge');
  if (badge) badge.style.display = unreadCount > 0 ? 'block' : 'none';
}

function triggerNotificationBadge() {
  const badge = document.getElementById('notifications-badge');
  if (badge) {
    badge.style.display = 'block';
  }
}

/* ═══ Global Toast Helper ═══ */
window.showToast = function(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
  toast.innerHTML = `<span>${icon}</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
};
