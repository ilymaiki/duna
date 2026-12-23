export const LONG_PRESS_MS = 450;

export function createLongPress() {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let fired = false;

  function cancel(): void {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  return {
    cancel,
    start(action: () => void, enabled: boolean): void {
      cancel();
      fired = false;
      if (!enabled) {
        return;
      }
      timer = setTimeout(() => {
        timer = null;
        fired = true;
        action();
      }, LONG_PRESS_MS);
    },
    consume(): boolean {
      const result = fired;
      fired = false;
      return result;
    },
  };
}
