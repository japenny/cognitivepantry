import { WordRecallGame } from '../assets/cp-word-recall.js';

describe('WordRecallGame', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    container.id = 'word-recall';
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  const defaultConfig = {
    containerId: 'word-recall',
    gameType: 'word-recall',
    weekId: 'week-1',
    words: ['apple', 'bicycle', 'candle', 'dolphin', 'elephant'],
    displayTimeMs: 100,
  };

  it('initializes with the provided word list', () => {
    const game = new WordRecallGame(defaultConfig);
    expect(game.words).toEqual(['apple', 'bicycle', 'candle', 'dolphin', 'elephant']);
    expect(game.maxScore).toBe(5);
  });

  it('shows words during the memorize phase', () => {
    const game = new WordRecallGame(defaultConfig);
    game.init();
    game.start();
    const chips = container.querySelectorAll('.cp-game-word-chip');
    expect(chips.length).toBe(5);
    expect(chips[0].textContent.trim()).toBe('apple');
  });

  it('scores correctly for exact matches', () => {
    const game = new WordRecallGame(defaultConfig);
    const score = game.calculateScore(['apple', 'dolphin', 'candle']);
    expect(score.correct).toEqual(['apple', 'candle', 'dolphin']);
    expect(score.missed).toEqual(['bicycle', 'elephant']);
    expect(score.count).toBe(3);
  });

  it('scores case-insensitively', () => {
    const game = new WordRecallGame(defaultConfig);
    const score = game.calculateScore(['APPLE', 'Dolphin']);
    expect(score.correct).toEqual(['apple', 'dolphin']);
    expect(score.count).toBe(2);
  });

  it('ignores duplicate guesses', () => {
    const game = new WordRecallGame(defaultConfig);
    const score = game.calculateScore(['apple', 'apple', 'apple']);
    expect(score.count).toBe(1);
  });

  it('ignores empty and whitespace-only guesses', () => {
    const game = new WordRecallGame(defaultConfig);
    const score = game.calculateScore(['apple', '', '  ', 'dolphin']);
    expect(score.count).toBe(2);
  });

  it('saves the final score to localStorage', () => {
    const game = new WordRecallGame(defaultConfig);
    game.score = 3;
    game.maxScore = 5;
    game.finish();
    const stored = JSON.parse(localStorage.getItem('cp_score_word-recall_week-1'));
    expect(stored.score).toBe(3);
    expect(stored.maxScore).toBe(5);
  });
});
