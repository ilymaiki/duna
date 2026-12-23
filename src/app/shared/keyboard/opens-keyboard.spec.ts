import { opensKeyboard } from './opens-keyboard';

function input(type: string): HTMLInputElement {
  const element = document.createElement('input');
  element.type = type;
  return element;
}

describe('opensKeyboard', () => {
  it('accepts text areas and written inputs', () => {
    expect(opensKeyboard(document.createElement('textarea'))).toBe(true);
    expect(opensKeyboard(input('text'))).toBe(true);
    expect(opensKeyboard(input('search'))).toBe(true);
  });

  it('rejects other controls and no target', () => {
    expect(opensKeyboard(input('checkbox'))).toBe(false);
    expect(opensKeyboard(document.createElement('button'))).toBe(false);
    expect(opensKeyboard(null)).toBe(false);
  });
});
