describe('test setup', () => {
  it('runs in jsdom with localStorage', () => {
    localStorage.setItem('test', 'works');
    expect(localStorage.getItem('test')).toBe('works');
  });
});
