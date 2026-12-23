/* ==========================================================================
   StudyFlow — Focus Timer (Pomodoro + Web Audio Ambient) & Settings Page
   ========================================================================== */
window.SF = window.SF || {};
SF.pages = SF.pages || {};

SF.timer = {
  mode: 'focus', // focus | short | long
  remainingSec: (SF.state.settings.focusMinutes || 25) * 60,
  totalSec: (SF.state.settings.focusMinutes || 25) * 60,
  running: false,
  intervalId: null,
  focusTaskId: '',
  ambientType: 'off', // off | rain | brown
  audioCtx: null,
  noiseNode: null,
  gainNode: null,
};

SF.timerGetDuration = function (mode) {
  const s = SF.state.settings;
  if (mode === 'short') return (s.shortBreakMinutes || 5) * 60;
  if (mode === 'long') return (s.longBreakMinutes || 15) * 60;
  return (s.focusMinutes || 25) * 60;
};

SF.playChime = function () {
  if (!SF.state.settings.soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.7);
    });
  } catch (_) {}
};

SF.setAmbientSound = function (type) {
  SF.timer.ambientType = type;
  if (SF.timer.noiseNode) {
    try { SF.timer.noiseNode.stop(); } catch (_) {}
    SF.timer.noiseNode = null;
  }
  if (type === 'off') return;

  try {
    if (!SF.timer.audioCtx) {
      SF.timer.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = SF.timer.audioCtx;
    if (ctx.state === 'suspended') ctx.resume();

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown') {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      } else {
        data[i] = white * 0.25;
      }
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = type === 'brown' ? 380 : 1200;

    const gain = ctx.createGain();
    gain.gain.value = type === 'brown' ? 0.18 : 0.12;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    SF.timer.noiseNode = noise;
    SF.timer.gainNode = gain;
  } catch (_) {
    SF.toast('Audio playback is blocked in this browser.', 'warning');
  }
};

