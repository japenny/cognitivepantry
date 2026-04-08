// CognitivePantry Preview Bundle
// All import/export statements removed — classes exposed via window.*

// ─── ScoreClient ────────────────────────────────────────────────────────────

const CP_SCORE_PREFIX = 'cp_score_';

class ScoreClient {
  saveScore(gameType, weekId, score, maxScore) {
    const key = `${CP_SCORE_PREFIX}${gameType}_${weekId}`;
    const data = {
      gameType,
      weekId,
      score,
      maxScore,
      date: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(data));
  }

  getAllScores() {
    const scores = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(CP_SCORE_PREFIX)) {
        scores.push(JSON.parse(localStorage.getItem(key)));
      }
    }
    return scores.sort((a, b) => a.date.localeCompare(b.date));
  }

  getScoresByGame(gameType) {
    return this.getAllScores().filter(s => s.gameType === gameType);
  }

  getWeeksWithScores() {
    const weeks = new Set(this.getAllScores().map(s => s.weekId));
    return weeks.size;
  }

  getBestScore(gameType) {
    const scores = this.getScoresByGame(gameType);
    if (scores.length === 0) return null;
    return scores.reduce((best, s) => (s.score > best.score ? s : best));
  }

  getTotalGamesPlayed() {
    return this.getAllScores().length;
  }
}

window.ScoreClient = ScoreClient;

// ─── CognitivePantryGame (base) ──────────────────────────────────────────────

class CognitivePantryGame {
  constructor({ containerId, gameType, weekId }) {
    this.container = document.getElementById(containerId);
    this.gameType = gameType;
    this.weekId = weekId;
    this.phase = 'ready';
    this.score = 0;
    this.maxScore = 0;
    this.scoreClient = new ScoreClient();
  }

  renderReady(title, instructions) {
    this.container.innerHTML = `
      <div class="cp-game-container" role="region" aria-label="${title}">
        <h2 class="cp-heading-2" style="text-align: center;">${title}</h2>
        <p class="cp-game-instruction">${instructions}</p>
        <div style="text-align: center;">
          <button class="cp-btn cp-btn-primary cp-game-start-btn" aria-label="Start the game">
            Start
          </button>
        </div>
      </div>
    `;
    this.container.querySelector('.cp-game-start-btn').addEventListener('click', () => {
      this.start();
    });
  }

  renderResults() {
    this.phase = 'results';
    const percentage = Math.round((this.score / this.maxScore) * 100);
    let message = '';
    if (percentage >= 80) message = 'Fantastic! Your memory is on fire!';
    else if (percentage >= 60) message = "Nice work! You're getting sharper!";
    else if (percentage >= 40) message = 'Good effort! Practice makes perfect!';
    else message = "Hey, you showed up — that's what counts!";

    this.container.innerHTML = `
      <div class="cp-game-container" role="region" aria-label="Game results">
        <div class="cp-game-score" aria-live="polite">
          ${this.score} / ${this.maxScore}
        </div>
        <p class="cp-game-instruction">${message}</p>
        <div style="text-align: center;">
          <button class="cp-btn cp-btn-secondary cp-game-replay-btn">Play Again</button>
        </div>
      </div>
    `;
    this.container.querySelector('.cp-game-replay-btn').addEventListener('click', () => {
      this.score = 0;
      this.phase = 'ready';
      this.init();
    });
  }

  finish() {
    this.scoreClient.saveScore(this.gameType, this.weekId, this.score, this.maxScore);
    this.renderResults();
  }

  start() {
    this.phase = 'playing';
  }

  init() {}
}

window.CognitivePantryGame = CognitivePantryGame;

// ─── WordRecallGame ──────────────────────────────────────────────────────────

class WordRecallGame extends CognitivePantryGame {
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

window.WordRecallGame = WordRecallGame;

// ─── EraTriviaGame ───────────────────────────────────────────────────────────

class EraTriviaGame extends CognitivePantryGame {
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

window.EraTriviaGame = EraTriviaGame;

// ─── ProgressDashboard ───────────────────────────────────────────────────────

class ProgressDashboard {
  constructor(scoreClient) {
    this.client = scoreClient;
  }

  getStats() {
    const scores = this.client.getAllScores();
    const totalGames = scores.length;
    const weeksActive = new Set(scores.map(s => s.weekId)).size;
    const bestScores = {};
    for (const s of scores) {
      const current = bestScores[s.gameType];
      if (!current || s.score > current.score) {
        bestScores[s.gameType] = s;
      }
    }
    return { totalGames, weeksActive, bestScores };
  }

  getTrend(gameType) {
    const scores = this.client.getScoresByGame(gameType);
    if (scores.length < 2) return 'no-data';
    const first = scores[0];
    const last = scores[scores.length - 1];
    const firstPct = first.score / first.maxScore;
    const lastPct = last.score / last.maxScore;
    const diff = lastPct - firstPct;
    if (diff > 0.05) return 'improving';
    if (diff < -0.05) return 'declining';
    return 'steady';
  }

  render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const stats = this.getStats();
    const gameLabels = {
      'word-recall': 'Word Recall',
      'era-trivia': 'Era Trivia',
    };

    const trendIcon = (trend) => {
      if (trend === 'improving') return '&#9650;';
      if (trend === 'declining') return '&#9660;';
      return '&#8212;';
    };

    const summaryCards = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 32px;">
        <div class="cp-card" style="text-align: center;">
          <p style="font-size: 48px; font-weight: 700; color: var(--cp-green-primary); margin: 0;">${stats.totalGames}</p>
          <p style="color: var(--cp-text-secondary); margin: 0;">Games Played</p>
        </div>
        <div class="cp-card" style="text-align: center;">
          <p style="font-size: 48px; font-weight: 700; color: var(--cp-green-primary); margin: 0;">${stats.weeksActive}</p>
          <p style="color: var(--cp-text-secondary); margin: 0;">Weeks Active</p>
        </div>
      </div>
    `;

    const gameTypes = Object.keys(stats.bestScores);
    let personalBests = '';

    if (gameTypes.length > 0) {
      const rows = gameTypes.map(type => {
        const best = stats.bestScores[type];
        const pct = Math.round((best.score / best.maxScore) * 100);
        const trend = this.getTrend(type);
        const label = gameLabels[type] || type;
        return `
          <div class="cp-card" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div>
              <p style="font-weight: 600; margin: 0;">${label}</p>
              <p style="color: var(--cp-text-secondary); font-size: 14px; margin: 0;">Best: ${best.score} / ${best.maxScore} (${pct}%)</p>
            </div>
            <div style="font-size: 24px; color: var(--cp-green-primary);" aria-label="Trend: ${trend}">
              ${trendIcon(trend)}
            </div>
          </div>
        `;
      }).join('');

      personalBests = `
        <h2 class="cp-heading-2" style="margin-bottom: 16px;">Personal Bests</h2>
        ${rows}
      `;
    } else {
      personalBests = `<p class="cp-body-lg">Play some games to see your personal bests here!</p>`;
    }

    container.innerHTML = summaryCards + personalBests;
  }
}

window.ProgressDashboard = ProgressDashboard;
