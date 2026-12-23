/* ==========================================================================
   StudyFlow — Data Store, Seed Data & LocalStorage Persistence
   ========================================================================== */
window.SF = window.SF || {};

SF.STORAGE_KEY = 'studyflow_state_v1';

SF.uid = function (prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
};

SF.todayISO = function () {
  const d = new Date();
  return d.toISOString().slice(0, 10);
};

SF.offsetDateISO = function (daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
};

SF.createSeedData = function () {
  const c1 = 'course_cs';
  const c2 = 'course_calc';
  const c3 = 'course_bio';
  const c4 = 'course_hist';

  return {
    theme: 'light',
    session: {
      isAuthenticated: false,
      user: {
        id: 'user_demo',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@university.edu',
        school: 'National Institute of Technology',
        major: 'Computer Science • Year 2',
        bio: 'Focused on algorithms, calculus, and building calm study habits.',
        dailyGoalHours: 4,
      },
    },
    users: [
      {
        id: 'user_demo',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@university.edu',
        passwordHash: SF.simpleHash('study123'),
        school: 'National Institute of Technology',
        major: 'Computer Science • Year 2',
        bio: 'Focused on algorithms, calculus, and building calm study habits.',
        dailyGoalHours: 4,
      },
    ],
    settings: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      soundEnabled: true,
      n8nWebhookUrl: 'https://tanwar.app.n8n.cloud/webhook/5d6da0b4-af91-4d3c-bdca-0af735e8fa6e',
      n8nWebhookMethod: 'POST',
      n8nLastSync: null,
      n8nLastResponse: null,
    },
    streak: {
      current: 7,
      best: 14,
      lastStudyDate: SF.todayISO(),
    },
    courses: [
      {
        id: c1,
        title: 'Data Structures & Algorithms',
        code: 'CS-204',
        instructor: 'Prof. Elena Vance',
        schedule: 'Mon / Wed • 10:00 AM',
        semester: 'Fall 2026',
        targetGrade: 'A',
        color: '#1E5641',
        status: 'in_progress',
        modules: [
          { id: 'm1', title: 'Asymptotic Analysis & Big-O', done: true },
          { id: 'm2', title: 'Arrays, Linked Lists & Stacks', done: true },
          { id: 'm3', title: 'Binary Search Trees & AVL', done: true },
          { id: 'm4', title: 'Heaps & Priority Queues', done: false },
          { id: 'm5', title: 'Graph Traversal (BFS / DFS)', done: false },
          { id: 'm6', title: 'Dynamic Programming Patterns', done: false },
        ],
      },
      {
        id: c2,
        title: 'Calculus II: Integration & Series',
        code: 'MATH-102',
        instructor: 'Dr. Marcus Chen',
        schedule: 'Tue / Thu • 11:30 AM',
        semester: 'Fall 2026',
        targetGrade: 'A-',
        color: '#D97736',
        status: 'in_progress',
        modules: [
          { id: 'm7', title: 'Integration by Parts', done: true },
          { id: 'm8', title: 'Trigonometric Substitution', done: true },
          { id: 'm9', title: 'Improper Integrals', done: true },
          { id: 'm10', title: 'Convergence Tests & Series', done: true },
          { id: 'm11', title: 'Taylor & Maclaurin Polynomials', done: false },
        ],
      },
      {
        id: c3,
        title: 'Cell Biology & Genetics',
        code: 'BIO-115',
        instructor: 'Dr. Priya Nair',
        schedule: 'Mon / Fri • 2:00 PM',
        semester: 'Fall 2026',
        targetGrade: 'A',
        color: '#285D8F',
        status: 'in_progress',
        modules: [
          { id: 'm12', title: 'Cell Membrane & Transport', done: true },
          { id: 'm13', title: 'Cellular Respiration & ATP', done: true },
          { id: 'm14', title: 'Mitosis & Meiosis', done: false },
          { id: 'm15', title: 'DNA Replication & Transcription', done: false },
        ],
      },
      {
        id: c4,
        title: 'Modern World History',
        code: 'HIST-210',
        instructor: 'Prof. David Kim',
        schedule: 'Wed • 3:30 PM',
        semester: 'Fall 2026',
        targetGrade: 'A',
        color: '#7A4E7D',
        status: 'completed',
        modules: [
          { id: 'm16', title: 'The Industrial Revolution', done: true },
          { id: 'm17', title: 'Age of Revolutions', done: true },
          { id: 'm18', title: '20th Century Global Shifts', done: true },
          { id: 'm19', title: 'Post-War Institutions', done: true },
        ],
      },
    ],
    tasks: [
      {
        id: 't1',
        title: 'Solve 5 binary heap practice problems',
        courseId: c1,
        dueDate: SF.todayISO(),
        priority: 'high',
        status: 'todo',
        notes: 'Focus on heapify time complexity and priority queue implementation.',
      },
      {
        id: 't2',
        title: 'Complete Taylor Series worksheet #7',
        courseId: c2,
        dueDate: SF.offsetDateISO(1),
        priority: 'high',
        status: 'in_progress',
        notes: 'Questions 4 through 10.',
      },
      {
        id: 't3',
        title: 'Read Chapter 8: Cellular Respiration notes',
        courseId: c3,
        dueDate: SF.offsetDateISO(2),
        priority: 'medium',
        status: 'todo',
        notes: 'Highlight Krebs cycle inputs and outputs.',
      },
      {
        id: 't4',
        title: 'Review flashcards for AVL rotations',
        courseId: c1,
        dueDate: SF.todayISO(),
        priority: 'medium',
        status: 'done',
        notes: 'LL, RR, LR, RL cases.',
      },
      {
        id: 't5',
        title: 'Draft lab report summary for Biology',
        courseId: c3,
        dueDate: SF.offsetDateISO(4),
        priority: 'low',
        status: 'todo',
        notes: 'Include microscopy observations and error analysis.',
      },
      {
        id: 't6',
        title: 'Submit Final History Reflection Essay',
        courseId: c4,
        dueDate: SF.offsetDateISO(-1),
        priority: 'medium',
        status: 'done',
        notes: 'Submitted before deadline.',
      },
    ],
    notes: [
      {
        id: 'n1',
        title: 'Big-O Complexity Cheat Sheet',
        courseId: c1,
        tags: ['algorithms', 'exam'],
        pinned: true,
        updatedAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
        content: `# Big-O Complexity Quick Reference\n\nUnderstanding growth rates helps pick the right data structure under pressure.\n\n## Common Complexities\n- **O(1)** — Constant time (hash table lookup, array index)\n- **O(log n)** — Logarithmic time (binary search, balanced BST)\n- **O(n)** — Linear time (single loop scan)\n- **O(n log n)** — Linearithmic (merge sort, heap sort)\n- **O(n²)** — Quadratic (nested loops, bubble sort)\n\n> Rule of thumb: drop constants and lower-order terms when analyzing large inputs.\n\n## Exam Reminder\nAlways compare both **time** and **auxiliary space** complexity when justifying your solution.`,
      },
      {
        id: 'n2',
        title: 'Integration by Parts Strategy',
        courseId: c2,
        tags: ['calculus', 'formulas'],
        pinned: true,
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        content: `# Integration by Parts\n\nFormula: \`∫ u dv = u·v − ∫ v du\`\n\n## Choosing \`u\` with LIATE\n- **L**ogarithmic (\`ln x\`)\n- **I**nverse trig (\`arctan x\`)\n- **A**lgebraic (\`x²\`, \`3x\`)\n- **T**rigonometric (\`sin x\`, \`cos x\`)\n- **E**xponential (\`eˣ\`)\n\nPick the function that appears **earliest** in LIATE as \`u\`.`,
      },
      {
        id: 'n3',
        title: 'Cellular Respiration Overview',
        courseId: c3,
        tags: ['biology', 'lab'],
        pinned: false,
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        content: `# Cellular Respiration Stages\n\n1. **Glycolysis** (Cytoplasm) — Glucose → 2 Pyruvate, net 2 ATP + 2 NADH\n2. **Citric Acid Cycle** (Mitochondrial matrix) — Produces NADH, FADH₂, and CO₂\n3. **Oxidative Phosphorylation** (Inner membrane) — Electron transport chain generates ~28–32 ATP\n\n> Oxygen acts as the final electron acceptor at the end of the ETC.`,
      },
    ],
    decks: [
      {
        id: 'd1',
        title: 'Algorithms & Big-O',
        courseId: c1,
        description: 'Key time complexities, trees, and graph traversal concepts.',
        cards: [
          { id: 'fc1', front: 'What is the worst-case time complexity of Binary Search?', back: 'O(log n) — the search interval is halved on every comparison.', mastery: 'mastered' },
          { id: 'fc2', front: 'Which data structure uses LIFO (Last-In, First-Out) ordering?', back: 'A Stack (push & pop operate on the top element).', mastery: 'mastered' },
          { id: 'fc3', front: 'What traversal order visits a BST in sorted ascending order?', back: 'In-order traversal: Left → Root → Right.', mastery: 'learning' },
          { id: 'fc4', front: 'What is the height of a balanced AVL tree with n nodes?', back: 'O(log n) — guaranteed by maintaining a balance factor in {-1, 0, 1}.', mastery: 'new' },
          { id: 'fc5', front: 'Which algorithm finds shortest paths in an unweighted graph?', back: 'Breadth-First Search (BFS), exploring level by level with a queue.', mastery: 'learning' },
        ],
      },
      {
        id: 'd2',
        title: 'Calculus II Identities',
        courseId: c2,
        description: 'Essential integral forms, series tests, and Taylor expansions.',
        cards: [
          { id: 'fc6', front: 'State the Integration by Parts formula.', back: '∫ u dv = uv − ∫ v du', mastery: 'mastered' },
          { id: 'fc7', front: 'When does a p-series Σ 1/nᵖ converge?', back: 'It converges if and only if p > 1.', mastery: 'learning' },
          { id: 'fc8', front: 'What is the Maclaurin series for eˣ?', back: '1 + x + x²/2! + x³/3! + ... = Σ xⁿ/n!', mastery: 'new' },
          { id: 'fc9', front: 'State the Ratio Test condition for absolute convergence.', back: 'L = lim |aₙ₊₁ / aₙ| < 1 implies absolute convergence.', mastery: 'new' },
        ],
      },
      {
        id: 'd3',
        title: 'Cell Biology Terms',
        courseId: c3,
        description: 'Core organelles, ATP production, and genetics vocabulary.',
        cards: [
          { id: 'fc10', front: 'Where does Glycolysis take place inside the cell?', back: 'In the cytoplasm (does not require oxygen).', mastery: 'mastered' },
          { id: 'fc11', front: 'What is the primary role of the ribosome?', back: 'Synthesizing proteins by translating mRNA into polypeptide chains.', mastery: 'mastered' },
          { id: 'fc12', front: 'During which phase of mitosis do chromosomes align at the equator?', back: 'Metaphase.', mastery: 'learning' },
        ],
      },
    ],
    quizzes: [
      {
        id: 'q1',
        title: 'Data Structures Fundamentals',
        courseId: c1,
        description: 'Test your knowledge of Big-O, stacks, trees, and graph algorithms.',
        questions: [
          {
            id: 'qq1',
            prompt: 'Which data structure is best suited for implementing Breadth-First Search (BFS)?',
            options: ['Stack', 'Queue', 'Binary Heap', 'Disjoint Set'],
            answerIndex: 1,
            explanation: 'BFS explores nodes level-by-level in FIFO order, which matches a Queue.',
          },
          {
            id: 'qq2',
            prompt: 'What is the average time complexity of looking up a key in a hash table?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            answerIndex: 0,
            explanation: 'With a good hash function and low load factor, hash table lookups take constant O(1) time on average.',
          },
          {
            id: 'qq3',
            prompt: 'Which sorting algorithm guarantees O(n log n) time even in the worst case?',
            options: ['Quick Sort', 'Insertion Sort', 'Merge Sort', 'Selection Sort'],
            answerIndex: 2,
            explanation: 'Merge Sort always splits the array in half and merges linearly, guaranteeing O(n log n) worst-case time.',
          },
          {
            id: 'qq4',
            prompt: 'An in-order traversal of a Binary Search Tree produces elements in:',
            options: ['Reverse order', 'Random order', 'Level order', 'Sorted ascending order'],
            answerIndex: 3,
            explanation: 'Visiting Left, Root, Right naturally outputs BST keys from smallest to largest.',
          },
        ],
      },
      {
        id: 'q2',
        title: 'Calculus II: Series & Integrals',
        courseId: c2,
        description: 'Quick drill on convergence tests and integration methods.',
        questions: [
          {
            id: 'qq5',
            prompt: 'For which values of p does the series Σ (1 / nᵖ) diverge?',
            options: ['p > 1', 'p ≤ 1', 'p > 2', 'Only p = 0'],
            answerIndex: 1,
            explanation: 'A p-series converges only when p > 1 and diverges for all p ≤ 1 (including the harmonic series p = 1).',
          },
          {
            id: 'qq6',
            prompt: 'In the LIATE rule for choosing u in Integration by Parts, what does "L" stand for?',
            options: ['Linear', 'Limit', 'Logarithmic', 'Laplace'],
            answerIndex: 2,
            explanation: 'LIATE stands for Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential.',
          },
          {
            id: 'qq7',
            prompt: 'What is the derivative of sin(x) integrated from 0 to π/2?',
            options: ['0', '1', '-1', 'π/2'],
            answerIndex: 1,
            explanation: 'By the Fundamental Theorem of Calculus, [sin(x)] from 0 to π/2 equals 1 − 0 = 1.',
          },
        ],
      },
      {
        id: 'q3',
        title: 'Cell Biology Check-In',
        courseId: c3,
        description: 'Check your mastery of cellular respiration and mitosis.',
        questions: [
          {
            id: 'qq8',
            prompt: 'Which stage of cellular respiration produces the largest amount of ATP?',
            options: ['Glycolysis', 'Citric Acid Cycle', 'Oxidative Phosphorylation', 'Fermentation'],
            answerIndex: 2,
            explanation: 'The electron transport chain and chemiosmosis generate roughly 28–32 ATP molecules per glucose.',
          },
          {
            id: 'qq9',
            prompt: 'During which phase of mitosis are sister chromatids pulled apart to opposite poles?',
            options: ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'],
            answerIndex: 2,
            explanation: 'Anaphase is marked by the separation of sister chromatids by spindle fibers.',
          },
          {
            id: 'qq10',
            prompt: 'Which organelle is responsible for modifying, sorting, and packaging proteins?',
            options: ['Golgi apparatus', 'Lysosome', 'Nucleolus', 'Vacuole'],
            answerIndex: 0,
            explanation: 'The Golgi apparatus acts as the cell’s packaging and distribution hub.',
          },
        ],
      },
    ],
    quizAttempts: [
      {
        id: 'qa1',
        quizId: 'q1',
        quizTitle: 'Data Structures Fundamentals',
        score: 3,
        total: 4,
        date: SF.offsetDateISO(-2),
      },
      {
        id: 'qa2',
        quizId: 'q3',
        quizTitle: 'Cell Biology Check-In',
        score: 3,
        total: 3,
        date: SF.offsetDateISO(-1),
      },
    ],
    studyLog: [
      { id: 'sl1', date: SF.offsetDateISO(-6), minutes: 95, label: 'Deep Work' },
      { id: 'sl2', date: SF.offsetDateISO(-5), minutes: 140, label: 'Calculus Practice' },
      { id: 'sl3', date: SF.offsetDateISO(-4), minutes: 65, label: 'Biology Reading' },
      { id: 'sl4', date: SF.offsetDateISO(-3), minutes: 180, label: 'DSA Trees & Labs' },
      { id: 'sl5', date: SF.offsetDateISO(-2), minutes: 120, label: 'Flashcard Sprint' },
      { id: 'sl6', date: SF.offsetDateISO(-1), minutes: 155, label: 'Quiz Prep' },
      { id: 'sl7', date: SF.todayISO(), minutes: 50, label: 'Morning Focus Session' },
    ],
  };
};