SF.formatMMSS = function (sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

SF.updateTimerUI = function () {
  const display = document.getElementById('timer-display');
  const ring = document.getElementById('timer-progress-ring');
  const t = SF.timer;
  if (display) display.textContent = SF.formatMMSS(t.remainingSec);
  if (ring) {
    const circumference = 2 * Math.PI * 116;
    const progress = t.totalSec > 0 ? (t.totalSec - t.remainingSec) / t.totalSec : 0;
    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${circumference * (1 - progress)}`;
  }
  if (t.running) {
    document.title = `${SF.formatMMSS(t.remainingSec)} • StudyFlow`;
  } else {
    document.title = 'StudyFlow — Focused Learning & Student Study Platform';
  }
};

SF.startTimer = function () {
  if (SF.timer.running) return;
  SF.timer.running = true;
  SF.timer.intervalId = setInterval(() => {
    if (SF.timer.remainingSec > 0) {
      SF.timer.remainingSec -= 1;
      SF.updateTimerUI();
    } else {
      SF.completeTimerSession();
    }
  }, 1000);
};

SF.pauseTimer = function () {
  SF.timer.running = false;
  if (SF.timer.intervalId) {
    clearInterval(SF.timer.intervalId);
    SF.timer.intervalId = null;
  }
  SF.updateTimerUI();
};

SF.completeTimerSession = function () {
  SF.pauseTimer();
  SF.playChime();
  if (SF.timer.mode === 'focus') {
    const mins = Math.round(SF.timer.totalSec / 60);
    const task = SF.state.tasks.find((x) => x.id === SF.timer.focusTaskId);
    SF.logStudyMinutes(mins, task ? task.title : 'Pomodoro Focus Session');
    SF.toast(`Great job! Logged ${mins} minutes of focused study.`);
    SF.timer.mode = 'short';
  } else {
    SF.toast('Break complete! Ready for another focus block.');
    SF.timer.mode = 'focus';
  }
  SF.timer.totalSec = SF.timerGetDuration(SF.timer.mode);
  SF.timer.remainingSec = SF.timer.totalSec;
  if (location.hash === '#/focus') SF.pages.focus();
};

SF.pages.focus = function () {
  const t = SF.timer;
  const circumference = 2 * Math.PI * 116;
  const progress = t.totalSec > 0 ? (t.totalSec - t.remainingSec) / t.totalSec : 0;
  const pendingTasks = SF.state.tasks.filter((x) => x.status !== 'done');
  const todaySessions = SF.state.studyLog.filter((e) => e.date === SF.todayISO()).reverse();
  const todayMins = todaySessions.reduce((acc, e) => acc + e.minutes, 0);

  const inner = `
    <div class="page-header">
      <div>
        <h1>Focus Timer</h1>
        <p>Deep-work Pomodoro sessions that automatically log to your dashboard & streak.</p>
      </div>
      <span class="badge badge-accent" style="font-size:13px;padding:6px 14px;">${SF.icon('clock')} ${todayMins} min logged today</span>
    </div>

    <div class="focus-grid">
      <div class="card timer-card">
        <div class="segmented" role="tablist">
          <button type="button" class="mode-btn ${t.mode === 'focus' ? 'active' : ''}" data-mode="focus">Focus (${SF.state.settings.focusMinutes}m)</button>
          <button type="button" class="mode-btn ${t.mode === 'short' ? 'active' : ''}" data-mode="short">Short Break (${SF.state.settings.shortBreakMinutes}m)</button>
          <button type="button" class="mode-btn ${t.mode === 'long' ? 'active' : ''}" data-mode="long">Long Break (${SF.state.settings.longBreakMinutes}m)</button>
        </div>

        <div class="timer-ring-wrap">
          <svg viewBox="0 0 264 264">
            <circle cx="132" cy="132" r="116" fill="none" stroke="var(--bg-subtle)" stroke-width="12" />
            <circle id="timer-progress-ring" cx="132" cy="132" r="116" fill="none"
              stroke="${t.mode === 'focus' ? 'var(--primary)' : 'var(--accent)'}"
              stroke-width="12" stroke-linecap="round"
              style="stroke-dasharray:${circumference};stroke-dashoffset:${circumference * (1 - progress)};transition:stroke-dashoffset 0.35s linear;" />
          </svg>
          <div class="timer-ring-center">
            <div class="timer-display" id="timer-display">${SF.formatMMSS(t.remainingSec)}</div>
            <div style="font-size:13px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.08em;margin-top:4px;">
              ${t.mode === 'focus' ? 'Focus Mode' : t.mode === 'short' ? 'Short Break' : 'Long Break'}
            </div>
          </div>
        </div>

        <div class="timer-controls">
          <button class="btn btn-secondary btn-icon" id="timer-reset-btn" title="Reset timer" style="width:44px;height:44px;">${SF.icon('rotate')}</button>
          <button class="btn btn-primary btn-lg" id="timer-toggle-btn" style="min-width:150px;">
            ${SF.icon(t.running ? 'pause' : 'play')} ${t.running ? 'Pause' : 'Start Focus'}
          </button>
          <button class="btn btn-secondary btn-icon" id="timer-skip-btn" title="Complete & log session" style="width:44px;height:44px;">${SF.icon('skip')}</button>
        </div>

        <div style="width:100%;max-width:360px;margin-top:26px;text-align:left;">
          <label for="focus-task-select" style="display:block;font-size:12.5px;font-weight:700;color:var(--text-muted);margin-bottom:6px;">FOCUSING ON</label>
          <select class="select" id="focus-task-select">
            <option value="">General study session</option>
            ${pendingTasks.map((x) => `<option value="${x.id}" ${t.focusTaskId === x.id ? 'selected' : ''}>${SF.escapeHtml(x.title)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:18px;">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${SF.icon('volume').replace('<svg ', '<svg width="17" height="17" style="display:inline;vertical-align:-3px;margin-right:6px;" ')}Ambient Sound</h2>
          </div>
          <p style="font-size:13.5px;color:var(--text-secondary);margin-bottom:12px;">Generated offline via Web Audio API to help mask distractions.</p>
          <div class="sound-pills">
            ${[['off', 'Off'], ['rain', 'Soft Rain'], ['brown', 'Warm Brown Noise']].map(([key, label]) => `
              <button type="button" class="sound-pill ${t.ambientType === key ? 'active' : ''}" data-sound="${key}">${label}</button>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Today’s Sessions</h2>
            <span class="badge badge-primary">${todaySessions.length}</span>
          </div>
          ${todaySessions.length === 0
            ? `<p class="text-muted" style="font-size:13.5px;">Complete your first focus session today to log it here.</p>`
            : todaySessions.map((s) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);font-size:13.5px;">
                <span style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:75%;">${SF.escapeHtml(s.label)}</span>
                <span class="mono badge badge-success">${s.minutes}m</span>
              </div>
            `).join('')
          }
        </div>
      </div>
    </div>
  `;

  document.getElementById('app').innerHTML = SF.renderAppShell('/focus', 'Focus Timer', inner);
  SF.bindAppShell();

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      SF.pauseTimer();
      t.mode = btn.getAttribute('data-mode');
      t.totalSec = SF.timerGetDuration(t.mode);
      t.remainingSec = t.totalSec;
      SF.pages.focus();
    });
  });

  document.getElementById('timer-toggle-btn')?.addEventListener('click', () => {
    if (t.running) SF.pauseTimer();
    else SF.startTimer();
    SF.pages.focus();
  });

  document.getElementById('timer-reset-btn')?.addEventListener('click', () => {
    SF.pauseTimer();
    t.totalSec = SF.timerGetDuration(t.mode);
    t.remainingSec = t.totalSec;
    SF.updateTimerUI();
  });

  document.getElementById('timer-skip-btn')?.addEventListener('click', () => {
    SF.completeTimerSession();
  });

  document.getElementById('focus-task-select')?.addEventListener('change', (e) => {
    t.focusTaskId = e.target.value;
  });

  document.querySelectorAll('.sound-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      SF.setAmbientSound(btn.getAttribute('data-sound'));
      SF.pages.focus();
    });
  });
};

