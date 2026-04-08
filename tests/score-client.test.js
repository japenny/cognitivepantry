import { ScoreClient } from '../assets/cp-score-client.js';

describe('ScoreClient', () => {
  it('saves a score to localStorage', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    const stored = JSON.parse(localStorage.getItem('cp_score_word-recall_week-1'));
    expect(stored.score).toBe(8);
    expect(stored.maxScore).toBe(12);
    expect(stored.gameType).toBe('word-recall');
    expect(stored.weekId).toBe('week-1');
    expect(stored.date).toBeDefined();
  });

  it('retrieves all scores', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    client.saveScore('era-trivia', 'week-1', 6, 10);
    const scores = client.getAllScores();
    expect(scores).toHaveLength(2);
    expect(scores[0].gameType).toBe('word-recall');
    expect(scores[1].gameType).toBe('era-trivia');
  });

  it('retrieves scores filtered by game type', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    client.saveScore('era-trivia', 'week-1', 6, 10);
    client.saveScore('word-recall', 'week-2', 10, 12);
    const scores = client.getScoresByGame('word-recall');
    expect(scores).toHaveLength(2);
    expect(scores.every(s => s.gameType === 'word-recall')).toBe(true);
  });

  it('calculates current streak', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    client.saveScore('word-recall', 'week-2', 9, 12);
    client.saveScore('word-recall', 'week-3', 7, 12);
    expect(client.getWeeksWithScores()).toBe(3);
  });

  it('returns empty array when no scores exist', () => {
    const client = new ScoreClient();
    expect(client.getAllScores()).toEqual([]);
  });

  it('finds the best score for a game type', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    client.saveScore('word-recall', 'week-2', 11, 12);
    client.saveScore('word-recall', 'week-3', 9, 12);
    const best = client.getBestScore('word-recall');
    expect(best.score).toBe(11);
  });
});
