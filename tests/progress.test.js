import { ProgressDashboard } from '../assets/cp-progress.js';
import { ScoreClient } from '../assets/cp-score-client.js';

describe('ProgressDashboard', () => {
  it('reports zero stats when no scores exist', () => {
    const dashboard = new ProgressDashboard(new ScoreClient());
    const stats = dashboard.getStats();
    expect(stats.totalGames).toBe(0);
    expect(stats.weeksActive).toBe(0);
    expect(stats.bestScores).toEqual({});
  });

  it('calculates total games played', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    client.saveScore('era-trivia', 'week-1', 6, 10);
    client.saveScore('word-recall', 'week-2', 10, 12);
    const stats = new ProgressDashboard(client).getStats();
    expect(stats.totalGames).toBe(3);
  });

  it('calculates weeks active', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    client.saveScore('era-trivia', 'week-1', 6, 10);
    client.saveScore('word-recall', 'week-3', 10, 12);
    const stats = new ProgressDashboard(client).getStats();
    expect(stats.weeksActive).toBe(2);
  });

  it('finds best score per game type', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    client.saveScore('word-recall', 'week-2', 11, 12);
    client.saveScore('era-trivia', 'week-1', 6, 10);
    const stats = new ProgressDashboard(client).getStats();
    expect(stats.bestScores['word-recall'].score).toBe(11);
    expect(stats.bestScores['era-trivia'].score).toBe(6);
  });

  it('calculates improving trend', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 6, 12);
    client.saveScore('word-recall', 'week-2', 8, 12);
    client.saveScore('word-recall', 'week-3', 10, 12);
    expect(new ProgressDashboard(client).getTrend('word-recall')).toBe('improving');
  });

  it('reports steady trend', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    client.saveScore('word-recall', 'week-2', 8, 12);
    expect(new ProgressDashboard(client).getTrend('word-recall')).toBe('steady');
  });

  it('reports no-data trend with fewer than 2 scores', () => {
    const client = new ScoreClient();
    client.saveScore('word-recall', 'week-1', 8, 12);
    expect(new ProgressDashboard(client).getTrend('word-recall')).toBe('no-data');
  });
});
