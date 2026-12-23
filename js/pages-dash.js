/* ==========================================================================
   StudyFlow — Student Dashboard & Courses Pages (CRUD + Module Checklist)
   ========================================================================== */
window.SF = window.SF || {};
SF.pages = SF.pages || {};

SF.pages.dashboard = function () {
  const user = SF.state.session.user;
  const firstName = (user.name || 'Student').split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const weekly = SF.getWeeklyMinutes();
  const totalWeekMins = weekly.reduce((acc, d) => acc + d.minutes, 0);
  const todayMins = weekly[weekly.length - 1]?.minutes || 0;
  const goalMins = (user.dailyGoalHours || 4) * 60;
  const goalPct = Math.min(100, Math.round((todayMins / goalMins) * 100));
  const maxBar = Math.max(60, ...weekly.map((d) => d.minutes));

  const activeCourses = SF.state.courses.filter((c) => c.status !== 'completed');
  const pendingTasks = SF.state.tasks.filter((t) => t.status !== 'done')
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));

  const allCards = SF.state.decks.flatMap((d) => d.cards);
  const masteredCards = allCards.filter((c) => c.mastery === 'mastered').length;

  const avgQuiz = SF.state.quizAttempts.length
    ? Math.round(
        (SF.state.quizAttempts.reduce((acc, a) => acc + a.score / a.total, 0) /
          SF.state.quizAttempts.length) * 100
      )
    : 0;

  const inner = `
    <div class="page-header">
      <div>
        <h1>${greeting}, ${SF.escapeHtml(firstName)} 👋</h1>
        <p>You’ve logged <strong>${(todayMins / 60).toFixed(1)}h</strong> today — ${goalPct}% of your ${user.dailyGoalHours || 4}h daily goal.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="#/focus" class="btn btn-primary">${SF.icon('play')} Start Focus Session</a>
        <a href="#/planner" class="btn btn-secondary">${SF.icon('plus')} Add Task</a>
      </div>
    </div>

    <div class="stats-grid">
      <div class="card stat-card">
        <div>
          <div class="stat-label">Weekly Study Time</div>
          <div class="stat-value">${(totalWeekMins / 60).toFixed(1)}h</div>
          <div class="stat-sub">${SF.state.streak.current}-day active streak</div>
        </div>
        <div class="stat-icon" style="background:var(--primary-soft);color:var(--primary);">${SF.icon('clock')}</div>
      </div>

      <div class="card stat-card">
        <div>
          <div class="stat-label">Active Courses</div>
          <div class="stat-value">${activeCourses.length}</div>
          <div class="stat-sub">${SF.state.courses.length} total enrolled</div>
        </div>
        <div class="stat-icon" style="background:var(--info-soft);color:var(--info);">${SF.icon('book')}</div>
      </div>

      <div class="card stat-card">
        <div>
          <div class="stat-label">Flashcards Mastered</div>
          <div class="stat-value">${masteredCards}<span style="font-size:16px;color:var(--text-muted);font-weight:600;">/${allCards.length}</span></div>
          <div class="stat-sub">Across ${SF.state.decks.length} study decks</div>
        </div>
        <div class="stat-icon" style="background:var(--accent-soft);color:var(--accent);">${SF.icon('layers')}</div>
      </div>

      <div class="card stat-card">
        <div>
          <div class="stat-label">Quiz Average</div>
          <div class="stat-value">${avgQuiz ? avgQuiz + '%' : '—'}</div>
          <div class="stat-sub">${SF.state.quizAttempts.length} attempt${SF.state.quizAttempts.length === 1 ? '' : 's'} logged</div>
        </div>
        <div class="stat-icon" style="background:var(--success-soft);color:var(--success);">${SF.icon('award')}</div>
      </div>
    </div>

    <div class="dash-grid">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Study Hours — Last 7 Days</h2>
            <p style="font-size:13px;color:var(--text-muted);margin-top:2px;">Daily focus logged from your Pomodoro timer</p>
          </div>
          <span class="badge badge-primary">Goal: ${user.dailyGoalHours || 4}h/day</span>
        </div>
        <div class="chart-wrap" aria-label="Weekly study hours chart">
          ${weekly.map((d) => {
            const pct = Math.max(d.minutes > 0 ? 6 : 0, Math.round((d.minutes / maxBar) * 100));
            return `
              <div class="chart-col" title="${d.day}: ${d.minutes} min">
                <span class="chart-val">${d.minutes ? (d.minutes / 60).toFixed(1) + 'h' : '0'}</span>
                <div class="chart-bar-bg">
                  <div class="chart-bar-fill ${d.isToday ? 'today' : ''}" style="height:${pct}%;"></div>
                </div>
                <span class="chart-day" style="${d.isToday ? 'color:var(--accent);font-weight:800;' : ''}">${d.day}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card" style="display:flex;flex-direction:column;">
        <div class="card-header">
          <h2 class="card-title">Upcoming Tasks</h2>
          <a href="#/planner" class="btn btn-ghost btn-sm">View all ${SF.icon('arrowRight')}</a>
        </div>
        ${pendingTasks.length === 0
          ? `<div style="padding:28px 12px;text-align:center;color:var(--text-muted);">All caught up! No pending tasks.</div>`
          : `<div style="margin:0 -6px;">
              ${pendingTasks.slice(0, 5).map((t) => {
                const course = SF.getCourseById(t.courseId);
                return `
                  <div class="task-row" style="padding:10px 6px;">
                    <button class="check-btn dash-toggle-task" data-id="${t.id}" aria-label="Mark task complete"></button>
                    <div class="task-info">
                      <div class="task-title" style="font-size:14px;">${SF.escapeHtml(t.title)}</div>
                      <div class="task-meta">
                        ${course ? `<span style="color:${course.color};font-weight:600;">${SF.escapeHtml(course.code)}</span>` : ''}
                        <span>${SF.formatDate(t.dueDate)}</span>
                        <span class="badge ${t.priority === 'high' ? 'badge-danger' : t.priority === 'medium' ? 'badge-warning' : ''}" style="padding:1px 7px;font-size:11px;">${t.priority}</span>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>`
        }
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Continue Studying</h2>
        <a href="#/courses" class="btn btn-ghost btn-sm">Manage courses ${SF.icon('arrowRight')}</a>
      </div>
      <div class="courses-grid">
        ${activeCourses.slice(0, 3).map((c) => {
          const pct = SF.getCourseProgress(c);
          const doneCount = c.modules.filter((m) => m.done).length;
          return `
            <a href="#/courses/${c.id}" class="card card-hover course-card">
              <div class="course-card-bar" style="background:${c.color}"></div>
              <div class="course-card-body">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="badge" style="color:${c.color};background:color-mix(in srgb, ${c.color} 12%, transparent);">${SF.escapeHtml(c.code)}</span>
                  <span class="mono" style="font-size:12.5px;font-weight:700;color:var(--text-secondary);">${pct}%</span>
                </div>
                <div style="font-size:16px;font-weight:700;">${SF.escapeHtml(c.title)}</div>
                <div style="font-size:12.5px;color:var(--text-muted);">${doneCount} of ${c.modules.length} modules complete</div>
                <div class="progress-track" style="margin-top:auto;">
                  <div class="progress-fill" style="width:${pct}%;background:${c.color}"></div>
                </div>
              </div>
            </a>
          `;
        }).join('')}
      </div>
    </div>
  `;

  document.getElementById('app').innerHTML = SF.renderAppShell('/dashboard', 'Dashboard', inner);
  SF.bindAppShell();

  document.querySelectorAll('.dash-toggle-task').forEach((btn) => {
    btn.addEventListener('click', () => {
      const task = SF.state.tasks.find((t) => t.id === btn.getAttribute('data-id'));
      if (task) {
        task.status = 'done';
        SF.saveState();
        SF.toast('Task completed!');
        SF.pages.dashboard();
      }
    });
  });
};

