import {
  fillGreeting,
  greetingTemplates,
  isLongGreeting,
  LONG_GREETING_LENGTH,
  pickGreeting,
  type GreetingContext,
} from './greeting';

function context(overrides: Partial<GreetingContext> = {}): GreetingContext {
  return {
    name: 'Ana',
    now: new Date(2026, 11, 15, 10, 0),
    limitStatuses: [],
    ...overrides,
  };
}

describe('greetingTemplates', () => {
  it('always includes the asked-for phrase', () => {
    expect(greetingTemplates(context())).toContain('¿Gasto hoy, {n}?');
  });

  it('picks the phrases of the time of day', () => {
    expect(greetingTemplates(context({ now: new Date(2026, 11, 15, 6, 0) }))).toContain(
      'Buenos días, {n}',
    );
    expect(greetingTemplates(context({ now: new Date(2026, 11, 15, 13, 0) }))).toContain(
      'Buenas tardes, {n}',
    );
    expect(greetingTemplates(context({ now: new Date(2026, 11, 15, 21, 0) }))).toContain(
      'Buenas noches, {n}',
    );
    expect(greetingTemplates(context({ now: new Date(2026, 11, 15, 2, 0) }))).toContain(
      'Buenas noches, {n}',
    );
    expect(greetingTemplates(context())).not.toContain('Buenas tardes, {n}');
  });

  it('adds Friday and weekend phrases only on those days', () => {
    expect(greetingTemplates(context({ now: new Date(2026, 11, 18, 10) }))).toContain(
      '¡Por fin viernes, {n}!',
    );
    expect(greetingTemplates(context({ now: new Date(2026, 11, 19, 10) }))).toContain(
      'Buen finde, {n}',
    );
    expect(greetingTemplates(context({ now: new Date(2026, 11, 20, 10) }))).toContain(
      'Buen finde, {n}',
    );
    expect(greetingTemplates(context())).not.toContain('Buen finde, {n}');
  });

  it('knows the start and the end of months of 28, 30 and 31 days', () => {
    const start = 'Mes nuevo, {n}';
    const end = 'Recta final, {n}';
    expect(greetingTemplates(context({ now: new Date(2026, 11, 3, 10) }))).toContain(start);
    expect(greetingTemplates(context({ now: new Date(2026, 11, 4, 10) }))).not.toContain(start);
    expect(greetingTemplates(context({ now: new Date(2026, 11, 29, 10) }))).toContain(end);
    expect(greetingTemplates(context({ now: new Date(2026, 11, 28, 10) }))).not.toContain(end);
    expect(greetingTemplates(context({ now: new Date(2026, 10, 28, 10) }))).toContain(end);
    expect(greetingTemplates(context({ now: new Date(2027, 1, 26, 10) }))).toContain(end);
    expect(greetingTemplates(context({ now: new Date(2027, 1, 25, 10) }))).not.toContain(end);
    expect(greetingTemplates(context({ now: new Date(2028, 1, 27, 10) }))).toContain(end);
    expect(greetingTemplates(context({ now: new Date(2028, 1, 26, 10) }))).not.toContain(end);
  });

  it('talks about the worst limit status only', () => {
    const danger = greetingTemplates(context({ limitStatuses: ['success', 'warning', 'danger'] }));
    expect(danger).toContain('Ojo, {n}: te pasaste');
    expect(danger).not.toContain('{n}, límite justo');
    expect(greetingTemplates(context({ limitStatuses: ['success', 'warning'] }))).toContain(
      '{n}, límite justo',
    );
    expect(greetingTemplates(context({ limitStatuses: ['success'] }))).toContain(
      'Todo en orden, {n}',
    );
    expect(greetingTemplates(context())).not.toContain('Todo en orden, {n}');
  });
});

describe('fillGreeting', () => {
  it('puts the name', () => {
    expect(fillGreeting('¿Gasto hoy, {n}?', context())).toBe('¿Gasto hoy, Ana?');
  });

  it('removes the name cleanly when there is none', () => {
    const noName = context({ name: '' });
    expect(fillGreeting('¿Gasto hoy, {n}?', noName)).toBe('¿Gasto hoy?');
    expect(fillGreeting('Ojo, {n}: te pasaste', noName)).toBe('Ojo: te pasaste');
    expect(fillGreeting('{n}, límite justo', noName)).toBe('Límite justo');
    expect(fillGreeting('Mes nuevo, {n}', noName)).toBe('Mes nuevo');
  });
});

