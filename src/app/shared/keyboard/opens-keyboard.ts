const KEYBOARD_INPUT_TYPES = ['text', 'search', 'number', 'email', 'tel', 'url', 'password'];

export function opensKeyboard(target: EventTarget | null): boolean {
  if (target instanceof HTMLTextAreaElement) {
    return true;
  }
  return target instanceof HTMLInputElement && KEYBOARD_INPUT_TYPES.includes(target.type);
}
