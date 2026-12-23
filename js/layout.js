/* ==========================================================================
   StudyFlow — Shared Layouts (Public Navbar/Footer & Workspace Sidebar Shell)
   ========================================================================== */
window.SF = window.SF || {};

SF.renderBrand = function (href = '#/') {
  return `
    <a href="${href}" class="brand" aria-label="StudyFlow home">
      <span class="brand-mark">${SF.icon('logo')}</span>
      <span>StudyFlow</span>
    </a>
  `;
};

SF.renderPublicShell = function (innerHtml) {
  const isAuth = SF.state.session.isAuthenticated;
  const isDark = SF.state.theme === 'dark';

  return `
    <header class="public-nav">
      <div class="public-nav-inner">
        ${SF.renderBrand('#/')}
        <nav class="public-nav-links" aria-label="Primary navigation">
          <a href="#features" data-scroll="features">Features</a>
          <a href="#how" data-scroll="how">How it Works</a>
          <a href="#testimonials" data-scroll="testimonials">Students</a>
          <a href="#faq" data-scroll="faq">FAQ</a>
        </nav>
        <div class="public-nav-actions">
          <button class="btn-icon" id="theme-toggle-btn" title="Toggle theme" aria-label="Toggle dark mode">
            ${SF.icon(isDark ? 'sun' : 'moon')}
          </button>
          ${isAuth
            ? `<a href="#/dashboard" class="btn btn-primary btn-sm">Open Dashboard ${SF.icon('arrowRight')}</a>`
            : `<a href="#/auth" class="btn btn-ghost btn-sm">Log in</a>
               <a href="#/auth?mode=register" class="btn btn-primary btn-sm">Start Free</a>`}
        </div>
        <button class="btn-icon mobile-menu-btn" id="public-mobile-toggle" aria-label="Open menu">
          ${SF.icon('menu')}
        </button>
      </div>
    </header>
    <div class="public-mobile-drawer" id="public-mobile-drawer">
      <a href="#features" data-scroll="features">Features</a>
      <a href="#how" data-scroll="how">How it Works</a>
      <a href="#testimonials" data-scroll="testimonials">Students</a>
      <a href="#faq" data-scroll="faq">FAQ</a>
      <div style="display:flex;gap:10px;padding-top:12px;">
        <button class="btn btn-secondary btn-sm" id="theme-toggle-mobile">${SF.icon(isDark ? 'sun' : 'moon')} ${isDark ? 'Light' : 'Dark'}</button>
        ${isAuth
          ? `<a href="#/dashboard" class="btn btn-primary btn-sm" style="flex:1">Open Dashboard</a>`
          : `<a href="#/auth" class="btn btn-primary btn-sm" style="flex:1">Get Started Free</a>`}
      </div>
    </div>

    <main>${innerHtml}</main>

    <footer class="public-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            ${SF.renderBrand('#/')}
            <p style="margin-top:12px;max-width:300px;line-height:1.6;">
              A calm, distraction-free study workspace built for students who want organized courses, active recall, and deep focus.
            </p>
          </div>
          <div>
            <h4>Workspace</h4>
            <ul>
              <li><a href="#/dashboard">Dashboard</a></li>
              <li><a href="#/courses">Courses</a></li>
              <li><a href="#/planner">Study Planner</a></li>
              <li><a href="#/notes">Smart Notes</a></li>
            </ul>
          </div>
          <div>
            <h4>Study Tools</h4>
            <ul>
              <li><a href="#/flashcards">Flashcards</a></li>
              <li><a href="#/quizzes">Practice Quizzes</a></li>
              <li><a href="#/focus">Focus Timer</a></li>
              <li><a href="#/settings">Settings</a></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><a href="#/privacy" id="footer-privacy">Privacy Policy</a></li>
              <li><a href="#/terms" id="footer-terms">Terms of Service</a></li>
              <li><a href="#faq" data-scroll="faq">FAQ</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 StudyFlow. Crafted for focused students.</span>
          <span>Data stored locally in your browser. Export backups anytime.</span>
        </div>
      </div>
    </footer>
  `;
};

SF.bindPublicShell = function () {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (toggleBtn) toggleBtn.addEventListener('click', SF.toggleTheme);
  const toggleMobile = document.getElementById('theme-toggle-mobile');
  if (toggleMobile) toggleMobile.addEventListener('click', SF.toggleTheme);

  const mobileMenu = document.getElementById('public-mobile-toggle');
  const drawer = document.getElementById('public-mobile-drawer');
  if (mobileMenu && drawer) {
    mobileMenu.addEventListener('click', () => drawer.classList.toggle('open'));
  }

  document.querySelectorAll('[data-scroll]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (drawer) drawer.classList.remove('open');
      const targetId = link.getAttribute('data-scroll');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        location.hash = '#/';
        setTimeout(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    });
  });

  const priv = document.getElementById('footer-privacy');
  if (priv) priv.addEventListener('click', (e) => { e.preventDefault(); SF.openLegalModal('privacy'); });
  const terms = document.getElementById('footer-terms');
  if (terms) terms.addEventListener('click', (e) => { e.preventDefault(); SF.openLegalModal('terms'); });
};

