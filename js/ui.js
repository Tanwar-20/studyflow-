/* ==========================================================================
   StudyFlow — Reusable UI Utilities (Escape, Toast, Modal, Confirm, Markdown)
   ========================================================================== */
window.SF = window.SF || {};

SF.escapeHtml = function (str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

SF.formatDate = function (iso) {
  if (!iso) return 'No due date';
  const today = SF.todayISO();
  const tomorrow = SF.offsetDateISO(1);
  const yesterday = SF.offsetDateISO(-1);
  if (iso === today) return 'Today';
  if (iso === tomorrow) return 'Tomorrow';
  if (iso === yesterday) return 'Yesterday';
  const d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

SF.formatRelativeTime = function (iso) {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

SF.toast = function (message, type = 'success') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const iconName = type === 'error' ? 'x' : type === 'warning' ? 'sparkles' : 'checkCircle';
  el.innerHTML = `<span style="display:flex;color:var(--${type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'success'})">${SF.icon(iconName)}</span><span>${SF.escapeHtml(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 180ms ease';
    setTimeout(() => el.remove(), 200);
  }, 3000);
};

SF.openModal = function ({ title, bodyHtml, footerHtml = '', onMount = null }) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="modal-backdrop" id="sf-modal-backdrop" role="dialog" aria-modal="true" aria-label="${SF.escapeHtml(title)}">
      <div class="modal-dialog">
        <div class="modal-header">
          <h3>${SF.escapeHtml(title)}</h3>
          <button class="btn-icon" id="sf-modal-close" aria-label="Close modal">${SF.icon('x')}</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    </div>
  `;
  const close = () => SF.closeModal();
  document.getElementById('sf-modal-close').addEventListener('click', close);
  document.getElementById('sf-modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'sf-modal-backdrop') close();
  });
  if (typeof onMount === 'function') onMount(root);
};

SF.closeModal = function () {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
};

SF.confirm = function ({ title = 'Are you sure?', message, confirmLabel = 'Confirm', danger = true, onConfirm }) {
  SF.openModal({
    title,
    bodyHtml: `<p style="color:var(--text-secondary);line-height:1.6;">${SF.escapeHtml(message)}</p>`,
    footerHtml: `
      <button class="btn btn-secondary" id="sf-confirm-cancel">Cancel</button>
      <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="sf-confirm-ok">${SF.escapeHtml(confirmLabel)}</button>
    `,
    onMount: () => {
      document.getElementById('sf-confirm-cancel').addEventListener('click', SF.closeModal);
      document.getElementById('sf-confirm-ok').addEventListener('click', () => {
        SF.closeModal();
        onConfirm();
      });
    },
  });
};

// Safe Markdown-lite renderer for Smart Notes preview
SF.renderMarkdown = function (raw) {
  const lines = SF.escapeHtml(raw || '').split('\n');
  let html = '';
  let inList = false;

  const formatInline = (text) =>
    text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${formatInline(trimmed.replace(/^([-*]|\d+\.)\s+/, ''))}</li>`;
      continue;
    }
    if (inList) { html += '</ul>'; inList = false; }

    if (trimmed.startsWith('### ')) {
      html += `<h3>${formatInline(trimmed.slice(4))}</h3>`;
    } else if (trimmed.startsWith('## ')) {
      html += `<h2>${formatInline(trimmed.slice(3))}</h2>`;
    } else if (trimmed.startsWith('# ')) {
      html += `<h1>${formatInline(trimmed.slice(2))}</h1>`;
    } else if (trimmed.startsWith('&gt; ')) {
      html += `<blockquote>${formatInline(trimmed.slice(5))}</blockquote>`;
    } else if (trimmed === '') {
      html += '<div style="height:8px"></div>';
    } else {
      html += `<p>${formatInline(trimmed)}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html;
};
