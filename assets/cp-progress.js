import { ScoreClient } from './cp-score-client.js';

export class ProgressDashboard {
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

    if (scores.length < 2) {
      return 'no-data';
    }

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

if (typeof window !== 'undefined') {
  window.ProgressDashboard = ProgressDashboard;
}
