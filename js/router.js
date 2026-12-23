/* ==========================================================================
   StudyFlow — Hash-Based SPA Router (works via file:// and static hosting)
   ========================================================================== */
window.SF = window.SF || {};

SF.router = {
  parseHash() {
    const raw = (location.hash || '#/').slice(1);
    const [pathPart, queryPart] = raw.split('?');
    const path = pathPart.startsWith('/') ? pathPart : '/' + pathPart;
    const params = {};
    if (queryPart) {
      new URLSearchParams(queryPart).forEach((v, k) => { params[k] = v; });
    }
    return { path, params };
  },

  render() {
    const { path, params } = this.parseHash();
    SF._flashcardKeyHandler = null;
    SF.closeModal();

    const protectedPrefixes = [
      '/dashboard', '/courses', '/planner', '/notes',
      '/flashcards', '/quizzes', '/focus', '/settings',
    ];
    const isProtected = protectedPrefixes.some((p) => path === p || path.startsWith(p + '/'));

    if (isProtected && !SF.state.session.isAuthenticated) {
      location.hash = '#/auth';
      return;
    }

    if (path === '/' || path === '') {
      SF.pages.landing();
    } else if (path === '/auth') {
      SF.pages.auth(params);
    } else if (path === '/dashboard') {
      SF.pages.dashboard();
    } else if (path === '/courses') {
      SF.pages.courses();
    } else if (path.startsWith('/courses/')) {
      SF.pages.courseDetail(path.replace('/courses/', ''));
    } else if (path === '/planner') {
      SF.pages.planner();
    } else if (path === '/notes') {
      SF.pages.notes();
    } else if (path === '/flashcards') {
      SF.pages.flashcards();
    } else if (path === '/quizzes') {
      SF.pages.quizzes();
    } else if (path === '/focus') {
      SF.pages.focus();
    } else if (path === '/settings') {
      SF.pages.settings();
    } else {
      SF.pages.landing();
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  },

  init() {
    window.addEventListener('hashchange', () => this.render());
    this.render();
  },
};