/* ---------- Profile & Settings ---------- */
SF.pages.settings = function () {
  const u = SF.state.session.user;
  const s = SF.state.settings;

  const inner = `
    <div class="page-header">
      <div>
        <h1>Profile & Settings</h1>
        <p>Customize your study goals, timer defaults, appearance, and backups.</p>
      </div>
    </div>

    <div class="settings-grid">
      <div class="card">
        <h2 class="card-title" style="margin-bottom:16px;">Student Profile</h2>
        <form id="profile-form">
          <div class="field">
            <label for="p-name">Full name</label>
            <input class="input" id="p-name" value="${SF.escapeHtml(u.name)}" required />
          </div>
          <div class="form-row">
            <div class="field">
              <label for="p-major">Major / Grade</label>
              <input class="input" id="p-major" value="${SF.escapeHtml(u.major || '')}" />
            </div>
            <div class="field">
              <label for="p-goal">Daily study goal (hours)</label>
              <input class="input" id="p-goal" type="number" min="1" max="16" value="${u.dailyGoalHours || 4}" />
            </div>
          </div>
          <div class="field">
            <label for="p-school">School / University</label>
            <input class="input" id="p-school" value="${SF.escapeHtml(u.school || '')}" />
          </div>
          <div class="field">
            <label for="p-bio">Short bio</label>
            <textarea class="textarea" id="p-bio" rows="2">${SF.escapeHtml(u.bio || '')}</textarea>
          </div>
          <button class="btn btn-primary" type="submit">Save Profile</button>
        </form>
      </div>

      <div style="display:flex;flex-direction:column;gap:20px;">
        <div class="card">
          <h2 class="card-title" style="margin-bottom:16px;">Timer & Appearance</h2>
          <form id="prefs-form">
            <div class="form-row">
              <div class="field">
                <label for="s-focus">Focus (min)</label>
                <input class="input" id="s-focus" type="number" min="5" max="120" value="${s.focusMinutes}" />
              </div>
              <div class="field">
                <label for="s-short">Short break (min)</label>
                <input class="input" id="s-short" type="number" min="1" max="30" value="${s.shortBreakMinutes}" />
              </div>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="s-long">Long break (min)</label>
                <input class="input" id="s-long" type="number" min="5" max="60" value="${s.longBreakMinutes}" />
              </div>
              <div class="field">
                <label for="s-theme">Theme</label>
                <select class="select" id="s-theme">
                  <option value="light" ${SF.state.theme === 'light' ? 'selected' : ''}>Light Paper</option>
                  <option value="dark" ${SF.state.theme === 'dark' ? 'selected' : ''}>Dark Forest</option>
                </select>
              </div>
            </div>
            <label style="display:flex;align-items:center;gap:10px;font-size:14px;font-weight:500;margin-bottom:16px;cursor:pointer;">
              <input type="checkbox" id="s-sound" ${s.soundEnabled ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--primary);" />
              Play gentle chime when timer finishes
            </label>
            <button class="btn btn-primary" type="submit">Save Preferences</button>
          </form>
        </div>

        <div class="card">
          <h2 class="card-title" style="margin-bottom:8px;">n8n Webhook — Fetch User Details</h2>
          <p style="font-size:13.5px;color:var(--text-secondary);margin-bottom:14px;">Connected to your n8n webhook to automatically fetch and update user profile details on sign-in or on demand.</p>
          <div class="field">
            <label for="n8n-url">Webhook URL</label>
            <input class="input mono" id="n8n-url" style="font-size:12.5px;" value="${SF.escapeHtml(s.n8nWebhookUrl || SF.DEFAULT_N8N_WEBHOOK)}" placeholder="https://your-instance.app.n8n.cloud/webhook/..." />
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;">
            <select class="select" id="n8n-method" style="width:auto;min-width:105px;">
              <option value="POST" ${(s.n8nWebhookMethod || 'POST') === 'POST' ? 'selected' : ''}>POST</option>
              <option value="GET" ${s.n8nWebhookMethod === 'GET' ? 'selected' : ''}>GET</option>
            </select>
            <button class="btn btn-primary btn-sm" type="button" id="n8n-fetch-btn">${SF.icon('download')} Fetch User Details</button>
            <button class="btn btn-secondary btn-sm" type="button" id="n8n-save-btn">Save URL</button>
          </div>
          <div id="n8n-status" style="font-size:12.5px;color:var(--text-muted);">
            ${s.n8nLastSync
              ? `Last sync: ${SF.formatRelativeTime(s.n8nLastSync)} — ${s.n8nLastResponse?.ok ? `<span style="color:var(--success);font-weight:600;">Success (HTTP ${s.n8nLastResponse.status})</span>` : `<span style="color:var(--danger);font-weight:600;">Failed</span>`}`
              : 'Not synced yet.'}
          </div>
          ${s.n8nLastResponse
            ? `<pre class="mono" style="margin-top:10px;padding:10px 12px;background:var(--bg-subtle);border:1px solid var(--border);border-radius:var(--radius-sm);font-size:11.5px;max-height:150px;overflow:auto;white-space:pre-wrap;word-break:break-word;">${SF.escapeHtml(JSON.stringify(s.n8nLastResponse, null, 2))}</pre>`
            : ''}
        </div>

        <div class="card">
          <h2 class="card-title" style="margin-bottom:8px;">Data Backup & Management</h2>
          <p style="font-size:13.5px;color:var(--text-secondary);margin-bottom:16px;">Export a JSON backup of all your courses, notes, flashcards, tasks, and quiz history.</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button class="btn btn-secondary btn-sm" id="export-btn">${SF.icon('download')} Export JSON</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${SF.icon('upload')} Import JSON
              <input type="file" id="import-input" accept="application/json" style="display:none;" />
            </label>
            <button class="btn btn-ghost btn-sm" id="reset-demo-btn" style="color:var(--danger);">${SF.icon('rotate')} Reset Demo Data</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('app').innerHTML = SF.renderAppShell('/settings', 'Profile & Settings', inner);
  SF.bindAppShell();

  document.getElementById('profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    u.name = document.getElementById('p-name').value.trim() || u.name;
    u.major = document.getElementById('p-major').value.trim();
    u.school = document.getElementById('p-school').value.trim();
    u.bio = document.getElementById('p-bio').value.trim();
    u.dailyGoalHours = Math.max(1, Math.min(16, Number(document.getElementById('p-goal').value) || 4));
    SF.saveState();
    SF.toast('Profile saved!');
    SF.pages.settings();
  });

  document.getElementById('prefs-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    s.focusMinutes = Math.max(5, Math.min(120, Number(document.getElementById('s-focus').value) || 25));
    s.shortBreakMinutes = Math.max(1, Math.min(30, Number(document.getElementById('s-short').value) || 5));
    s.longBreakMinutes = Math.max(5, Math.min(60, Number(document.getElementById('s-long').value) || 15));
    s.soundEnabled = document.getElementById('s-sound').checked;
    SF.state.theme = document.getElementById('s-theme').value;
    SF.pauseTimer();
    SF.timer.totalSec = SF.timerGetDuration(SF.timer.mode);
    SF.timer.remainingSec = SF.timer.totalSec;
    SF.saveState();
    SF.applyTheme();
    SF.toast('Preferences updated!');
    SF.pages.settings();
  });

  document.getElementById('n8n-save-btn')?.addEventListener('click', () => {
    s.n8nWebhookUrl = document.getElementById('n8n-url').value.trim();
    s.n8nWebhookMethod = document.getElementById('n8n-method').value;
    SF.saveState();
    SF.toast('n8n webhook settings saved!');
  });

  document.getElementById('n8n-fetch-btn')?.addEventListener('click', async () => {
    const btn = document.getElementById('n8n-fetch-btn');
    s.n8nWebhookUrl = document.getElementById('n8n-url').value.trim();
    s.n8nWebhookMethod = document.getElementById('n8n-method').value;
    SF.saveState();
    btn.disabled = true;
    btn.textContent = 'Fetching...';
    const result = await SF.fetchUserDetailsFromWebhook();
    if (result.ok) {
      const msg = result.updatedFields?.length
        ? `User details updated (${result.updatedFields.join(', ')})`
        : 'Webhook responded! See response preview below.';
      SF.toast(msg);
    } else {
      SF.toast(result.error || 'Webhook fetch failed.', 'error');
    }
    SF.pages.settings();
  });

  document.getElementById('export-btn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(SF.state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyflow-backup-${SF.todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    SF.toast('Backup exported');
  });

  document.getElementById('import-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.courses || !parsed.tasks) throw new Error('Invalid backup format');
        SF.state = parsed;
        SF.saveState();
        SF.applyTheme();
        SF.toast('Backup imported successfully!');
        SF.pages.settings();
      } catch (_) {
        SF.toast('Invalid JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('reset-demo-btn')?.addEventListener('click', () => {
    SF.confirm({
      title: 'Reset to default demo data?',
      message: 'This replaces your current courses, notes, flashcards, tasks, and quiz history with the original StudyFlow sample data.',
      confirmLabel: 'Reset Data',
      onConfirm: () => {
        const wasAuth = SF.state.session.isAuthenticated;
        SF.state = SF.createSeedData();
        SF.state.session.isAuthenticated = wasAuth;
        SF.saveState();
        SF.applyTheme();
        SF.toast('Demo data restored');
        SF.pages.settings();
      },
    });
  });
};
