# StudyFlow — Focused Learning & Student Study Platform

A complete, modern, responsive, local-first study platform built for students to organize courses, manage tasks, write Markdown notes, review 3D flashcards, take practice quizzes, and run Pomodoro focus sessions.

## Pages Included
- **Landing Page (`#/`)** — Hero with live workspace preview, feature showcase, 3-step workflow, student stories, FAQ accordion, legal modals, and footer.
- **Login & Registration (`#/auth`)** — Client-side authentication with validation, demo credentials (`aarav.sharma@university.edu` / `study123`), and one-click Demo Student sign-in.
- **Student Dashboard (`#/dashboard`)** — Greeting, daily goal progress, 4 live stat cards, 7-day study hours bar chart, upcoming tasks quick-check, and active courses overview.
- **Courses & Course Detail (`#/courses`, `#/courses/:id`)** — Full CRUD for subjects with color labels, instructor, schedule, target grade, search/filter, and interactive syllabus module checklists that auto-update progress.
- **Study Planner (`#/planner`)** — Quick-add bar, full task CRUD modal, search & filters, **List View** and **Kanban Board View** (To Do / In Progress / Completed).
- **Smart Notes (`#/notes`)** — Two-pane note editor with live Markdown-lite preview, pinning, course linking, word count, auto-save, and instant search.
- **Flashcards (`#/flashcards`)** — Deck & card CRUD, 3D flip study mode, keyboard shortcuts (`Space` to flip, `1` Again, `2` Good, `3` Easy), mastery tracking, and session summary.
- **Practice Quizzes (`#/quizzes`)** — Pre-loaded quizzes with instant answer explanations, attempt history, plus a custom quiz builder.
- **Focus Timer (`#/focus`)** — Customizable Pomodoro studio with circular SVG progress ring, task selector, Web Audio chime, offline ambient sound generator (Soft Rain / Warm Brown Noise), and daily session log feeding the Dashboard chart & streak.
- **Profile & Settings (`#/settings`)** — Profile editor, daily study goal, timer duration defaults, Light/Dark theme toggle, JSON Backup Export/Import, and Reset Demo Data.

## How to Run
**Zero build step required!** Node.js is not needed.
1. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).
2. Or serve the folder with any static server (e.g., VS Code Live Server or `python -m http.server 8000`).

## File Structure
```
studyflow/
├── index.html          # App shell & script loader
├── css/
│   └── styles.css      # Design system, light/dark themes, responsive layout
├── js/
│   ├── icons.js        # Inline SVG icon library
│   ├── store.js        # Seed data, localStorage persistence, helpers
│   ├── ui.js           # Toasts, modals, confirm dialogs, safe Markdown renderer
│   ├── layout.js       # Public navbar/footer & workspace sidebar shell
│   ├── pages-public.js # Landing page, Auth, Legal modals
│   ├── pages-dash.js   # Dashboard & Courses (+ Course Detail)
│   ├── pages-plan.js   # Study Planner & Smart Notes
│   ├── pages-study.js  # Flashcards & Practice Quizzes
│   ├── pages-focus.js  # Focus Timer & Settings
│   ├── router.js       # Hash-based SPA router with auth guard
│   └── app.js          # App bootstrap & keyboard shortcuts
└── README.md
```

## Optional Backend Integration (Supabase / Firebase)
All data operations are centralized in `js/store.js`. To sync across devices in production:
1. Create a Supabase project with tables: `profiles`, `courses`, `course_modules`, `tasks`, `notes`, `decks`, `flashcards`, `quizzes`, `quiz_attempts`, and `study_log`.
2. Enable Row Level Security (RLS) so each student can only access rows where `auth.uid() = user_id`.
3. Replace `SF.loadState()` / `SF.saveState()` and the auth handlers in `js/pages-public.js` with your Supabase client calls using environment variables for your project URL and anon key.