/* ---------- Courses List & Course Detail ---------- */
SF.openCourseModal = function (existingCourse = null, onSaved = null) {
  const palette = ['#1E5641', '#D97736', '#285D8F', '#7A4E7D', '#B04A3F', '#2E7D7A'];
  const c = existingCourse || {
    title: '', code: '', instructor: '', schedule: '', semester: 'Fall 2026', targetGrade: 'A', color: palette[0], status: 'in_progress',
  };

  SF.openModal({
    title: existingCourse ? 'Edit Course' : 'Add New Course',
    bodyHtml: `
      <form id="course-form">
        <div class="field">
          <label for="c-title">Course title *</label>
          <input class="input" id="c-title" value="${SF.escapeHtml(c.title)}" placeholder="e.g. Organic Chemistry I" required />
        </div>
        <div class="form-row">
          <div class="field">
            <label for="c-code">Course code *</label>
            <input class="input" id="c-code" value="${SF.escapeHtml(c.code)}" placeholder="e.g. CHEM-201" required />
          </div>
          <div class="field">
            <label for="c-target">Target grade</label>
            <select class="select" id="c-target">
              ${['A+', 'A', 'A-', 'B+', 'B', 'Pass'].map((g) => `<option ${c.targetGrade === g ? 'selected' : ''}>${g}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="c-instructor">Instructor</label>
            <input class="input" id="c-instructor" value="${SF.escapeHtml(c.instructor)}" placeholder="Prof. Name" />
          </div>
          <div class="field">
            <label for="c-schedule">Schedule</label>
            <input class="input" id="c-schedule" value="${SF.escapeHtml(c.schedule)}" placeholder="Mon / Wed • 10:00 AM" />
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="c-semester">Semester</label>
            <input class="input" id="c-semester" value="${SF.escapeHtml(c.semester)}" placeholder="Fall 2026" />
          </div>
          <div class="field">
            <label for="c-status">Status</label>
            <select class="select" id="c-status">
              <option value="in_progress" ${c.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
              <option value="completed" ${c.status === 'completed' ? 'selected' : ''}>Completed</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label>Color label</label>
          <div style="display:flex;gap:10px;" id="color-picker">
            ${palette.map((hex) => `
              <button type="button" class="color-swatch" data-color="${hex}" style="width:30px;height:30px;border-radius:50%;background:${hex};border:3px solid ${c.color === hex ? 'var(--text)' : 'transparent'};"></button>
            `).join('')}
          </div>
          <input type="hidden" id="c-color" value="${c.color}" />
        </div>
      </form>
    `,
    footerHtml: `
      <button class="btn btn-secondary" id="c-cancel">Cancel</button>
      <button class="btn btn-primary" id="c-save">${existingCourse ? 'Save Changes' : 'Create Course'}</button>
    `,
    onMount: () => {
      document.querySelectorAll('.color-swatch').forEach((sw) => {
        sw.addEventListener('click', () => {
          document.getElementById('c-color').value = sw.getAttribute('data-color');
          document.querySelectorAll('.color-swatch').forEach((s) => s.style.borderColor = 'transparent');
          sw.style.borderColor = 'var(--text)';
        });
      });
      document.getElementById('c-cancel').addEventListener('click', SF.closeModal);
      document.getElementById('c-save').addEventListener('click', () => {
        const title = document.getElementById('c-title').value.trim();
        const code = document.getElementById('c-code').value.trim();
        if (!title || !code) {
          SF.toast('Please fill in both course title and code.', 'error');
          return;
        }
        const payload = {
          title,
          code,
          instructor: document.getElementById('c-instructor').value.trim(),
          schedule: document.getElementById('c-schedule').value.trim(),
          semester: document.getElementById('c-semester').value.trim(),
          targetGrade: document.getElementById('c-target').value,
          status: document.getElementById('c-status').value,
          color: document.getElementById('c-color').value,
        };
        if (existingCourse) {
          Object.assign(existingCourse, payload);
          SF.toast('Course updated');
        } else {
          SF.state.courses.unshift({
            id: SF.uid('course'),
            ...payload,
            modules: [
              { id: SF.uid('mod'), title: 'Course introduction & syllabus', done: false },
              { id: SF.uid('mod'), title: 'Core concepts review', done: false },
            ],
          });
          SF.toast('Course added!');
        }
        SF.saveState();
        SF.closeModal();
        if (onSaved) onSaved();
      });
    },
  });
};

SF.pages.courses = function () {
  let search = '';
  let filter = 'all';

  const render = () => {
    const filtered = SF.state.courses.filter((c) => {
      const matchesFilter = filter === 'all' || c.status === filter;
      const q = search.toLowerCase();
      const matchesSearch = !q || c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || (c.instructor || '').toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });

    const inner = `
      <div class="page-header">
        <div>
          <h1>Courses</h1>
          <p>Manage your subjects, syllabi, and module completion progress.</p>
        </div>
        <button class="btn btn-primary" id="add-course-btn">${SF.icon('plus')} Add Course</button>
      </div>

      <div class="toolbar">
        <div class="input-with-icon search-box">
          ${SF.icon('search')}
          <input class="input" id="course-search" placeholder="Search courses or instructors..." value="${SF.escapeHtml(search)}" />
        </div>
        <select class="select" id="course-filter">
          <option value="all" ${filter === 'all' ? 'selected' : ''}>All Courses (${SF.state.courses.length})</option>
          <option value="in_progress" ${filter === 'in_progress' ? 'selected' : ''}>In Progress</option>
          <option value="completed" ${filter === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
      </div>

      ${filtered.length === 0
        ? `<div class="empty-state">
             <div class="empty-icon">${SF.icon('book')}</div>
             <h3>No courses found</h3>
             <p>Try adjusting your search or add a new course to start organizing your semester.</p>
             <button class="btn btn-primary" id="empty-add-course">${SF.icon('plus')} Add Course</button>
           </div>`
        : `<div class="courses-grid">
            ${filtered.map((c) => {
              const pct = SF.getCourseProgress(c);
              const done = c.modules.filter((m) => m.done).length;
              return `
                <div class="card card-hover course-card">
                  <div class="course-card-bar" style="background:${c.color}"></div>
                  <div class="course-card-body">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <span class="badge" style="color:${c.color};background:color-mix(in srgb, ${c.color} 12%, transparent);">${SF.escapeHtml(c.code)}</span>
                      <span class="badge ${c.status === 'completed' ? 'badge-success' : 'badge-primary'}">${c.status === 'completed' ? 'Completed' : 'Target: ' + SF.escapeHtml(c.targetGrade)}</span>
                    </div>
                    <a href="#/courses/${c.id}" style="font-size:17px;font-weight:700;line-height:1.3;">${SF.escapeHtml(c.title)}</a>
                    <div class="course-meta">
                      ${c.instructor ? `<span>${SF.escapeHtml(c.instructor)}</span>` : ''}
                      ${c.schedule ? `<span>${SF.escapeHtml(c.schedule)}</span>` : ''}
                    </div>
                    <div style="margin-top:auto;padding-top:8px;">
                      <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;color:var(--text-secondary);">
                        <span>${done}/${c.modules.length} modules</span>
                        <span class="mono" style="font-weight:700;">${pct}%</span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill" style="width:${pct}%;background:${c.color}"></div>
                      </div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--border);margin-top:6px;">
                      <a href="#/courses/${c.id}" class="btn btn-secondary btn-sm">Open Modules</a>
                      <div style="display:flex;gap:4px;">
                        <button class="btn-icon edit-course-btn" data-id="${c.id}" title="Edit course">${SF.icon('edit')}</button>
                        <button class="btn-icon delete-course-btn" data-id="${c.id}" title="Delete course" style="color:var(--danger);">${SF.icon('trash')}</button>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>`
      }
    `;

    document.getElementById('app').innerHTML = SF.renderAppShell('/courses', 'Courses', inner);
    SF.bindAppShell();

    document.getElementById('add-course-btn')?.addEventListener('click', () => SF.openCourseModal(null, render));
    document.getElementById('empty-add-course')?.addEventListener('click', () => SF.openCourseModal(null, render));
    document.getElementById('course-search')?.addEventListener('input', (e) => {
      search = e.target.value;
      render();
      const el = document.getElementById('course-search');
      if (el) { el.focus(); el.setSelectionRange(search.length, search.length); }
    });
    document.getElementById('course-filter')?.addEventListener('change', (e) => {
      filter = e.target.value;
      render();
    });
    document.querySelectorAll('.edit-course-btn').forEach((btn) => {
      btn.addEventListener('click', () => SF.openCourseModal(SF.getCourseById(btn.getAttribute('data-id')), render));
    });
    document.querySelectorAll('.delete-course-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const course = SF.getCourseById(btn.getAttribute('data-id'));
        if (!course) return;
        SF.confirm({
          title: `Delete "${course.title}"?`,
          message: 'This will remove the course and its module checklist. Related tasks and notes will remain unlinked.',
          confirmLabel: 'Delete Course',
          onConfirm: () => {
            SF.state.courses = SF.state.courses.filter((c) => c.id !== course.id);
            SF.saveState();
            SF.toast('Course deleted');
            render();
          },
        });
      });
    });
  };

  render();
};

