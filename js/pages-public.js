/* ==========================================================================
   StudyFlow — Public Landing Page, Auth Page & Legal Info
   ========================================================================== */
window.SF = window.SF || {};

SF.openLegalModal = function (type) {
  const isPrivacy = type === 'privacy';
  SF.openModal({
    title: isPrivacy ? 'Privacy Policy' : 'Terms of Service',
    bodyHtml: isPrivacy
      ? `<div style="display:flex;flex-direction:column;gap:12px;color:var(--text-secondary);font-size:14px;line-height:1.65;">
           <p><strong>Local-First Privacy:</strong> StudyFlow stores all your courses, notes, tasks, flashcards, quiz scores, and study sessions directly in your browser’s <code>localStorage</code>.</p>
           <p>No student data is sold, tracked, or sent to third-party advertising networks. You can export a full JSON backup or wipe all data anytime from <strong>Profile & Settings</strong>.</p>
           <p>If you later connect a managed backend such as Supabase or Firebase, your administrator’s privacy policy and row-level security rules will govern synced data.</p>
         </div>`
      : `<div style="display:flex;flex-direction:column;gap:12px;color:var(--text-secondary);font-size:14px;line-height:1.65;">
           <p>StudyFlow is provided as a student productivity and learning workspace. You retain full ownership of all notes, flashcards, courses, and custom quizzes you create.</p>
           <p>Demo accounts run locally in your browser. For critical exam notes, remember to export periodic JSON backups from Settings.</p>
           <p>Use the platform respectfully and in accordance with your school or university’s academic integrity policies.</p>
         </div>`,
    footerHtml: `<button class="btn btn-primary" id="legal-ok">Got it</button>`,
    onMount: () => document.getElementById('legal-ok').addEventListener('click', SF.closeModal),
  });
};

SF.pages = SF.pages || {};

