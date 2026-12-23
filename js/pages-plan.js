/* ==========================================================================
   StudyFlow — Study Planner (List + Board) & Smart Notes (Markdown Preview)
   ========================================================================== */
window.SF = window.SF || {};
SF.pages = SF.pages || {};

SF.openTaskModal = function (existingTask = null, onSaved = null) {
  const t = existingTask || {
    title: '', courseId: SF.state.courses[0]?.id || '', dueDate: SF.todayISO(), priority: 'medium', status: 'todo', notes: '',
  };

  SF.openModal({
    title: existingTask ? 'Edit Task' : 'New Study Task',
    bodyHtml: `
      <form id="task-form">
        <div class="field">
          <label for="t-title">Task title *</label>
          <input class="input" id="t-title" value="${SF.escapeHtml(t.title)}" placeholder="e.g. Finish Calculus problem set #4" required />
        </div>
        <div class="form-row">
          <div class="field">
            <label for="t-course">Course</label>
            <select class="select" id="t-course">
              <option value="">General</option>
              ${SF.state.courses.map((c) => `<option value="${c.id}" ${t.courseId === c.id ? 'selected' : ''}>${SF.escapeHtml(c.code)} — ${SF.escapeHtml(c.title)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="t-due">Due date</label>
            <input class="input" id="t-due" type="date" value="${SF.escapeHtml(t.dueDate || '')}" />
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="t-priority">Priority</label>
            <select class="select" id="t-priority">
              <option value="high" ${t.priority === 'high' ? 'selected' : ''}>High</option>
              <option value="medium" ${t.priority === 'medium' ? 'selected' : ''}>Medium</option>
              <option value="low" ${t.priority === 'low' ? 'selected' : ''}>Low</option>
            </select>
          </div>
          <div class="field">
            <label for="t-status">Status</label>
            <select class="select" id="t-status">
              <option value="todo" ${t.status === 'todo' ? 'selected' : ''}>To Do</option>
              <option value="in_progress" ${t.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
              <option value="done" ${t.status === 'done' ? 'selected' : ''}>Done</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="t-notes">Notes (optional)</label>
          <textarea class="textarea" id="t-notes" placeholder="Extra instructions, page numbers, links...">${SF.escapeHtml(t.notes || '')}</textarea>
        </div>
      </form>
    `,
    footerHtml: `
      <button class="btn btn-secondary" id="t-cancel">Cancel</button>
      <button class="btn btn-primary" id="t-save">${existingTask ? 'Save Task' : 'Add Task'}</button>
    `,
    onMount: () => {
      document.getElementById('t-cancel').addEventListener('click', SF.closeModal);
      document.getElementById('t-save').addEventListener('click', () => {
        const title = document.getElementById('t-title').value.trim();
        if (!title) {
          SF.toast('Task title is required.', 'error');
          return;
        }
        const payload = {
          title,
          courseId: document.getElementById('t-course').value,
          dueDate: document.getElementById('t-due').value,
          priority: document.getElementById('t-priority').value,
          status: document.getElementById('t-status').value,
          notes: document.getElementById('t-notes').value.trim(),
        };
        if (existingTask) {
          Object.assign(existingTask, payload);
          SF.toast('Task updated');
        } else {
          SF.state.tasks.unshift({ id: SF.uid('task'), ...payload });
          SF.toast('Task added to planner');
        }
        SF.saveState();
        SF.closeModal();
        if (onSaved) onSaved();
      });
    },
  });
};

SF.pages.planner = function () {
  let view = 'list';
  let search = '';
  let filterCourse = 'all';
  let filterPriority = 'all';

  const render = () => {
    const filtered = SF.state.tasks
      .filter((t) => {
        if (filterCourse !== 'all' && t.courseId !== filterCourse) return false;
        if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
        if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));

    const priorityBadge = (p) =>
      `<span class="badge ${p === 'high' ? 'badge-danger' : p === 'medium' ? 'badge-warning' : ''}" style="font-size:11px;padding:2px 8px;">${p}</span>`;

    const renderList = () => {
      if (filtered.length === 0) {
        return `<div class="empty-state">
          <div class="empty-icon">${SF.icon('checkSquare')}</div>
          <h3>No matching tasks</h3>
          <p>Create a study task or adjust your filters to see more items.</p>
          <button class="btn btn-primary" id="empty-add-task">${SF.icon('plus')} New Task</button>
        </div>`;
      }
      return `<div class="card" style="padding:4px 0;">
        ${filtered.map((t) => {
          const course = SF.getCourseById(t.courseId);
          const done = t.status === 'done';
          return `
            <div class="task-row ${done ? 'done' : ''}" style="padding:13px 18px;">
              <button class="check-btn toggle-task ${done ? 'checked' : ''}" data-id="${t.id}" aria-label="Toggle task complete">
                ${done ? SF.icon('check') : ''}
              </button>
              <div class="task-info">
                <div class="task-title">${SF.escapeHtml(t.title)}</div>
                <div class="task-meta">
                  ${course ? `<span style="color:${course.color};font-weight:600;">${SF.escapeHtml(course.code)}</span>` : '<span>General</span>'}
                  <span>${SF.icon('calendar').replace('<svg ', '<svg width="12" height="12" style="display:inline;vertical-align:-2px;margin-right:3px;" ')}${SF.formatDate(t.dueDate)}</span>
                  ${priorityBadge(t.priority)}
                  ${t.status === 'in_progress' ? `<span class="badge badge-info" style="font-size:11px;padding:2px 8px;">In Progress</span>` : ''}
                </div>
              </div>
              <div style="display:flex;gap:4px;">
                <button class="btn-icon edit-task-btn" data-id="${t.id}" title="Edit task">${SF.icon('edit')}</button>
                <button class="btn-icon del-task-btn" data-id="${t.id}" title="Delete task" style="color:var(--danger);">${SF.icon('trash')}</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>`;
    };

    const renderBoard = () => {
      const cols = [
        { key: 'todo', label: 'To Do', badge: '' },
        { key: 'in_progress', label: 'In Progress', badge: 'badge-info' },
        { key: 'done', label: 'Completed', badge: 'badge-success' },
      ];
      return `<div class="kanban-grid">
        ${cols.map((col) => {
          const items = filtered.filter((t) => t.status === col.key);
          return `
            <div class="kanban-col">
              <div class="kanban-col-head">
                <span>${col.label}</span>
                <span class="badge ${col.badge}">${items.length}</span>
              </div>
              ${items.length === 0
                ? `<div style="padding:24px 10px;text-align:center;color:var(--text-muted);font-size:13px;">No tasks here</div>`
                : items.map((t) => {
                  const course = SF.getCourseById(t.courseId);
                  return `
                    <div class="kanban-card">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                        ${course ? `<span style="font-size:11.5px;font-weight:700;color:${course.color};">${SF.escapeHtml(course.code)}</span>` : `<span style="font-size:11.5px;color:var(--text-muted);">General</span>`}
                        ${priorityBadge(t.priority)}
                      </div>
                      <div style="font-weight:600;font-size:14px;margin-bottom:8px;${t.status === 'done' ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">${SF.escapeHtml(t.title)}</div>
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;color:var(--text-muted);">
                        <span>${SF.formatDate(t.dueDate)}</span>
                        <div style="display:flex;gap:4px;">
                          <select class="select move-task-status" data-id="${t.id}" style="height:26px;padding:0 6px;font-size:11.5px;width:auto;">
                            <option value="todo" ${t.status === 'todo' ? 'selected' : ''}>To Do</option>
                            <option value="in_progress" ${t.status === 'in_progress' ? 'selected' : ''}>Doing</option>
                            <option value="done" ${t.status === 'done' ? 'selected' : ''}>Done</option>
                          </select>
                          <button class="btn-icon del-task-btn" data-id="${t.id}" style="width:26px;height:26px;color:var(--danger);">${SF.icon('trash')}</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')
              }
            </div>
          `;
        }).join('')}
      </div>`;
    };

    const inner = `
      <div class="page-header">
        <div>
          <h1>Study Planner</h1>
          <p>Stay ahead of assignments, readings, and exam prep.</p>
        </div>
        <button class="btn btn-primary" id="add-task-btn">${SF.icon('plus')} New Task</button>
      </div>

      <form id="quick-task-form" class="card" style="padding:12px 14px;margin-bottom:18px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <input class="input" id="quick-task-input" placeholder="Quick add a task (e.g. Review Chapter 5 notes)..." style="flex:1;min-width:220px;" required />
        <select class="select" id="quick-task-course" style="width:auto;min-width:140px;">
          <option value="">General</option>
          ${SF.state.courses.map((c) => `<option value="${c.id}">${SF.escapeHtml(c.code)}</option>`).join('')}
        </select>
        <input class="input" id="quick-task-date" type="date" value="${SF.todayISO()}" style="width:auto;" />
        <button class="btn btn-primary" type="submit">${SF.icon('plus')} Add</button>
      </form>

      <div class="toolbar">
        <div class="input-with-icon search-box">
          ${SF.icon('search')}
          <input class="input" id="task-search" placeholder="Search tasks..." value="${SF.escapeHtml(search)}" />
        </div>
        <select class="select" id="task-course-filter">
          <option value="all">All Courses</option>
          ${SF.state.courses.map((c) => `<option value="${c.id}" ${filterCourse === c.id ? 'selected' : ''}>${SF.escapeHtml(c.code)}</option>`).join('')}
        </select>
        <select class="select" id="task-priority-filter">
          <option value="all">All Priorities</option>
          <option value="high" ${filterPriority === 'high' ? 'selected' : ''}>High</option>
          <option value="medium" ${filterPriority === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="low" ${filterPriority === 'low' ? 'selected' : ''}>Low</option>
        </select>
        <div class="segmented">
          <button type="button" class="${view === 'list' ? 'active' : ''}" data-view="list">${SF.icon('list').replace('<svg ', '<svg width="14" height="14" ')} List</button>
          <button type="button" class="${view === 'board' ? 'active' : ''}" data-view="board">${SF.icon('columns').replace('<svg ', '<svg width="14" height="14" ')} Board</button>
        </div>
      </div>

      ${view === 'list' ? renderList() : renderBoard()}
    `;

    document.getElementById('app').innerHTML = SF.renderAppShell('/planner', 'Study Planner', inner);
    SF.bindAppShell();

    document.getElementById('add-task-btn')?.addEventListener('click', () => SF.openTaskModal(null, render));
    document.getElementById('empty-add-task')?.addEventListener('click', () => SF.openTaskModal(null, render));

    document.getElementById('quick-task-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('quick-task-input').value.trim();
      if (!title) return;
      SF.state.tasks.unshift({
        id: SF.uid('task'),
        title,
        courseId: document.getElementById('quick-task-course').value,
        dueDate: document.getElementById('quick-task-date').value,
        priority: 'medium',
        status: 'todo',
        notes: '',
      });
      SF.saveState();
      SF.toast('Task added');
      render();
    });

    document.getElementById('task-search')?.addEventListener('input', (e) => {
      search = e.target.value;
      render();
      const el = document.getElementById('task-search');
      if (el) { el.focus(); el.setSelectionRange(search.length, search.length); }
    });
    document.getElementById('task-course-filter')?.addEventListener('change', (e) => { filterCourse = e.target.value; render(); });
    document.getElementById('task-priority-filter')?.addEventListener('change', (e) => { filterPriority = e.target.value; render(); });
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => { view = btn.getAttribute('data-view'); render(); });
    });

    document.querySelectorAll('.toggle-task').forEach((btn) => {
      btn.addEventListener('click', () => {
        const task = SF.state.tasks.find((t) => t.id === btn.getAttribute('data-id'));
        if (task) {
          task.status = task.status === 'done' ? 'todo' : 'done';
          SF.saveState();
          render();
        }
      });
    });

    document.querySelectorAll('.move-task-status').forEach((sel) => {
      sel.addEventListener('change', () => {
        const task = SF.state.tasks.find((t) => t.id === sel.getAttribute('data-id'));
        if (task) {
          task.status = sel.value;
          SF.saveState();
          render();
        }
      });
    });

    document.querySelectorAll('.edit-task-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const task = SF.state.tasks.find((t) => t.id === btn.getAttribute('data-id'));
        if (task) SF.openTaskModal(task, render);
      });
    });

    document.querySelectorAll('.del-task-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        SF.state.tasks = SF.state.tasks.filter((t) => t.id !== id);
        SF.saveState();
        SF.toast('Task deleted');
        render();
      });
    });
  };

  render();
};

/* ---------- Smart Notes ---------- */
SF.pages.notes = function () {
  let search = '';
  let courseFilter = 'all';
  let previewMode = false;
  let activeId = SF.state.notes[0]?.id || null;

  const render = () => {
    const filtered = SF.state.notes
      .filter((n) => {
        if (courseFilter !== 'all' && n.courseId !== courseFilter) return false;
        const q = search.toLowerCase();
        if (q && !n.title.toLowerCase().includes(q) && !n.content.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt.localeCompare(a.updatedAt));

    if (activeId && !SF.state.notes.some((n) => n.id === activeId)) {
      activeId = filtered[0]?.id || null;
    }
    const activeNote = SF.state.notes.find((n) => n.id === activeId) || null;
    const wordCount = activeNote ? activeNote.content.trim().split(/\s+/).filter(Boolean).length : 0;

    const inner = `
      <div class="page-header">
        <div>
          <h1>Smart Notes</h1>
          <p>Capture lecture summaries with Markdown formatting, tags, and instant search.</p>
        </div>
        <button class="btn btn-primary" id="new-note-btn">${SF.icon('plus')} New Note</button>
      </div>

      <div class="notes-layout">
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="input-with-icon">
            ${SF.icon('search')}
            <input class="input" id="notes-search" placeholder="Search notes..." value="${SF.escapeHtml(search)}" />
          </div>
          <select class="select" id="notes-course-filter">
            <option value="all">All Courses</option>
            ${SF.state.courses.map((c) => `<option value="${c.id}" ${courseFilter === c.id ? 'selected' : ''}>${SF.escapeHtml(c.code)} — ${SF.escapeHtml(c.title)}</option>`).join('')}
          </select>
          <div class="notes-list">
            ${filtered.length === 0
              ? `<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:13.5px;border:1px dashed var(--border);border-radius:var(--radius-md);">No notes found.</div>`
              : filtered.map((n) => {
                const course = SF.getCourseById(n.courseId);
                return `
                  <button type="button" class="note-list-item ${n.id === activeId ? 'active' : ''}" data-id="${n.id}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                      <strong style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${SF.escapeHtml(n.title || 'Untitled note')}</strong>
                      ${n.pinned ? `<span style="color:var(--accent);flex-shrink:0;">${SF.icon('pin').replace('<svg ', '<svg width="13" height="13" ')}</span>` : ''}
                    </div>
                    <div style="font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;">
                      <span>${course ? SF.escapeHtml(course.code) : 'General'}</span>
                      <span>${SF.formatRelativeTime(n.updatedAt)}</span>
                    </div>
                  </button>
                `;
              }).join('')
            }
          </div>
        </div>

        <div class="card note-editor-card">
          ${!activeNote
            ? `<div class="empty-state" style="border:none;margin:auto;">
                 <div class="empty-icon">${SF.icon('fileText')}</div>
                 <h3>No note selected</h3>
                 <p>Select a note on the left or create a brand-new study note.</p>
                 <button class="btn btn-primary" id="empty-new-note">${SF.icon('plus')} Create Note</button>
               </div>`
            : `
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:12px;">
                <select class="select" id="note-course-select" style="width:auto;min-width:150px;height:34px;padding:0 10px;font-size:13px;">
                  <option value="">General Note</option>
                  ${SF.state.courses.map((c) => `<option value="${c.id}" ${activeNote.courseId === c.id ? 'selected' : ''}>${SF.escapeHtml(c.code)} — ${SF.escapeHtml(c.title)}</option>`).join('')}
                </select>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button class="btn btn-secondary btn-sm" id="note-preview-btn">${SF.icon(previewMode ? 'edit' : 'eye')} ${previewMode ? 'Edit' : 'Preview'}</button>
                  <button class="btn-icon" id="note-pin-btn" title="${activeNote.pinned ? 'Unpin note' : 'Pin note'}" style="${activeNote.pinned ? 'color:var(--accent);background:var(--accent-soft);' : ''}">${SF.icon('pin')}</button>
                  <button class="btn-icon" id="note-del-btn" title="Delete note" style="color:var(--danger);">${SF.icon('trash')}</button>
                </div>
              </div>
              <input class="note-title-input" id="note-title-input" value="${SF.escapeHtml(activeNote.title)}" placeholder="Note title..." />
              ${previewMode
                ? `<div class="note-preview">${SF.renderMarkdown(activeNote.content)}</div>`
                : `<textarea class="note-textarea" id="note-content-input" placeholder="Write your note here... Supports # Headings, **bold**, *italic*, - bullets, and \`code\`.">${SF.escapeHtml(activeNote.content)}</textarea>`
              }
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid var(--border);font-size:12px;color:var(--text-muted);">
                <span id="note-word-count">${wordCount} words</span>
                <span>Auto-saved • Updated ${SF.formatRelativeTime(activeNote.updatedAt)}</span>
              </div>
            `
          }
        </div>
      </div>
    `;

    document.getElementById('app').innerHTML = SF.renderAppShell('/notes', 'Smart Notes', inner);
    SF.bindAppShell();

    const createNote = () => {
      const note = {
        id: SF.uid('note'),
        title: 'Untitled Study Note',
        courseId: courseFilter !== 'all' ? courseFilter : (SF.state.courses[0]?.id || ''),
        tags: [],
        pinned: false,
        updatedAt: new Date().toISOString(),
        content: '# New Lecture Note\n\n- Key takeaway 1\n- Key takeaway 2\n',
      };
      SF.state.notes.unshift(note);
      activeId = note.id;
      previewMode = false;
      SF.saveState();
      render();
    };

    document.getElementById('new-note-btn')?.addEventListener('click', createNote);
    document.getElementById('empty-new-note')?.addEventListener('click', createNote);

    document.getElementById('notes-search')?.addEventListener('input', (e) => {
      search = e.target.value;
      render();
      const el = document.getElementById('notes-search');
      if (el) { el.focus(); el.setSelectionRange(search.length, search.length); }
    });
    document.getElementById('notes-course-filter')?.addEventListener('change', (e) => { courseFilter = e.target.value; render(); });

    document.querySelectorAll('.note-list-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeId = btn.getAttribute('data-id');
        previewMode = false;
        render();
      });
    });

    if (activeNote) {
      document.getElementById('note-title-input')?.addEventListener('input', (e) => {
        activeNote.title = e.target.value;
        activeNote.updatedAt = new Date().toISOString();
        SF.saveState();
      });
      document.getElementById('note-content-input')?.addEventListener('input', (e) => {
        activeNote.content = e.target.value;
        activeNote.updatedAt = new Date().toISOString();
        SF.saveState();
        const wc = activeNote.content.trim().split(/\s+/).filter(Boolean).length;
        const wcEl = document.getElementById('note-word-count');
        if (wcEl) wcEl.textContent = `${wc} words`;
      });
      document.getElementById('note-course-select')?.addEventListener('change', (e) => {
        activeNote.courseId = e.target.value;
        activeNote.updatedAt = new Date().toISOString();
        SF.saveState();
        render();
      });
      document.getElementById('note-preview-btn')?.addEventListener('click', () => {
        previewMode = !previewMode;
        render();
      });
      document.getElementById('note-pin-btn')?.addEventListener('click', () => {
        activeNote.pinned = !activeNote.pinned;
        SF.saveState();
        render();
      });
      document.getElementById('note-del-btn')?.addEventListener('click', () => {
        SF.confirm({
          title: 'Delete this note?',
          message: `"${activeNote.title || 'Untitled note'}" will be permanently removed.`,
          confirmLabel: 'Delete Note',
          onConfirm: () => {
            SF.state.notes = SF.state.notes.filter((n) => n.id !== activeNote.id);
            activeId = SF.state.notes[0]?.id || null;
            SF.saveState();
            SF.toast('Note deleted');
            render();
          },
        });
      });
    }
  };

  render();
};
