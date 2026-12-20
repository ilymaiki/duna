import { FirstGreeting } from './first-greeting';

describe('FirstGreeting', () => {
  it('is not pending until it is marked', () => {
    expect(new FirstGreeting().take()).toBe(false);
  });

  it('is handed over once and then cleared', () => {
    const first = new FirstGreeting();
    first.mark();
    expect(first.take()).toBe(true);
    expect(first.take()).toBe(false);
  });
});