describe('greetings without a name', () => {
  function allTemplates(): string[] {
    const contexts: Partial<GreetingContext>[] = [];
    for (const now of [
      new Date(2026, 11, 1, 8),
      new Date(2026, 11, 18, 15),
      new Date(2026, 11, 19, 23),
      new Date(2026, 11, 31, 10),
    ]) {
      for (const limitStatuses of [[], ['success'], ['warning'], ['danger']] as const) {
        contexts.push({ now, limitStatuses: [...limitStatuses] });
      }
    }
    const templates = new Set<string>();
    for (const overrides of contexts) {
      greetingTemplates(context(overrides)).forEach((t) => templates.add(t));
    }
    return [...templates];
  }

  it('reaches every kind of phrase', () => {
    const templates = allTemplates();
    for (const expected of [
      'Hola, {n}',
      'Buenos días, {n}',
      'Buenas tardes, {n}',
      'Buenas noches, {n}',
      '¡Por fin viernes, {n}!',
      'Buen finde, {n}',
      'Mes nuevo, {n}',
      'Recta final, {n}',
      'Ojo, {n}: te pasaste',
      '{n}, límite justo',
      'Todo en orden, {n}',
    ]) {
      expect(templates).toContain(expected);
    }
  });

  it('leaves every phrase clean: no {n}, loose commas, double spaces or lowercase start', () => {
    const noName = context({ name: '' });
    for (const template of allTemplates()) {
      const text = fillGreeting(template, noName);
      expect(text, template).not.toContain('{n}');
      expect(text, template).not.toMatch(/ {2}/);
      expect(text, template).not.toMatch(/^\s|\s$/);
      expect(text, template).not.toMatch(/^[¿¡]?\s*,/);
      expect(text, template).not.toMatch(/,\s*([?!:.]|$)/);
      expect(text, template).not.toMatch(/\s[,?!:.]/);
      const first = text.replace(/^[¿¡]/, '').charAt(0);
      expect(first, template).toBe(first.toUpperCase());
      expect(first, template).not.toBe(first.toLowerCase());
    }
  });

  it('keeps the name in every phrase when there is one', () => {
    for (const template of allTemplates()) {
      expect(fillGreeting(template, context())).toContain('Ana');
    }
  });
});

describe('pickGreeting', () => {
  it('uses the roll to pick, first and last included', () => {
    const templates = greetingTemplates(context());
    expect(pickGreeting(context(), 0)).toBe(fillGreeting(templates[0], context()));
    expect(pickGreeting(context(), 0.9999)).toBe(fillGreeting(templates.at(-1)!, context()));
  });

  it('never goes out of the list, even with a bad roll', () => {
    expect(pickGreeting(context(), 1)).toBeTruthy();
    expect(pickGreeting(context(), -1)).toBeTruthy();
  });
});

describe('first visit with an easter egg name', () => {
  it('always picks one of the easter egg phrases, whatever the roll', () => {
    const egg = context({ name: '@Neklock' });
    const phrases = ['Hola papu', '¿Crees que algún día te ganará Mario?', 'Te quiero papu'];
    for (const roll of [0, 0.3, 0.6, 0.9999]) {
      expect(phrases).toContain(pickGreeting(egg, roll, true));
    }
  });

  it('keeps the usual greetings for other names and for later visits', () => {
    const usual = pickGreeting(context(), 0);
    expect(pickGreeting(context(), 0, true)).toBe(usual);
    const egg = context({ name: 'neklock' });
    expect(pickGreeting(egg, 0)).toBe(fillGreeting(greetingTemplates(egg)[0], egg));
  });
});

describe('easter egg greetings', () => {
  it('adds the special phrases of a name to the usual ones, ignoring case and @', () => {
    for (const name of ['Ilymaiki', 'ilymaiki', '@ILYMAIKI', ' @ilymaiki ']) {
      const templates = greetingTemplates(context({ name }));
      expect(templates).toContain('Usuario equivocado');
      expect(templates).toContain('Hola, {n}');
    }
  });

  it('does not add them for other names', () => {
    expect(greetingTemplates(context({ name: 'Ana' }))).not.toContain('Usuario equivocado');
    expect(greetingTemplates(context({ name: '@neklock' }))).toContain('Hola papu');
  });
});

describe('isLongGreeting', () => {
  it('flags the greetings that do not fit in one line', () => {
    expect(isLongGreeting('Hola, Ana')).toBe(false);
    expect(isLongGreeting('Me da que no eres el verdadero Ilymaiki')).toBe(true);
    expect(isLongGreeting('a'.repeat(LONG_GREETING_LENGTH))).toBe(false);
    expect(isLongGreeting('a'.repeat(LONG_GREETING_LENGTH + 1))).toBe(true);
  });
});