SF.pages.landing = function () {
  const faqs = [
    {
      q: 'Is StudyFlow free for students?',
      a: 'Yes. Every feature—courses, study planner, smart notes, spaced-repetition flashcards, practice quizzes, and the focus timer—is completely free to use.',
    },
    {
      q: 'Where is my study data saved?',
      a: 'All your data saves automatically inside your browser (localStorage), so it works offline and persists when you close and reopen the tab. You can export or import a JSON backup anytime.',
    },
    {
      q: 'Can I create my own flashcards and practice quizzes?',
      a: 'Absolutely. You can build unlimited flashcard decks, track mastery with keyboard shortcuts, and author custom multiple-choice quizzes with instant explanations.',
    },
    {
      q: 'Does it work on phones and tablets?',
      a: 'Yes. Every page adapts cleanly across desktop, laptop, tablet, and mobile screens with a collapsible navigation drawer and dark mode support.',
    },
    {
      q: 'Can I try the dashboard without signing up?',
      a: 'Click "Try Live Demo" on this page to jump straight into a pre-filled student workspace with sample courses, notes, flashcards, and quizzes.',
    },
  ];

  const html = `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="hero-eyebrow">${SF.icon('sparkles')} Built for focused students</div>
          <h1>Study smarter, <em>stay calm</em>, ace every exam.</h1>
          <p class="hero-sub">
            One distraction-free workspace combining your courses, task planner, markdown notes, 3D flashcards, practice quizzes, and a Pomodoro focus timer.
          </p>
          <div class="hero-actions">
            <a href="#/auth?mode=register" class="btn btn-primary btn-lg">Start Studying Free ${SF.icon('arrowRight')}</a>
            <button class="btn btn-secondary btn-lg" id="hero-demo-btn">${SF.icon('play')} Try Live Demo</button>
          </div>
          <div class="hero-proof">
            <span>${SF.icon('checkCircle')} 100% Free</span>
            <span>${SF.icon('shield')} Private & Local-First</span>
            <span>${SF.icon('clock')} Zero Setup Needed</span>
          </div>
        </div>

        <div class="hero-preview" aria-label="StudyFlow workspace preview">
          <div class="preview-topbar">
            <div class="preview-dots"><span></span><span></span><span></span></div>
            <span class="badge badge-primary">${SF.icon('flame')} 7-day streak</span>
          </div>
          <div class="preview-stat-row">
            <div class="preview-stat">
              <strong>13.4h</strong>
              <small>This week</small>
            </div>
            <div class="preview-stat">
              <strong>4</strong>
              <small>Courses</small>
            </div>
            <div class="preview-stat">
              <strong>86%</strong>
              <small>Quiz avg</small>
            </div>
          </div>
          <div class="preview-timer-box">
            <div>
              <div style="font-size:12px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:0.04em;">Focus Session</div>
              <div class="mono" style="font-size:26px;font-weight:600;margin-top:2px;">25:00</div>
              <div style="font-size:12px;color:var(--text-secondary);">DSA • Binary Heaps</div>
            </div>
            <span class="btn btn-primary btn-sm" style="pointer-events:none;">${SF.icon('play')} Start</span>
          </div>
          <div class="preview-course">
            <span class="course-dot" style="background:#1E5641"></span>
            <div style="flex:1">
              <div style="font-size:13.5px;font-weight:700;">Data Structures & Algorithms</div>
              <div class="progress-track" style="margin-top:5px;"><div class="progress-fill" style="width:50%;background:#1E5641"></div></div>
            </div>
            <span class="mono" style="font-size:12px;color:var(--text-muted);">50%</span>
          </div>
          <div class="preview-course">
            <span class="course-dot" style="background:#D97736"></span>
            <div style="flex:1">
              <div style="font-size:13.5px;font-weight:700;">Calculus II: Series & Integrals</div>
              <div class="progress-track" style="margin-top:5px;"><div class="progress-fill" style="width:80%;background:#D97736"></div></div>
            </div>
            <span class="mono" style="font-size:12px;color:var(--text-muted);">80%</span>
          </div>
          <div class="preview-course">
            <span class="course-dot" style="background:#285D8F"></span>
            <div style="flex:1">
              <div style="font-size:13.5px;font-weight:700;">Cell Biology & Genetics</div>
              <div class="progress-track" style="margin-top:5px;"><div class="progress-fill" style="width:50%;background:#285D8F"></div></div>
            </div>
            <span class="mono" style="font-size:12px;color:var(--text-muted);">50%</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="features">
      <div class="container">
        <div class="section-head">
          <span class="badge badge-primary">Everything You Need</span>
          <h2>Replace five cluttered tabs with one study desk.</h2>
          <p>Every tool is wired together around your courses so you always know what to study next.</p>
        </div>
        <div class="features-grid">
          ${[
            ['book', 'Course Tracker', 'Add subjects, syllabi, target grades, and interactive module checklists that calculate your live progress.'],
            ['checkSquare', 'Study Planner', 'Switch between list and Kanban board views. Prioritize assignments, filter by course, and clear due dates.'],
            ['fileText', 'Smart Notes', 'Distraction-free note editor with live Markdown preview, pinning, course links, tags, and instant search.'],
            ['layers', '3D Flashcards', 'Build active-recall decks with smooth flip animations, keyboard shortcuts, and mastery tracking.'],
            ['award', 'Practice Quizzes', 'Take timed-style multiple-choice drills with instant explanations, or create custom quizzes for any exam.'],
            ['timer', 'Focus Timer & Audio', 'Customizable Pomodoro studio with built-in gentle rain and brown noise synthesis—no extra tabs needed.'],
          ].map(([icon, title, desc]) => `
            <div class="card card-hover">
              <div class="feature-icon">${SF.icon(icon)}</div>
              <h3 style="font-size:17px;font-weight:700;margin-bottom:6px;">${title}</h3>
              <p style="font-size:14.5px;color:var(--text-secondary);line-height:1.6;">${desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="how">
      <div class="container">
        <div class="section-head">
          <span class="badge badge-accent">Simple Workflow</span>
          <h2>From syllabus to exam day in three steps.</h2>
          <p>Designed to feel effortless from your very first study session.</p>
        </div>
        <div class="steps-grid">
          <div class="card">
            <div class="step-num">1</div>
            <h3 style="font-size:17px;font-weight:700;margin-bottom:8px;">Organize your courses</h3>
            <p style="font-size:14.5px;color:var(--text-secondary);">Add your semester classes and break each syllabus into checkable modules with deadlines.</p>
          </div>
          <div class="card">
            <div class="step-num">2</div>
            <h3 style="font-size:17px;font-weight:700;margin-bottom:8px;">Practice actively</h3>
            <p style="font-size:14.5px;color:var(--text-secondary);">Turn lecture notes into flashcard decks and quick quizzes so concepts actually stick.</p>
          </div>
          <div class="card">
            <div class="step-num">3</div>
            <h3 style="font-size:17px;font-weight:700;margin-bottom:8px;">Stay consistent</h3>
            <p style="font-size:14.5px;color:var(--text-secondary);">Log deep-work Pomodoro blocks and watch your weekly study chart and streak grow.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="testimonials">
      <div class="container">
        <div class="section-head">
          <span class="badge badge-primary">Student Stories</span>
          <h2>Loved by students who value quiet focus.</h2>
        </div>
        <div class="testimonials-grid">
          ${[
            ['"The combination of flashcards, quizzes, and a built-in Pomodoro timer saved me hours during midterms."', 'Riya Patel', 'B.Tech Computer Science'],
            ['"Finally a study app that looks calm instead of overwhelming. My entire semester stays organized in one place."', 'Daniel Brooks', 'Pre-Med & Biology'],
            ['"I love that my notes and decks load instantly offline and I can back everything up as a JSON file."', 'Mei-Ling Zhou', 'Applied Mathematics'],
          ].map(([quote, name, role]) => `
            <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
              <div>
                <div style="display:flex;gap:3px;color:var(--accent);margin-bottom:12px;">
                  ${SF.icon('star').replace('<svg ', '<svg width="15" height="15" ').repeat(5)}
                </div>
                <p style="font-size:15px;line-height:1.65;color:var(--text);">${quote}</p>
              </div>
              <div>
                <div style="font-weight:700;font-size:14px;">${name}</div>
                <div style="font-size:12.5px;color:var(--text-muted);">${role}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container">
        <div class="section-head">
          <span class="badge badge-primary">FAQ</span>
          <h2>Common questions</h2>
        </div>
        <div class="faq-list">
          ${faqs.map((item, idx) => `
            <div class="faq-item ${idx === 0 ? 'open' : ''}">
              <button class="faq-q" type="button">
                <span>${item.q}</span>
                ${SF.icon('chevronDown')}
              </button>
              <div class="faq-a">${item.a}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:16px;">
      <div class="container">
        <div class="cta-banner">
          <h2>Ready for your best semester yet?</h2>
          <p>Step into a calm, structured study workspace with sample courses ready to explore or customize in seconds.</p>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
            <a href="#/auth?mode=register" class="btn btn-lg" style="background:#fff;color:#1E5641;">Create Free Account ${SF.icon('arrowRight')}</a>
            <button class="btn btn-lg" id="cta-demo-btn" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.3);">Explore Demo</button>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('app').innerHTML = SF.renderPublicShell(html);
  SF.bindPublicShell();

  const enterDemo = () => {
    SF.state.session.isAuthenticated = true;
    SF.saveState();
    SF.toast('Welcome to the StudyFlow demo workspace!');
    location.hash = '#/dashboard';
  };
  document.getElementById('hero-demo-btn')?.addEventListener('click', enterDemo);
  document.getElementById('cta-demo-btn')?.addEventListener('click', enterDemo);

  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.faq-item').classList.toggle('open'));
  });
};