SF.pages.courseDetail = function (courseId) {
  const course = SF.getCourseById(courseId);
  if (!course) {
    location.hash = '#/courses';
    return;
  }

  const render = () => {
    const pct = SF.getCourseProgress(course);
    const doneCount = course.modules.filter((m) => m.done).length;
    const relatedTasks = SF.state.tasks.filter((t) => t.courseId === course.id);
    const relatedNotes = SF.state.notes.filter((n) => n.courseId === course.id);

    const inner = `
      <div style="margin-bottom:16px;">
        <a href="#/courses" class="btn btn-ghost btn-sm" style="margin-left:-10px;">${SF.icon('arrowLeft')} Back to Courses</a>
      </div>
      <div class="card" style="padding:0;overflow:hidden;margin-bottom:22px;">
        <div style="height:8px;background:${course.color};"></div>
        <div style="padding:22px 24px;display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:16px;">
          <div>
            <span class="badge" style="color:${course.color};background:color-mix(in srgb, ${course.color} 12%, transparent);margin-bottom:10px;">${SF.escapeHtml(course.code)} • ${SF.escapeHtml(course.semester)}</span>
            <h1 style="font-size:26px;font-weight:800;letter-spacing:-0.02em;">${SF.escapeHtml(course.title)}</h1>
            <div class="course-meta" style="margin-top:8px;">
              ${course.instructor ? `<span>${SF.escapeHtml(course.instructor)}</span>` : ''}
              ${course.schedule ? `<span>${SF.escapeHtml(course.schedule)}</span>` : ''}
              <span>Target Grade: <strong>${SF.escapeHtml(course.targetGrade)}</strong></span>
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-secondary btn-sm" id="cd-edit-btn">${SF.icon('edit')} Edit</button>
          </div>
        </div>
        <div style="padding:0 24px 20px;">
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;margin-bottom:6px;">
            <span>Course Progress (${doneCount}/${course.modules.length} modules completed)</span>
            <span class="mono">${pct}%</span>
          </div>
          <div class="progress-track" style="height:9px;">
            <div class="progress-fill" style="width:${pct}%;background:${course.color};"></div>
          </div>
        </div>
      </div>

      <div class="dash-grid">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Syllabus Modules</h2>
          </div>
          <form id="add-module-form" style="display:flex;gap:8px;margin-bottom:14px;">
            <input class="input" id="new-module-input" placeholder="Add a new module or topic..." required />
            <button class="btn btn-primary" type="submit">${SF.icon('plus')} Add</button>
          </form>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${course.modules.length === 0
              ? `<p class="text-muted" style="padding:16px 0;text-align:center;">No modules yet. Add your first topic above.</p>`
              : course.modules.map((m) => `
                <div class="module-item ${m.done ? 'done' : ''}">
                  <button class="check-btn toggle-mod ${m.done ? 'checked' : ''}" data-id="${m.id}" aria-label="Toggle module complete">
                    ${m.done ? SF.icon('check') : ''}
                  </button>
                  <span class="module-title" style="flex:1;font-size:14.5px;font-weight:500;">${SF.escapeHtml(m.title)}</span>
                  <button class="btn-icon del-mod" data-id="${m.id}" title="Delete module" style="width:30px;height:30px;color:var(--text-muted);">${SF.icon('trash')}</button>
                </div>
              `).join('')
            }
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">Linked Tasks (${relatedTasks.length})</h2>
              <a href="#/planner" class="btn btn-ghost btn-sm">Open Planner</a>
            </div>
            ${relatedTasks.length === 0
              ? `<p class="text-muted" style="font-size:13.5px;">No tasks linked to this course yet.</p>`
              : relatedTasks.map((t) => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:13.5px;">
                  <span style="${t.status === 'done' ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">${SF.escapeHtml(t.title)}</span>
                  <span class="badge">${SF.formatDate(t.dueDate)}</span>
                </div>
              `).join('')
            }
          </div>

          <div class="card">
            <div class="card-header">
              <h2 class="card-title">Course Notes (${relatedNotes.length})</h2>
              <a href="#/notes" class="btn btn-ghost btn-sm">Open Notes</a>
            </div>
            ${relatedNotes.length === 0
              ? `<p class="text-muted" style="font-size:13.5px;">No notes linked to this course yet.</p>`
              : relatedNotes.map((n) => `
                <a href="#/notes" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:13.5px;font-weight:600;">
                  <span>${SF.escapeHtml(n.title)}</span>
                  <span style="color:var(--text-muted);font-weight:400;">${SF.formatRelativeTime(n.updatedAt)}</span>
                </a>
              `).join('')
            }
          </div>
        </div>
      </div>
    `;

    document.getElementById('app').innerHTML = SF.renderAppShell('/courses', course.code, inner);
    SF.bindAppShell();

    document.getElementById('cd-edit-btn')?.addEventListener('click', () => SF.openCourseModal(course, render));
    document.getElementById('add-module-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('new-module-input');
      const title = input.value.trim();
      if (!title) return;
      course.modules.push({ id: SF.uid('mod'), title, done: false });
      SF.saveState();
      SF.toast('Module added');
      render();
    });
    document.querySelectorAll('.toggle-mod').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mod = course.modules.find((m) => m.id === btn.getAttribute('data-id'));
        if (mod) {
          mod.done = !mod.done;
          if (course.modules.every((m) => m.done)) course.status = 'completed';
          else if (course.status === 'completed') course.status = 'in_progress';
          SF.saveState();
          render();
        }
      });
    });
    document.querySelectorAll('.del-mod').forEach((btn) => {
      btn.addEventListener('click', () => {
        course.modules = course.modules.filter((m) => m.id !== btn.getAttribute('data-id'));
        SF.saveState();
        render();
      });
    });
  };

  render();
};