// Lightweight non-cryptographic hash for demo localStorage auth only
SF.simpleHash = function (str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return 'h_' + Math.abs(hash).toString(16);
};

SF.loadState = function () {
  try {
    const raw = localStorage.getItem(SF.STORAGE_KEY);
    if (!raw) {
      const seed = SF.createSeedData();
      localStorage.setItem(SF.STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.courses || !parsed.session) {
      throw new Error('Invalid state');
    }
    parsed.settings = parsed.settings || {};
    if (!parsed.settings.n8nWebhookUrl) {
      parsed.settings.n8nWebhookUrl = 'https://tanwar.app.n8n.cloud/webhook/5d6da0b4-af91-4d3c-bdca-0af735e8fa6e';
    }
    if (!parsed.settings.n8nWebhookMethod) {
      parsed.settings.n8nWebhookMethod = 'POST';
    }
    return parsed;
  } catch (e) {
    const seed = SF.createSeedData();
    try { localStorage.setItem(SF.STORAGE_KEY, JSON.stringify(seed)); } catch (_) {}
    return seed;
  }
};

SF.state = SF.loadState();

SF.saveState = function () {
  try {
    localStorage.setItem(SF.STORAGE_KEY, JSON.stringify(SF.state));
  } catch (e) {
    console.warn('Could not persist state to localStorage', e);
  }
};

SF.applyTheme = function () {
  const theme = SF.state.theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
};

SF.toggleTheme = function () {
  SF.state.theme = SF.state.theme === 'dark' ? 'light' : 'dark';
  SF.saveState();
  SF.applyTheme();
  SF.router.render();
};

SF.getCourseById = function (id) {
  return SF.state.courses.find((c) => c.id === id) || null;
};

SF.getCourseProgress = function (course) {
  if (!course || !course.modules || course.modules.length === 0) return 0;
  const done = course.modules.filter((m) => m.done).length;
  return Math.round((done / course.modules.length) * 100);
};

SF.logStudyMinutes = function (minutes, label = 'Focus Session') {
  const today = SF.todayISO();
  SF.state.studyLog.push({
    id: SF.uid('sl'),
    date: today,
    minutes: Math.max(1, Math.round(minutes)),
    label,
  });

  if (SF.state.streak.lastStudyDate !== today) {
    const yesterday = SF.offsetDateISO(-1);
    if (SF.state.streak.lastStudyDate === yesterday) {
      SF.state.streak.current += 1;
    } else {
      SF.state.streak.current = 1;
    }
    SF.state.streak.lastStudyDate = today;
    if (SF.state.streak.current > SF.state.streak.best) {
      SF.state.streak.best = SF.state.streak.current;
    }
  }
  SF.saveState();
};

SF.getWeeklyMinutes = function () {
  const days = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const iso = SF.offsetDateISO(-i);
    const d = new Date(iso + 'T12:00:00');
    const mins = SF.state.studyLog
      .filter((e) => e.date === iso)
      .reduce((acc, e) => acc + e.minutes, 0);
    days.push({ iso, day: dayNames[d.getDay()], minutes: mins, isToday: i === 0 });
  }
  return days;
};