SF.pages.auth = function (params) {
  let mode = params.mode === 'register' ? 'register' : 'login';

  const render = () => {
    document.getElementById('app').innerHTML = `
      <div class="auth-page">
        <div class="auth-side-visual">
          <div>${SF.renderBrand('#/').replace('<span>StudyFlow</span>', '<span style="color:#fff">StudyFlow</span>')}</div>
          <div style="max-width:440px;">
            <p class="serif" style="font-size:30px;line-height:1.3;font-style:italic;margin-bottom:20px;">
              “Small, focused sessions every day beat last-minute cramming every single time.”
            </p>
            <div style="display:flex;flex-direction:column;gap:12px;color:rgba(255,255,255,0.88);font-size:14.5px;">
              <div style="display:flex;align-items:center;gap:10px;">${SF.icon('checkCircle')} Track courses, modules & target grades</div>
              <div style="display:flex;align-items:center;gap:10px;">${SF.icon('checkCircle')} Active recall flashcards & instant quizzes</div>
              <div style="display:flex;align-items:center;gap:10px;">${SF.icon('checkCircle')} Built-in Pomodoro focus timer & streak</div>
            </div>
          </div>
          <div style="font-size:13px;color:rgba(255,255,255,0.7);">Local-first demo auth • All data stays on your device</div>
        </div>

        <div class="auth-form-wrap">
          <div class="auth-card">
            <div style="margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;">
              <a href="#/" class="btn btn-ghost btn-sm" style="margin-left:-10px;">${SF.icon('arrowLeft')} Back home</a>
              <button class="btn-icon" id="auth-theme-btn" aria-label="Toggle theme">${SF.icon(SF.state.theme === 'dark' ? 'sun' : 'moon')}</button>
            </div>
            <h1 style="font-size:28px;font-weight:800;letter-spacing:-0.025em;">
              ${mode === 'login' ? 'Welcome back' : 'Create your study desk'}
            </h1>
            <p style="color:var(--text-secondary);font-size:14.5px;margin-top:4px;">
              ${mode === 'login' ? 'Sign in to continue where you left off.' : 'Get organized in less than a minute.'}
            </p>

            <div class="auth-tabs" role="tablist">
              <button class="auth-tab ${mode === 'login' ? 'active' : ''}" data-mode="login" type="button">Log In</button>
              <button class="auth-tab ${mode === 'register' ? 'active' : ''}" data-mode="register" type="button">Create Account</button>
            </div>

            <form id="auth-form" novalidate>
              ${mode === 'register' ? `
                <div class="field">
                  <label for="auth-name">Full name</label>
                  <input class="input" id="auth-name" type="text" placeholder="e.g. Maya Verma" required />
                </div>
                <div class="field">
                  <label for="auth-major">Major / Grade level</label>
                  <input class="input" id="auth-major" type="text" placeholder="e.g. Computer Science • Year 2" />
                </div>
              ` : ''}
              <div class="field">
                <label for="auth-email">Email address</label>
                <input class="input" id="auth-email" type="email" placeholder="you@university.edu" value="${mode === 'login' ? 'aarav.sharma@university.edu' : ''}" required />
              </div>
              <div class="field">
                <label for="auth-password">Password</label>
                <input class="input" id="auth-password" type="password" placeholder="At least 6 characters" value="${mode === 'login' ? 'study123' : ''}" required />
              </div>
              ${mode === 'register' ? `
                <div class="field">
                  <label for="auth-confirm">Confirm password</label>
                  <input class="input" id="auth-confirm" type="password" placeholder="Re-enter your password" required />
                </div>
              ` : ''}
              <div id="auth-error" class="field-error" style="margin-bottom:10px;min-height:18px;"></div>
              <button class="btn btn-primary" type="submit" style="width:100%;height:44px;">
                ${mode === 'login' ? 'Sign In' : 'Create Free Account'} ${SF.icon('arrowRight')}
              </button>
            </form>

            <div class="divider">OR</div>
            <button class="btn btn-secondary" id="auth-demo-btn" type="button" style="width:100%;height:42px;">
              ${SF.icon('sparkles')} Continue as Demo Student
            </button>
            <p style="font-size:12px;color:var(--text-muted);text-align:center;margin-top:16px;">
              Demo credentials: <code>aarav.sharma@university.edu</code> / <code>study123</code>
            </p>
          </div>
        </div>
      </div>
    `;

    document.getElementById('auth-theme-btn')?.addEventListener('click', () => {
      SF.state.theme = SF.state.theme === 'dark' ? 'light' : 'dark';
      SF.saveState();
      SF.applyTheme();
      render();
    });

    document.querySelectorAll('.auth-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        mode = tab.getAttribute('data-mode');
        render();
      });
    });

    document.getElementById('auth-demo-btn')?.addEventListener('click', () => {
      SF.state.session.isAuthenticated = true;
      SF.state.session.user = {
        id: 'user_demo',
        name: SF.state.users[0].name,
        email: SF.state.users[0].email,
        school: SF.state.users[0].school,
        major: SF.state.users[0].major,
        bio: SF.state.users[0].bio,
        dailyGoalHours: SF.state.users[0].dailyGoalHours,
      };
      SF.saveState();
      SF.toast('Signed in as Demo Student');
      location.hash = '#/dashboard';
      SF.fetchUserDetailsFromWebhook().then((r) => {
        if (r.ok && r.updatedFields && r.updatedFields.length) {
          SF.toast(`Synced user profile from n8n (${r.updatedFields.join(', ')})`);
          if (location.hash === '#/dashboard') SF.pages.dashboard();
        }
      });
    });

    document.getElementById('auth-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('auth-error');
      const email = document.getElementById('auth-email').value.trim().toLowerCase();
      const password = document.getElementById('auth-password').value;

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errEl.textContent = 'Please enter a valid email address.';
        return;
      }
      if (!password || password.length < 6) {
        errEl.textContent = 'Password must be at least 6 characters long.';
        return;
      }

      if (mode === 'register') {
        const name = document.getElementById('auth-name').value.trim();
        const major = document.getElementById('auth-major').value.trim() || 'Student';
        const confirm = document.getElementById('auth-confirm').value;
        if (!name) {
          errEl.textContent = 'Please enter your full name.';
          return;
        }
        if (password !== confirm) {
          errEl.textContent = 'Passwords do not match.';
          return;
        }
        if (SF.state.users.some((u) => u.email === email)) {
          errEl.textContent = 'An account with this email already exists.';
          return;
        }
        const newUser = {
          id: SF.uid('user'),
          name,
          email,
          passwordHash: SF.simpleHash(password),
          school: '',
          major,
          bio: '',
          dailyGoalHours: 3,
        };
        SF.state.users.push(newUser);
        const { passwordHash, ...safeUser } = newUser;
        SF.state.session = { isAuthenticated: true, user: safeUser };
        SF.saveState();
        SF.toast(`Welcome to StudyFlow, ${name}!`);
        location.hash = '#/dashboard';
        SF.fetchUserDetailsFromWebhook({ email, name }).then((r) => {
          if (r.ok && r.updatedFields && r.updatedFields.length) {
            SF.toast(`Synced user details from n8n`);
            if (location.hash === '#/dashboard') SF.pages.dashboard();
          }
        });
      } else {
        const match = SF.state.users.find(
          (u) => u.email === email && u.passwordHash === SF.simpleHash(password)
        );
        if (!match) {
          errEl.textContent = 'Invalid email or password. Try the demo student button below.';
          return;
        }
        const { passwordHash, ...safeUser } = match;
        SF.state.session = { isAuthenticated: true, user: safeUser };
        SF.saveState();
        SF.toast(`Welcome back, ${safeUser.name}!`);
        location.hash = '#/dashboard';
        SF.fetchUserDetailsFromWebhook({ email, name: safeUser.name }).then((r) => {
          if (r.ok && r.updatedFields && r.updatedFields.length) {
            SF.toast(`Synced user details from n8n`);
            if (location.hash === '#/dashboard') SF.pages.dashboard();
          }
        });
      }
    });
  };

  render();
};