SF.renderAppShell = function (activeRoute, pageTitle, innerHtml) {
  const user = SF.state.session.user;
  const initials = (user.name || 'S').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const pendingTasks = SF.state.tasks.filter((t) => t.status !== 'done').length;
  const isDark = SF.state.theme === 'dark';

  const navItem = (route, label, iconName, badge = '') => `
    <a href="#${route}" class="nav-link ${activeRoute === route ? 'active' : ''}">
      ${SF.icon(iconName)}
      <span>${label}</span>
      ${badge ? `<span class="nav-badge">${badge}</span>` : ''}
    </a>
  `;

  return `
    <div class="app-shell">
      <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
      <aside class="sidebar" id="app-sidebar" aria-label="Workspace navigation">
        <div class="sidebar-header">
          ${SF.renderBrand('#/dashboard')}
          <button class="btn-icon mobile-menu-btn" id="sidebar-close-btn" aria-label="Close sidebar">${SF.icon('x')}</button>
        </div>
        <nav class="sidebar-nav">
          <div class="nav-section-label">Overview</div>
          ${navItem('/dashboard', 'Dashboard', 'dashboard')}
          ${navItem('/courses', 'Courses', 'book')}
          ${navItem('/planner', 'Study Planner', 'checkSquare', pendingTasks > 0 ? String(pendingTasks) : '')}
          ${navItem('/notes', 'Smart Notes', 'fileText')}

          <div class="nav-section-label">Active Study</div>
          ${navItem('/flashcards', 'Flashcards', 'layers')}
          ${navItem('/quizzes', 'Practice Quizzes', 'award')}
          ${navItem('/focus', 'Focus Timer', 'timer')}

          <div class="nav-section-label">Account</div>
          ${navItem('/settings', 'Profile & Settings', 'settings')}
          <a href="#/" class="nav-link" style="margin-top:4px;">
            ${SF.icon('home')}
            <span>Landing Page</span>
          </a>
        </nav>
        <div class="sidebar-footer">
          <div class="user-chip">
            <div class="avatar">${SF.escapeHtml(initials)}</div>
            <div class="user-chip-info">
              <strong>${SF.escapeHtml(user.name)}</strong>
              <small>${SF.escapeHtml(user.major || 'Student')}</small>
            </div>
            <button class="btn-icon" id="logout-btn" title="Sign out" aria-label="Sign out">${SF.icon('logout')}</button>
          </div>
        </div>
      </aside>

      <div class="app-main">
        <header class="topbar">
          <div class="topbar-left">
            <button class="btn-icon mobile-menu-btn" id="sidebar-open-btn" aria-label="Open menu">${SF.icon('menu')}</button>
            <div class="topbar-title">${SF.escapeHtml(pageTitle)}</div>
          </div>
          <div class="topbar-right">
            <a href="#/focus" class="streak-pill" title="Current study streak">
              ${SF.icon('flame')}
              <span>${SF.state.streak.current} day streak</span>
            </a>
            <button class="btn-icon" id="app-theme-toggle" title="Toggle theme" aria-label="Toggle dark mode">
              ${SF.icon(isDark ? 'sun' : 'moon')}
            </button>
          </div>
        </header>
        <main class="page-content">${innerHtml}</main>
      </div>
    </div>
  `;
};

SF.bindAppShell = function () {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const openBtn = document.getElementById('sidebar-open-btn');
  const closeBtn = document.getElementById('sidebar-close-btn');

  const closeSidebar = () => {
    sidebar?.classList.remove('open');
    backdrop?.classList.remove('open');
  };

  openBtn?.addEventListener('click', () => {
    sidebar?.classList.add('open');
    backdrop?.classList.add('open');
  });
  closeBtn?.addEventListener('click', closeSidebar);
  backdrop?.addEventListener('click', closeSidebar);
  document.querySelectorAll('.sidebar .nav-link').forEach((el) => {
    el.addEventListener('click', closeSidebar);
  });

  document.getElementById('app-theme-toggle')?.addEventListener('click', SF.toggleTheme);

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    SF.confirm({
      title: 'Sign out of StudyFlow?',
      message: 'Your courses, notes, flashcards, and progress remain safely saved in this browser.',
      confirmLabel: 'Sign Out',
      danger: false,
      onConfirm: () => {
        SF.state.session.isAuthenticated = false;
        SF.saveState();
        SF.toast('Signed out successfully');
        location.hash = '#/';
      },
    });
  });
};
