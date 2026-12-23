import { createLongPress, LONG_PRESS_MS } from './long-press';

describe('createLongPress', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('runs the action after holding, and says so only once', () => {
    const press = createLongPress();
    const action = vi.fn();
    press.start(action, true);
    vi.advanceTimersByTime(LONG_PRESS_MS - 1);
    expect(action).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(action).toHaveBeenCalledOnce();
    expect(press.consume()).toBe(true);
    expect(press.consume()).toBe(false);
  });

  it('does nothing when released early', () => {
    const press = createLongPress();
    const action = vi.fn();
    press.start(action, true);
    press.cancel();
    vi.advanceTimersByTime(LONG_PRESS_MS);
    expect(action).not.toHaveBeenCalled();
    expect(press.consume()).toBe(false);
  });

  it('does not run when disabled, and forgets the previous press', () => {
    const press = createLongPress();
    const action = vi.fn();
    press.start(action, true);
    vi.advanceTimersByTime(LONG_PRESS_MS);
    press.start(action, false);
    vi.advanceTimersByTime(LONG_PRESS_MS);
    expect(action).toHaveBeenCalledOnce();
    expect(press.consume()).toBe(false);
  });
});
