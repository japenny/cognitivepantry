import { ScoreClient } from './cp-score-client.js';

export class CognitivePantryGame {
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

// Make available globally for Shopify Liquid sections
if (typeof window !== 'undefined') {
  window.CognitivePantryGame = CognitivePantryGame;
}
