const CP_SCORE_PREFIX = 'cp_score_';

export class ScoreClient {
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

// Make available globally for Shopify Liquid sections
if (typeof window !== 'undefined') {
  window.ScoreClient = ScoreClient;
}
