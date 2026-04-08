import { EraTriviaGame } from '../assets/cp-era-trivia.js';

describe('EraTriviaGame', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    container.id = 'era-trivia';
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  const sampleQuestions = [
    { question: 'What did a gallon of milk cost in 1975?', options: ['$0.89', '$1.57', '$2.25', '$0.45'], correctIndex: 1 },
    { question: 'Who won the World Series in 1972?', options: ['Cincinnati Reds', 'Oakland Athletics', 'New York Yankees', 'Pittsburgh Pirates'], correctIndex: 1 },
    { question: 'What year did the first Star Wars movie come out?', options: ['1975', '1976', '1977', '1978'], correctIndex: 2 },
  ];

  const defaultConfig = { containerId: 'era-trivia', gameType: 'era-trivia', weekId: 'week-1', questions: sampleQuestions };

  it('initializes with the provided questions', () => {
    const game = new EraTriviaGame(defaultConfig);
    expect(game.questions).toHaveLength(3);
    expect(game.maxScore).toBe(3);
    expect(game.currentIndex).toBe(0);
  });

  it('renders the first question on start', () => {
    const game = new EraTriviaGame(defaultConfig);
    game.init();
    game.start();
    const questionEl = container.querySelector('.cp-trivia-question');
    expect(questionEl.textContent).toContain('gallon of milk');
    const options = container.querySelectorAll('.cp-game-option');
    expect(options.length).toBe(4);
  });

  it('scores a correct answer', () => {
    const game = new EraTriviaGame(defaultConfig);
    game.checkAnswer(0, 1);
    expect(game.score).toBe(1);
  });

  it('does not score an incorrect answer', () => {
    const game = new EraTriviaGame(defaultConfig);
    game.checkAnswer(0, 0);
    expect(game.score).toBe(0);
  });

  it('tracks answers for all questions', () => {
    const game = new EraTriviaGame(defaultConfig);
    game.checkAnswer(0, 1); // correct
    game.checkAnswer(1, 0); // wrong
    game.checkAnswer(2, 2); // correct
    expect(game.score).toBe(2);
    expect(game.answers).toEqual([
      { questionIndex: 0, selectedIndex: 1, correct: true },
      { questionIndex: 1, selectedIndex: 0, correct: false },
      { questionIndex: 2, selectedIndex: 2, correct: true },
    ]);
  });

  it('saves score to localStorage on finish', () => {
    const game = new EraTriviaGame(defaultConfig);
    game.score = 2;
    game.maxScore = 3;
    game.finish();
    const stored = JSON.parse(localStorage.getItem('cp_score_era-trivia_week-1'));
    expect(stored.score).toBe(2);
    expect(stored.maxScore).toBe(3);
  });
});