/* ---------- n8n Webhook User Details Integration ---------- */
SF.DEFAULT_N8N_WEBHOOK = 'https://tanwar.app.n8n.cloud/webhook/5d6da0b4-af91-4d3c-bdca-0af735e8fa6e';

SF.fetchUserDetailsFromWebhook = async function (extraPayload = {}) {
  const s = SF.state.settings || {};
  const url = (s.n8nWebhookUrl || SF.DEFAULT_N8N_WEBHOOK).trim();
  const method = (s.n8nWebhookMethod || 'POST').toUpperCase();
  const user = SF.state.session.user || {};

  if (!url) {
    return { ok: false, error: 'Webhook URL is empty.' };
  }

  const payload = {
    source: 'studyflow',
    userId: user.id || '',
    email: extraPayload.email || user.email || '',
    name: extraPayload.name || user.name || '',
    timestamp: new Date().toISOString(),
  };

  try {
    let requestUrl = url;
    const opts = { method, headers: {} };

    if (method === 'GET') {
      const qs = new URLSearchParams({ email: payload.email, name: payload.name, userId: payload.userId }).toString();
      requestUrl = url + (url.includes('?') ? '&' : '?') + qs;
    } else {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }

    const res = await fetch(requestUrl, opts);
    const text = await res.text();
    let parsed = null;
    try { parsed = text ? JSON.parse(text) : null; } catch (_) { parsed = { raw: text }; }

    if (!res.ok) {
      const errMsg = `Webhook returned HTTP ${res.status}${res.statusText ? ' ' + res.statusText : ''}.`;
      s.n8nLastSync = new Date().toISOString();
      s.n8nLastResponse = { ok: false, status: res.status, data: parsed || text };
      SF.saveState();
      return { ok: false, status: res.status, error: errMsg, data: parsed };
    }

    // Normalize common n8n response shapes: array, { user }, { data }, or flat object
    let record = parsed;
    if (Array.isArray(record)) record = record[0] || {};
    if (record && typeof record === 'object') {
      if (record.user && typeof record.user === 'object') record = record.user;
      else if (record.data && typeof record.data === 'object' && !Array.isArray(record.data)) record = record.data;
      else if (Array.isArray(record.data) && record.data[0]) record = record.data[0];
    }

    const updatedFields = [];
    if (record && typeof record === 'object') {
      const pick = (...keys) => keys.map((k) => record[k]).find((v) => v !== undefined && v !== null && String(v).trim() !== '');
      const nextName = pick('name', 'fullName', 'full_name', 'username');
      const nextEmail = pick('email', 'userEmail', 'user_email');
      const nextSchool = pick('school', 'college', 'university', 'institution');
      const nextMajor = pick('major', 'course', 'branch', 'grade', 'department');
      const nextBio = pick('bio', 'about', 'description');
      const nextGoal = pick('dailyGoalHours', 'daily_goal_hours', 'goalHours', 'goal');

      if (nextName) { user.name = String(nextName).trim(); updatedFields.push('name'); }
      if (nextEmail) { user.email = String(nextEmail).trim(); updatedFields.push('email'); }
      if (nextSchool) { user.school = String(nextSchool).trim(); updatedFields.push('school'); }
      if (nextMajor) { user.major = String(nextMajor).trim(); updatedFields.push('major'); }
      if (nextBio) { user.bio = String(nextBio).trim(); updatedFields.push('bio'); }
      if (nextGoal && !Number.isNaN(Number(nextGoal))) {
        user.dailyGoalHours = Math.max(1, Math.min(16, Number(nextGoal)));
        updatedFields.push('dailyGoalHours');
      }
    }

    s.n8nLastSync = new Date().toISOString();
    s.n8nLastResponse = { ok: true, status: res.status, data: parsed };
    SF.saveState();
    return { ok: true, status: res.status, data: parsed, updatedFields };
  } catch (err) {
    const errMsg = `Could not reach webhook (${err?.message || 'network or CORS error'}). Ensure the n8n workflow is active and allows CORS.`;
    s.n8nLastSync = new Date().toISOString();
    s.n8nLastResponse = { ok: false, error: errMsg };
    SF.saveState();
    return { ok: false, error: errMsg };
  }
};
