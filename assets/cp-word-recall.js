import { CognitivePantryGame } from './cp-game-engine.js';

export class WordRecallGame extends CognitivePantryGame {
  constructor(config) {
    super(config);
    this.words = config.words;
    this.maxScore = this.words.length;
    this.displayTimeMs = config.displayTimeMs || 30000;
    this.timer = null;
  }

  init() {
    this.score = 0;
    this.renderReady(
      'Word Recall',
      `You'll see ${this.words.length} words. Memorize as many as you can before time runs out!`
    );
  }

  start() {
    super.start();
    this.phase = 'memorize';
    this.renderMemorize();
  }

  renderMemorize() {
    let timeLeft = Math.ceil(this.displayTimeMs / 1000);
    this.container.innerHTML = `
      <div class="cp-game-container" role="region" aria-label="Memorize these words">
        <div class="cp-game-timer" aria-live="polite" aria-atomic="true">
          <span class="cp-sr-only">Time remaining:</span>
          <span class="cp-timer-value">${timeLeft}</span> seconds
        </div>
        <div class="cp-game-word-list" aria-label="Words to memorize">
          ${this.words.map(w => `<span class="cp-game-word-chip">${w}</span>`).join('')}
        </div>
        <p class="cp-game-instruction">Memorize these words!</p>
      </div>
    `;
    const timerEl = this.container.querySelector('.cp-timer-value');
    this.timer = setInterval(() => {
      timeLeft--;
      if (timerEl) timerEl.textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(this.timer);
        this.renderRecall();
      }
    }, 1000);
  }

  renderRecall() {
    this.phase = 'recall';
    this.container.innerHTML = `
      <div class="cp-game-container" role="region" aria-label="Recall the words">
        <h2 class="cp-heading-2" style="text-align: center;">Time's up! What do you remember?</h2>
        <p class="cp-game-instruction">Type each word you remember and press Enter (or click Add).</p>
        <form class="cp-recall-form" style="display: flex; gap: var(--cp-space-xs); margin-bottom: var(--cp-space-md);">
          <label for="cp-recall-input" class="cp-sr-only">Type a word you remember</label>
          <input id="cp-recall-input" class="cp-game-input" type="text" placeholder="Type a word..." autocomplete="off" autofocus>
          <button type="submit" class="cp-btn cp-btn-primary">Add</button>
        </form>
        <div class="cp-guesses" aria-label="Your guesses" style="display: flex; flex-wrap: wrap; gap: var(--cp-space-xs); margin-bottom: var(--cp-space-md);"></div>
        <div style="text-align: center;">
          <button class="cp-btn cp-btn-primary cp-submit-btn" style="padding: 16px 48px;">Done — Show My Score</button>
        </div>
      </div>
    `;
    const guesses = [];
    const form = this.container.querySelector('.cp-recall-form');
    const input = this.container.querySelector('#cp-recall-input');
    const guessesEl = this.container.querySelector('.cp-guesses');
    const submitBtn = this.container.querySelector('.cp-submit-btn');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const word = input.value.trim();
      if (word && !guesses.includes(word.toLowerCase())) {
        guesses.push(word.toLowerCase());
        guessesEl.innerHTML = guesses.map(g => `<span class="cp-game-word-chip">${g}</span>`).join('');
      }
      input.value = '';
      input.focus();
    });
    submitBtn.addEventListener('click', () => {
      const result = this.calculateScore(guesses);
      this.score = result.count;
      this.renderFeedback(result);
    });
  }

  calculateScore(guesses) {
    const normalizedWords = this.words.map(w => w.toLowerCase());
    const uniqueGuesses = [...new Set(guesses.map(g => g.trim().toLowerCase()).filter(g => g.length > 0))];
    const correct = uniqueGuesses.filter(g => normalizedWords.includes(g)).sort();
    const missed = normalizedWords.filter(w => !correct.includes(w)).sort();
    return { correct, missed, count: correct.length };
  }

  renderFeedback(result) {
    this.container.innerHTML = `
      <div class="cp-game-container" role="region" aria-label="Results">
        <div class="cp-game-score" aria-live="polite">${result.count} / ${this.maxScore}</div>
        <div style="margin-bottom: var(--cp-space-md);">
          <h3 class="cp-heading-3" style="color: var(--cp-success);">You remembered:</h3>
          <div class="cp-game-word-list">
            ${result.correct.map(w => `<span class="cp-game-word-chip" style="background: #E8F5E9;">${w}</span>`).join('') || '<span class="cp-body">None this time — but hey, you showed up!</span>'}
          </div>
        </div>
        <div style="margin-bottom: var(--cp-space-md);">
          <h3 class="cp-heading-3" style="color: var(--cp-text-secondary);">You missed:</h3>
          <div class="cp-game-word-list">
            ${result.missed.map(w => `<span class="cp-game-word-chip" style="background: #FFEBEE;">${w}</span>`).join('') || '<span class="cp-body">Nothing! Perfect score!</span>'}
          </div>
        </div>
      </div>
    `;
    this.finish();
  }
}

// Make available globally for Shopify Liquid sections
if (typeof window !== 'undefined') {
  window.WordRecallGame = WordRecallGame;
}
