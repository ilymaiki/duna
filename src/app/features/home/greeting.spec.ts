import { formatMoney } from '../../data/amount';
import { fillGreeting, greetingTemplates, pickGreeting, type GreetingContext } from './greeting';

function context(overrides: Partial<GreetingContext> = {}): GreetingContext {
  return {
    name: 'Ana',
    now: new Date(2026, 11, 15, 10, 0),
    todaySpentCents: 0,
    currency: 'EUR',
    limitStatuses: [],
    ...overrides,
  };
}

describe('greetingTemplates', () => {
  it('always includes the asked-for phrase', () => {
    expect(greetingTemplates(context())).toContain('¿Mucho gasto hoy, {n}?');
  });

  it('picks the phrases of the time of day', () => {
    expect(greetingTemplates(context({ now: new Date(2026, 11, 15, 6, 0) }))).toContain('Buenos días, {n}');
    expect(greetingTemplates(context({ now: new Date(2026, 11, 15, 13, 0) }))).toContain('Buenas tardes, {n}');
    expect(greetingTemplates(context({ now: new Date(2026, 11, 15, 21, 0) }))).toContain('Buenas noches, {n}');
    expect(greetingTemplates(context({ now: new Date(2026, 11, 15, 2, 0) }))).toContain('Buenas noches, {n}');
    expect(greetingTemplates(context())).not.toContain('Buenas tardes, {n}');
  });

  it('adds Friday and weekend phrases only on those days', () => {
    expect(greetingTemplates(context({ now: new Date(2026, 11, 18, 10) }))).toContain('¡Por fin viernes, {n}!');
    expect(greetingTemplates(context({ now: new Date(2026, 11, 19, 10) }))).toContain('Buen finde, {n}');
    expect(greetingTemplates(context({ now: new Date(2026, 11, 20, 10) }))).toContain('Buen finde, {n}');
    expect(greetingTemplates(context())).not.toContain('Buen finde, {n}');
  });

  it('knows the start and the end of months of 28, 30 and 31 days', () => {
    const start = 'Mes nuevo, {n}. Empezamos de cero';
    const end = 'Recta final del mes, {n}';
    expect(greetingTemplates(context({ now: new Date(2026, 11, 3, 10) }))).toContain(start);
    expect(greetingTemplates(context({ now: new Date(2026, 11, 4, 10) }))).not.toContain(start);
    expect(greetingTemplates(context({ now: new Date(2026, 11, 29, 10) }))).toContain(end);
    expect(greetingTemplates(context({ now: new Date(2026, 11, 28, 10) }))).not.toContain(end);
    expect(greetingTemplates(context({ now: new Date(2026, 10, 28, 10) }))).toContain(end);
    expect(greetingTemplates(context({ now: new Date(2027, 1, 26, 10) }))).toContain(end);
    expect(greetingTemplates(context({ now: new Date(2027, 1, 25, 10) }))).not.toContain(end);
  });

  it('mentions today only when something was spent today', () => {
    expect(greetingTemplates(context())).not.toContain('Hoy llevas {amount}, {n}');
    expect(greetingTemplates(context({ todaySpentCents: 1 }))).toContain('Hoy llevas {amount}, {n}');
  });

  it('talks about the worst limit status only', () => {
    const danger = greetingTemplates(context({ limitStatuses: ['success', 'warning', 'danger'] }));
    expect(danger).toContain('Ojo, {n}: hay un límite superado');
    expect(danger).not.toContain('{n}, algún límite va justo');
    expect(greetingTemplates(context({ limitStatuses: ['success', 'warning'] }))).toContain(
      '{n}, algún límite va justo',
    );
    expect(greetingTemplates(context({ limitStatuses: ['success'] }))).toContain('Todo bajo control, {n}');
    expect(greetingTemplates(context())).not.toContain('Todo bajo control, {n}');
  });
});

describe('fillGreeting', () => {
  it('puts the name and today amount', () => {
    expect(fillGreeting('¿Mucho gasto hoy, {n}?', context())).toBe('¿Mucho gasto hoy, Ana?');
    expect(fillGreeting('Hoy llevas {amount}, {n}', context({ todaySpentCents: 3050 }))).toBe(
      `Hoy llevas ${formatMoney(3050, 'EUR')}, Ana`,
    );
  });

  it('removes the name cleanly when there is none', () => {
    const noName = context({ name: '' });
    expect(fillGreeting('¿Mucho gasto hoy, {n}?', noName)).toBe('¿Mucho gasto hoy?');
    expect(fillGreeting('Ojo, {n}: hay un límite superado', noName)).toBe('Ojo: hay un límite superado');
    expect(fillGreeting('{n}, algún límite va justo', noName)).toBe('Algún límite va justo');
    expect(fillGreeting('Mes nuevo, {n}. Empezamos de cero', noName)).toBe('Mes nuevo. Empezamos de cero');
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
        contexts.push({ now, limitStatuses: [...limitStatuses], todaySpentCents: 1250 });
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
      'Mes nuevo, {n}. Empezamos de cero',
      'Recta final del mes, {n}',
      'Hoy llevas {amount}, {n}',
      'Ojo, {n}: hay un límite superado',
      '{n}, algún límite va justo',
      'Todo bajo control, {n}',
    ]) {
      expect(templates).toContain(expected);
    }
  });

  it('leaves every phrase clean: no {n}, loose commas, double spaces or lowercase start', () => {
    const noName = context({ name: '', todaySpentCents: 1250 });
    for (const template of allTemplates()) {
      const text = fillGreeting(template, noName);
      expect(text, template).not.toContain('{n}');
      expect(text, template).not.toContain('{amount}');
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
      expect(fillGreeting(template, context({ todaySpentCents: 1250 }))).toContain('Ana');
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
