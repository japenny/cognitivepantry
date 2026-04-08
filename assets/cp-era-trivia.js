import { CognitivePantryGame } from './cp-game-engine.js';

export class EraTriviaGame extends CognitivePantryGame {
  constructor(config) {
    super(config);
    this.questions = config.questions;
    this.maxScore = this.questions.length;
    this.currentIndex = 0;
    this.answers = [];
    this.feedbackDelayMs = config.feedbackDelayMs || 1500;
  }

  init() {
    this.score = 0;
    this.currentIndex = 0;
    this.answers = [];
    this.renderReady(
      'Era Trivia',
      `${this.questions.length} questions about the good old days. How much do you remember?`
    );
  }

  start() {
    super.start();
    this.renderQuestion();
  }

  checkAnswer(questionIndex, selectedIndex) {
    const question = this.questions[questionIndex];
    const correct = selectedIndex === question.correctIndex;
    if (correct) this.score++;
    this.answers.push({ questionIndex, selectedIndex, correct });
    return correct;
  }

  renderQuestion() {
    const q = this.questions[this.currentIndex];
    const progress = `Question ${this.currentIndex + 1} of ${this.questions.length}`;

    this.container.innerHTML = `
      <div class="cp-game-container" role="region" aria-label="${progress}">
        <div class="cp-body" style="text-align: center; margin-bottom: var(--cp-space-xs); color: var(--cp-green-primary); font-weight: 600;">
          ${progress}
        </div>
        <h2 class="cp-heading-2 cp-trivia-question" style="text-align: center; margin-bottom: var(--cp-space-lg);">
          ${q.question}
        </h2>
        <div class="cp-trivia-options" role="radiogroup" aria-label="Answer choices">
          ${q.options.map((opt, i) => `
            <button class="cp-game-option" role="radio" aria-checked="false" data-index="${i}">${opt}</button>
          `).join('')}
        </div>
      </div>
    `;

    const buttons = this.container.querySelectorAll('.cp-game-option');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const selectedIndex = parseInt(btn.dataset.index);
        this.handleSelection(selectedIndex, buttons);
      });
    });
  }

  handleSelection(selectedIndex, buttons) {
    buttons.forEach(btn => { btn.disabled = true; btn.style.cursor = 'default'; });
    const correct = this.checkAnswer(this.currentIndex, selectedIndex);
    const correctIndex = this.questions[this.currentIndex].correctIndex;
    buttons[correctIndex].classList.add('correct');
    if (!correct) { buttons[selectedIndex].classList.add('incorrect'); }
    setTimeout(() => {
      this.currentIndex++;
      if (this.currentIndex < this.questions.length) { this.renderQuestion(); }
      else { this.renderReview(); }
    }, this.feedbackDelayMs);
  }

  renderReview() {
    const rows = this.answers.map((a) => {
      const q = this.questions[a.questionIndex];
      const icon = a.correct ? '✓' : '✗';
      const color = a.correct ? 'var(--cp-success)' : 'var(--cp-error)';
      return `
        <div class="cp-card" style="margin-bottom: var(--cp-space-sm);">
          <div style="display: flex; align-items: flex-start; gap: var(--cp-space-sm);">
            <span style="font-size: var(--cp-font-size-xl); color: ${color}; font-weight: 700; flex-shrink: 0;">${icon}</span>
            <div>
              <p class="cp-body" style="font-weight: 600; margin-bottom: 4px;">${q.question}</p>
              <p class="cp-body" style="color: var(--cp-success);">Answer: ${q.options[q.correctIndex]}</p>
              ${!a.correct ? `<p class="cp-body" style="color: var(--cp-error);">You chose: ${q.options[a.selectedIndex]}</p>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    this.container.innerHTML = `
      <div class="cp-game-container" role="region" aria-label="Trivia results">
        <div class="cp-game-score" aria-live="polite">${this.score} / ${this.maxScore}</div>
        <div style="margin-bottom: var(--cp-space-md);">${rows}</div>
      </div>
    `;
    this.finish();
  }
}

// Make available globally for Shopify Liquid sections
if (typeof window !== 'undefined') {
  window.EraTriviaGame = EraTriviaGame;
}
