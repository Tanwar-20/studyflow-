/* ==========================================================================
   StudyFlow — Flashcards (3D Flip + Active Recall) & Practice Quizzes
   ========================================================================== */
window.SF = window.SF || {};
SF.pages = SF.pages || {};

SF.pages.flashcards = function () {
  let activeDeckId = null;
  let studyMode = false;
  let cardIndex = 0;
  let flipped = false;
  let sessionStats = { again: 0, good: 0, easy: 0 };

  const openNewDeckModal = (onSaved) => {
    SF.openModal({
      title: 'Create Flashcard Deck',
      bodyHtml: `
        <div class="field">
          <label for="d-title">Deck title *</label>
          <input class="input" id="d-title" placeholder="e.g. Organic Chemistry Functional Groups" />
        </div>
        <div class="field">
          <label for="d-course">Linked course</label>
          <select class="select" id="d-course">
            <option value="">General</option>
            ${SF.state.courses.map((c) => `<option value="${c.id}">${SF.escapeHtml(c.code)} — ${SF.escapeHtml(c.title)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="d-desc">Description</label>
          <textarea class="textarea" id="d-desc" placeholder="What will this deck help you remember?"></textarea>
        </div>
      `,
      footerHtml: `<button class="btn btn-secondary" id="d-cancel">Cancel</button><button class="btn btn-primary" id="d-save">Create Deck</button>`,
      onMount: () => {
        document.getElementById('d-cancel').addEventListener('click', SF.closeModal);
        document.getElementById('d-save').addEventListener('click', () => {
          const title = document.getElementById('d-title').value.trim();
          if (!title) return SF.toast('Please enter a deck title.', 'error');
          const deck = {
            id: SF.uid('deck'),
            title,
            courseId: document.getElementById('d-course').value,
            description: document.getElementById('d-desc').value.trim(),
            cards: [],
          };
          SF.state.decks.unshift(deck);
          SF.saveState();
          SF.closeModal();
          SF.toast('Deck created!');
          onSaved(deck.id);
        });
      },
    });
  };

  const openAddCardModal = (deck, onSaved) => {
    SF.openModal({
      title: `Add Card to "${deck.title}"`,
      bodyHtml: `
        <div class="field">
          <label for="fc-front">Front (Question / Term) *</label>
          <textarea class="textarea" id="fc-front" placeholder="Enter question or concept..."></textarea>
        </div>
        <div class="field">
          <label for="fc-back">Back (Answer / Definition) *</label>
          <textarea class="textarea" id="fc-back" placeholder="Enter the answer..."></textarea>
        </div>
      `,
      footerHtml: `<button class="btn btn-secondary" id="fc-cancel">Cancel</button><button class="btn btn-primary" id="fc-save">Add Card</button>`,
      onMount: () => {
        document.getElementById('fc-cancel').addEventListener('click', SF.closeModal);
        document.getElementById('fc-save').addEventListener('click', () => {
          const front = document.getElementById('fc-front').value.trim();
          const back = document.getElementById('fc-back').value.trim();
          if (!front || !back) return SF.toast('Both front and back are required.', 'error');
          deck.cards.push({ id: SF.uid('fc'), front, back, mastery: 'new' });
          SF.saveState();
          SF.closeModal();
          SF.toast('Flashcard added');
          onSaved();
        });
      },
    });
  };

  const render = () => {
    const deck = SF.state.decks.find((d) => d.id === activeDeckId);

    let inner = '';
    if (!deck) {
      inner = `
        <div class="page-header">
          <div>
            <h1>Flashcards</h1>
            <p>Active recall decks with 3D flip study mode and mastery tracking.</p>
          </div>
          <button class="btn btn-primary" id="new-deck-btn">${SF.icon('plus')} New Deck</button>
        </div>
        <div class="decks-grid">
          ${SF.state.decks.map((d) => {
            const course = SF.getCourseById(d.courseId);
            const mastered = d.cards.filter((c) => c.mastery === 'mastered').length;
            const pct = d.cards.length ? Math.round((mastered / d.cards.length) * 100) : 0;
            return `
              <div class="card card-hover" style="display:flex;flex-direction:column;gap:12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  ${course ? `<span class="badge" style="color:${course.color};background:color-mix(in srgb, ${course.color} 12%, transparent);">${SF.escapeHtml(course.code)}</span>` : `<span class="badge">General</span>`}
                  <span style="font-size:12.5px;color:var(--text-muted);font-weight:600;">${d.cards.length} cards</span>
                </div>
                <div>
                  <h3 style="font-size:17px;font-weight:700;">${SF.escapeHtml(d.title)}</h3>
                  <p style="font-size:13.5px;color:var(--text-secondary);margin-top:4px;">${SF.escapeHtml(d.description || 'No description.')}</p>
                </div>
                <div style="margin-top:auto;">
                  <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:5px;">
                    <span>${mastered} mastered</span>
                    <span class="mono">${pct}%</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                </div>
                <div style="display:flex;gap:8px;padding-top:6px;">
                  <button class="btn btn-primary btn-sm study-deck-btn" data-id="${d.id}" style="flex:1;" ${d.cards.length === 0 ? 'disabled' : ''}>${SF.icon('play')} Study Now</button>
                  <button class="btn btn-secondary btn-sm manage-deck-btn" data-id="${d.id}">Cards</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (studyMode) {
      const card = deck.cards[cardIndex];
      const doneSession = cardIndex >= deck.cards.length;
      inner = `
        <div style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;">
          <button class="btn btn-ghost btn-sm" id="exit-study-btn">${SF.icon('arrowLeft')} Back to Decks</button>
          <span class="badge badge-primary">${SF.escapeHtml(deck.title)}</span>
        </div>
        ${doneSession
          ? `<div class="card" style="max-width:540px;margin:28px auto;text-align:center;padding:40px 28px;">
               <div class="feature-icon" style="margin:0 auto 14px;">${SF.icon('award')}</div>
               <h2 style="font-size:24px;font-weight:800;margin-bottom:8px;">Session Complete!</h2>
               <p style="color:var(--text-secondary);margin-bottom:22px;">You reviewed all ${deck.cards.length} cards in <strong>${SF.escapeHtml(deck.title)}</strong>.</p>
               <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:24px;">
                 <div class="preview-stat"><strong style="color:var(--danger);">${sessionStats.again}</strong><small>Again</small></div>
                 <div class="preview-stat"><strong style="color:var(--warning);">${sessionStats.good}</strong><small>Good</small></div>
                 <div class="preview-stat"><strong style="color:var(--success);">${sessionStats.easy}</strong><small>Easy</small></div>
               </div>
               <div style="display:flex;justify-content:center;gap:10px;">
                 <button class="btn btn-primary" id="restart-study-btn">${SF.icon('rotate')} Study Again</button>
                 <button class="btn btn-secondary" id="finish-study-btn">All Decks</button>
               </div>
             </div>`
          : `<div class="flashcard-stage">
               <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:8px;">
                 <span>Card ${cardIndex + 1} of ${deck.cards.length}</span>
                 <span class="badge ${card.mastery === 'mastered' ? 'badge-success' : card.mastery === 'learning' ? 'badge-warning' : ''}">${card.mastery}</span>
               </div>
               <div class="progress-track" style="margin-bottom:20px;">
                 <div class="progress-fill" style="width:${Math.round(((cardIndex) / deck.cards.length) * 100)}%"></div>
               </div>

               <div class="flashcard-scene ${flipped ? 'flipped' : ''}" id="fc-scene" role="button" tabindex="0" aria-label="Flip flashcard">
                 <div class="flashcard-inner">
                   <div class="flashcard-face">
                     <span style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Question</span>
                     <div class="flashcard-text">${SF.escapeHtml(card.front)}</div>
                     <span style="font-size:12.5px;color:var(--text-muted);">Click card or press <code>Space</code> to reveal answer</span>
                   </div>
                   <div class="flashcard-face flashcard-back">
                     <span style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--primary);">Answer</span>
                     <div class="flashcard-text">${SF.escapeHtml(card.back)}</div>
                     <span style="font-size:12.5px;color:var(--text-secondary);">How well did you recall this?</span>
                   </div>
                 </div>
               </div>

               ${flipped
                 ? `<div class="rating-row">
                      <button class="btn btn-secondary rate-card" data-rate="again" style="border-color:var(--danger);color:var(--danger);">Again (1)</button>
                      <button class="btn btn-secondary rate-card" data-rate="good" style="border-color:var(--warning);color:var(--warning);">Good (2)</button>
                      <button class="btn btn-primary rate-card" data-rate="easy">Easy / Mastered (3)</button>
                    </div>`
                 : `<div style="text-align:center;margin-top:20px;">
                      <button class="btn btn-primary btn-lg" id="fc-flip-btn">Show Answer</button>
                    </div>`
               }
             </div>`
        }
      `;
    } else {
      inner = `
        <div style="margin-bottom:14px;">
          <button class="btn btn-ghost btn-sm" id="back-decks-btn" style="margin-left:-10px;">${SF.icon('arrowLeft')} All Decks</button>
        </div>
        <div class="page-header">
          <div>
            <h1>${SF.escapeHtml(deck.title)}</h1>
            <p>${SF.escapeHtml(deck.description || '')} • ${deck.cards.length} cards</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="start-deck-study" ${deck.cards.length === 0 ? 'disabled' : ''}>${SF.icon('play')} Study Deck</button>
            <button class="btn btn-secondary" id="add-card-btn">${SF.icon('plus')} Add Card</button>
            <button class="btn btn-ghost" id="del-deck-btn" style="color:var(--danger);">${SF.icon('trash')}</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${deck.cards.length === 0
            ? `<div class="empty-state"><h3>No cards in this deck yet</h3><p>Add your first Q&A card to begin studying.</p></div>`
            : deck.cards.map((c) => `
              <div class="card" style="display:grid;grid-template-columns:1fr 1fr auto;gap:16px;align-items:center;padding:14px 18px;">
                <div><div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;">Front</div><div style="font-weight:600;margin-top:2px;">${SF.escapeHtml(c.front)}</div></div>
                <div><div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;">Back</div><div style="color:var(--text-secondary);margin-top:2px;">${SF.escapeHtml(c.back)}</div></div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="badge ${c.mastery === 'mastered' ? 'badge-success' : c.mastery === 'learning' ? 'badge-warning' : ''}">${c.mastery}</span>
                  <button class="btn-icon del-card-btn" data-id="${c.id}" style="color:var(--danger);">${SF.icon('trash')}</button>
                </div>
              </div>
            `).join('')
          }
        </div>
      `;
    }

    document.getElementById('app').innerHTML = SF.renderAppShell('/flashcards', 'Flashcards', inner);
    SF.bindAppShell();

    document.getElementById('new-deck-btn')?.addEventListener('click', () => openNewDeckModal((id) => { activeDeckId = id; studyMode = false; render(); }));
    document.querySelectorAll('.study-deck-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDeckId = btn.getAttribute('data-id');
        studyMode = true; cardIndex = 0; flipped = false; sessionStats = { again: 0, good: 0, easy: 0 };
        render();
      });
    });
    document.querySelectorAll('.manage-deck-btn').forEach((btn) => {
      btn.addEventListener('click', () => { activeDeckId = btn.getAttribute('data-id'); studyMode = false; render(); });
    });

    if (deck && studyMode) {
      const rateCard = (rate) => {
        const card = deck.cards[cardIndex];
        if (!card) return;
        sessionStats[rate] += 1;
        card.mastery = rate === 'easy' ? 'mastered' : 'learning';
        SF.saveState();
        cardIndex += 1;
        flipped = false;
        render();
      };
      document.getElementById('exit-study-btn')?.addEventListener('click', () => { studyMode = false; activeDeckId = null; render(); });
      document.getElementById('finish-study-btn')?.addEventListener('click', () => { studyMode = false; activeDeckId = null; render(); });
      document.getElementById('restart-study-btn')?.addEventListener('click', () => { cardIndex = 0; flipped = false; sessionStats = { again: 0, good: 0, easy: 0 }; render(); });
      document.getElementById('fc-scene')?.addEventListener('click', () => { flipped = !flipped; render(); });
      document.getElementById('fc-flip-btn')?.addEventListener('click', () => { flipped = true; render(); });
      document.querySelectorAll('.rate-card').forEach((btn) => btn.addEventListener('click', () => rateCard(btn.getAttribute('data-rate'))));
      SF._flashcardKeyHandler = (e) => {
        if (location.hash !== '#/flashcards' || !studyMode || cardIndex >= deck.cards.length) return;
        if (e.code === 'Space') { e.preventDefault(); flipped = !flipped; render(); }
        if (flipped && e.key === '1') rateCard('again');
        if (flipped && e.key === '2') rateCard('good');
        if (flipped && e.key === '3') rateCard('easy');
      };
    } else if (deck) {
      document.getElementById('back-decks-btn')?.addEventListener('click', () => { activeDeckId = null; render(); });
      document.getElementById('start-deck-study')?.addEventListener('click', () => { studyMode = true; cardIndex = 0; flipped = false; sessionStats = { again: 0, good: 0, easy: 0 }; render(); });
      document.getElementById('add-card-btn')?.addEventListener('click', () => openAddCardModal(deck, render));
      document.getElementById('del-deck-btn')?.addEventListener('click', () => {
        SF.confirm({
          title: `Delete "${deck.title}"?`,
          message: 'All flashcards in this deck will be removed.',
          confirmLabel: 'Delete Deck',
          onConfirm: () => {
            SF.state.decks = SF.state.decks.filter((d) => d.id !== deck.id);
            activeDeckId = null;
            SF.saveState();
            SF.toast('Deck deleted');
            render();
          },
        });
      });
      document.querySelectorAll('.del-card-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          deck.cards = deck.cards.filter((c) => c.id !== btn.getAttribute('data-id'));
          SF.saveState();
          render();
        });
      });
    }
  };

  render();
};

/* ---------- Practice Quizzes ---------- */
SF.pages.quizzes = function () {
  let activeQuiz = null;
  let qIndex = 0;
  let selectedOpt = null;
  let answered = false;
  let score = 0;
  let finished = false;

  const openNewQuizModal = (onSaved) => {
    SF.openModal({
      title: 'Create Custom Quiz',
      bodyHtml: `
        <div class="field">
          <label for="qz-title">Quiz title *</label>
          <input class="input" id="qz-title" placeholder="e.g. Midterm Review Quiz" />
        </div>
        <div class="field">
          <label for="qz-course">Course</label>
          <select class="select" id="qz-course">
            <option value="">General</option>
            ${SF.state.courses.map((c) => `<option value="${c.id}">${SF.escapeHtml(c.code)} — ${SF.escapeHtml(c.title)}</option>`).join('')}
          </select>
        </div>
        <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />
        <div class="field">
          <label for="qz-prompt">First question *</label>
          <input class="input" id="qz-prompt" placeholder="Enter your question..." />
        </div>
        <div class="form-row">
          <div class="field"><label>Option A *</label><input class="input" id="qz-a" placeholder="Option A" /></div>
          <div class="field"><label>Option B *</label><input class="input" id="qz-b" placeholder="Option B" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label>Option C</label><input class="input" id="qz-c" placeholder="Option C" /></div>
          <div class="field"><label>Option D</label><input class="input" id="qz-d" placeholder="Option D" /></div>
        </div>
        <div class="field">
          <label for="qz-ans">Correct option</label>
          <select class="select" id="qz-ans">
            <option value="0">Option A</option>
            <option value="1">Option B</option>
            <option value="2">Option C</option>
            <option value="3">Option D</option>
          </select>
        </div>
        <div class="field">
          <label for="qz-exp">Explanation (optional)</label>
          <input class="input" id="qz-exp" placeholder="Why is that answer correct?" />
        </div>
      `,
      footerHtml: `<button class="btn btn-secondary" id="qz-cancel">Cancel</button><button class="btn btn-primary" id="qz-save">Create Quiz</button>`,
      onMount: () => {
        document.getElementById('qz-cancel').addEventListener('click', SF.closeModal);
        document.getElementById('qz-save').addEventListener('click', () => {
          const title = document.getElementById('qz-title').value.trim();
          const prompt = document.getElementById('qz-prompt').value.trim();
          const opts = [
            document.getElementById('qz-a').value.trim(),
            document.getElementById('qz-b').value.trim(),
            document.getElementById('qz-c').value.trim() || 'None of the above',
            document.getElementById('qz-d').value.trim() || 'All of the above',
          ];
          if (!title || !prompt || !opts[0] || !opts[1]) {
            return SF.toast('Please fill in the title, question, and at least Options A & B.', 'error');
          }
          const quiz = {
            id: SF.uid('quiz'),
            title,
            courseId: document.getElementById('qz-course').value,
            description: 'Custom student-created quiz.',
            questions: [{
              id: SF.uid('qq'),
              prompt,
              options: opts,
              answerIndex: Number(document.getElementById('qz-ans').value),
              explanation: document.getElementById('qz-exp').value.trim() || 'Reviewed from your custom quiz.',
            }],
          };
          SF.state.quizzes.unshift(quiz);
          SF.saveState();
          SF.closeModal();
          SF.toast('Custom quiz created!');
          onSaved();
        });
      },
    });
  };

  const render = () => {
    let inner = '';
    if (!activeQuiz) {
      inner = `
        <div class="page-header">
          <div>
            <h1>Practice Quizzes</h1>
            <p>Test your understanding with instant feedback and explanations.</p>
          </div>
          <button class="btn btn-primary" id="new-quiz-btn">${SF.icon('plus')} Create Quiz</button>
        </div>

        <div class="quiz-grid" style="margin-bottom:24px;">
          ${SF.state.quizzes.map((q) => {
            const course = SF.getCourseById(q.courseId);
            const lastAttempt = [...SF.state.quizAttempts].reverse().find((a) => a.quizId === q.id);
            return `
              <div class="card card-hover" style="display:flex;flex-direction:column;gap:12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  ${course ? `<span class="badge" style="color:${course.color};background:color-mix(in srgb, ${course.color} 12%, transparent);">${SF.escapeHtml(course.code)}</span>` : `<span class="badge">General</span>`}
                  <span style="font-size:12.5px;color:var(--text-muted);font-weight:600;">${q.questions.length} question${q.questions.length === 1 ? '' : 's'}</span>
                </div>
                <h3 style="font-size:17px;font-weight:700;">${SF.escapeHtml(q.title)}</h3>
                <p style="font-size:13.5px;color:var(--text-secondary);">${SF.escapeHtml(q.description)}</p>
                ${lastAttempt ? `<div style="font-size:12.5px;color:var(--success);font-weight:600;">Last score: ${lastAttempt.score}/${lastAttempt.total} (${Math.round(lastAttempt.score / lastAttempt.total * 100)}%)</div>` : ''}
                <button class="btn btn-primary btn-sm start-quiz-btn" data-id="${q.id}" style="margin-top:auto;">${SF.icon('play')} Start Quiz</button>
              </div>
            `;
          }).join('')}
        </div>

        <div class="card">
          <h2 class="card-title" style="margin-bottom:14px;">Recent Attempts</h2>
          ${SF.state.quizAttempts.length === 0
            ? `<p class="text-muted">No quiz attempts logged yet.</p>`
            : `<div style="display:flex;flex-direction:column;">
                ${[...SF.state.quizAttempts].reverse().slice(0, 6).map((a) => {
                  const pct = Math.round((a.score / a.total) * 100);
                  return `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);font-size:14px;">
                      <div>
                        <strong>${SF.escapeHtml(a.quizTitle)}</strong>
                        <span style="color:var(--text-muted);font-size:12.5px;margin-left:8px;">${SF.formatDate(a.date)}</span>
                      </div>
                      <span class="badge ${pct >= 80 ? 'badge-success' : pct >= 50 ? 'badge-warning' : 'badge-danger'}">${a.score}/${a.total} (${pct}%)</span>
                    </div>
                  `;
                }).join('')}
              </div>`
          }
        </div>
      `;
    } else if (finished) {
      const pct = Math.round((score / activeQuiz.questions.length) * 100);
      inner = `
        <div class="card quiz-runner" style="text-align:center;padding:42px 28px;">
          <div class="feature-icon" style="margin:0 auto 14px;width:56px;height:56px;">${SF.icon('award')}</div>
          <h2 style="font-size:28px;font-weight:800;">You scored ${score}/${activeQuiz.questions.length} (${pct}%)</h2>
          <p style="color:var(--text-secondary);margin:8px 0 24px;">
            ${pct >= 80 ? 'Awesome work! You have a strong grasp of this topic.' : pct >= 50 ? 'Solid progress! Review the explanations and try again.' : 'Good start—review your notes & flashcards, then retake.'}
          </p>
          <div style="display:flex;justify-content:center;gap:12px;">
            <button class="btn btn-primary" id="retry-quiz-btn">${SF.icon('rotate')} Retake Quiz</button>
            <button class="btn btn-secondary" id="exit-quiz-btn">Back to Quizzes</button>
          </div>
        </div>
      `;
    } else {
      const q = activeQuiz.questions[qIndex];
      const letters = ['A', 'B', 'C', 'D'];
      inner = `
        <div class="quiz-runner">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <button class="btn btn-ghost btn-sm" id="exit-quiz-btn">${SF.icon('arrowLeft')} Quit</button>
            <span class="badge badge-primary">Question ${qIndex + 1} / ${activeQuiz.questions.length}</span>
          </div>
          <div class="progress-track" style="margin-bottom:20px;">
            <div class="progress-fill" style="width:${Math.round(((qIndex + (answered ? 1 : 0)) / activeQuiz.questions.length) * 100)}%"></div>
          </div>
          <div class="card" style="padding:28px;">
            <h2 style="font-size:20px;font-weight:700;line-height:1.4;margin-bottom:20px;">${SF.escapeHtml(q.prompt)}</h2>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${q.options.map((opt, idx) => {
                let cls = '';
                if (answered) {
                  if (idx === q.answerIndex) cls = 'correct';
                  else if (idx === selectedOpt) cls = 'wrong';
                } else if (idx === selectedOpt) cls = 'selected';
                return `
                  <button type="button" class="quiz-option ${cls}" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="quiz-opt-letter">${letters[idx]}</span>
                    <span>${SF.escapeHtml(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${answered ? `
              <div style="margin-top:18px;padding:14px 16px;border-radius:var(--radius-md);background:var(--bg-subtle);border-left:4px solid ${selectedOpt === q.answerIndex ? 'var(--success)' : 'var(--danger)'};font-size:14px;">
                <strong style="display:block;margin-bottom:4px;">${selectedOpt === q.answerIndex ? 'Correct!' : 'Not quite.'}</strong>
                <span style="color:var(--text-secondary);">${SF.escapeHtml(q.explanation)}</span>
              </div>
              <div style="display:flex;justify-content:flex-end;margin-top:18px;">
                <button class="btn btn-primary" id="next-q-btn">
                  ${qIndex + 1 < activeQuiz.questions.length ? 'Next Question' : 'See Results'} ${SF.icon('arrowRight')}
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    document.getElementById('app').innerHTML = SF.renderAppShell('/quizzes', 'Practice Quizzes', inner);
    SF.bindAppShell();

    document.getElementById('new-quiz-btn')?.addEventListener('click', () => openNewQuizModal(render));
    document.querySelectorAll('.start-quiz-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeQuiz = SF.state.quizzes.find((q) => q.id === btn.getAttribute('data-id'));
        qIndex = 0; selectedOpt = null; answered = false; score = 0; finished = false;
        render();
      });
    });
    document.getElementById('exit-quiz-btn')?.addEventListener('click', () => { activeQuiz = null; render(); });
    document.getElementById('retry-quiz-btn')?.addEventListener('click', () => { qIndex = 0; selectedOpt = null; answered = false; score = 0; finished = false; render(); });
    document.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        selectedOpt = Number(btn.getAttribute('data-idx'));
        answered = true;
        if (selectedOpt === activeQuiz.questions[qIndex].answerIndex) score += 1;
        render();
      });
    });
    document.getElementById('next-q-btn')?.addEventListener('click', () => {
      if (qIndex + 1 < activeQuiz.questions.length) {
        qIndex += 1; selectedOpt = null; answered = false;
      } else {
        finished = true;
        SF.state.quizAttempts.push({
          id: SF.uid('qa'),
          quizId: activeQuiz.id,
          quizTitle: activeQuiz.title,
          score,
          total: activeQuiz.questions.length,
          date: SF.todayISO(),
        });
        SF.saveState();
      }
      render();
    });
  };

  render();
};
