import { CognitivePantryGame } from '../assets/cp-game-engine.js';

describe('CognitivePantryGame', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    container.id = 'test-game';
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  it('initializes with a container element', () => {
    const game = new CognitivePantryGame({ containerId: 'test-game', gameType: 'test', weekId: 'week-1' });
    expect(game.container).toBe(container);
    expect(game.gameType).toBe('test');
    expect(game.weekId).toBe('week-1');
  });

  it('starts in the ready phase', () => {
    const game = new CognitivePantryGame({ containerId: 'test-game', gameType: 'test', weekId: 'week-1' });
    expect(game.phase).toBe('ready');
  });

  it('tracks score and max score', () => {
    const game = new CognitivePantryGame({ containerId: 'test-game', gameType: 'test', weekId: 'week-1' });
    game.score = 8;
    game.maxScore = 12;
    expect(game.score).toBe(8);
    expect(game.maxScore).toBe(12);
  });

  it('renders a start button in ready phase', () => {
    const game = new CognitivePantryGame({ containerId: 'test-game', gameType: 'test', weekId: 'week-1' });
    game.renderReady('Test Game', 'Click to start');
    const btn = container.querySelector('.cp-btn');
    expect(btn).not.toBeNull();
    expect(btn.textContent).toContain('Start');
  });

  it('renders score in results phase', () => {
    const game = new CognitivePantryGame({ containerId: 'test-game', gameType: 'test', weekId: 'week-1' });
    game.score = 8;
    game.maxScore = 12;
    game.renderResults();
    const scoreDisplay = container.querySelector('.cp-game-score');
    expect(scoreDisplay).not.toBeNull();
    expect(scoreDisplay.textContent).toContain('8');
    expect(scoreDisplay.textContent).toContain('12');
  });

  it('saves score to localStorage on finish', () => {
    const game = new CognitivePantryGame({ containerId: 'test-game', gameType: 'test', weekId: 'week-1' });
    game.score = 8;
    game.maxScore = 12;
    game.finish();
    const stored = JSON.parse(localStorage.getItem('cp_score_test_week-1'));
    expect(stored.score).toBe(8);
  });
});
