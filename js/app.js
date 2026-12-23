/* ==========================================================================
   StudyFlow — Application Bootstrap & Global Keyboard Shortcuts
   ========================================================================== */
(function () {
  SF.applyTheme();
  SF.router.init();

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      SF.closeModal();
    }
    if (typeof SF._flashcardKeyHandler === 'function') {
      const tag = (e.target && e.target.tagName) || '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        SF._flashcardKeyHandler(e);
      }
    }
  });
})();
