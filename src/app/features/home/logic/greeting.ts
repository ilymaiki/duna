import { daysInMonth, weekdayIndex } from '../../../data/values/dates/date';
import type { LimitStatus } from '../../../data/categories/limits';

export interface EasterEggGroup {
  names: readonly string[];
  phrases: readonly string[];
}

export const EASTER_EGGS: readonly EasterEggGroup[] = [
  {
    names: ['ilymaiki'],
    phrases: ['Usuario equivocado', 'Me da que no eres el verdadero {n}', 'Eyyy'],
  },

  {
    names: ['nekan', 'neklock'],
    phrases: ['Hola papu', 'Te quiero papu'],
  },

  {
    names: ['nepro', 'nepro_todo'],
    phrases: ['Qué marica tú', 'Hola, Neprete', 'Instálate ilyOs va', 'Rodando por la safor'],
  },

  {
    names: ['elmachote97'],
    phrases: ['¿Crees que llegaremos a vernos en aquella playa?', 'Suerte en la carrera papu'],
  },

  {
    names: ['vicvenpet', 'vensis'],
    phrases: ['Hola tetico', '¿Algún día volveremos al Etvan?'],
  },
];

export function normalizeEasterEggName(name: string): string {
  return name.trim().replace(/^@+/, '').toLowerCase();
}

export function easterEggPhrases(name: string): readonly string[] {
  const key = normalizeEasterEggName(name);
  const group = EASTER_EGGS.find((g) => g.names.includes(key));
  return group?.phrases ?? [];
}

export interface GreetingContext {
  name: string;
  now: Date;
  limitStatuses: LimitStatus[];
}

const ALWAYS = [
  'Hola, {n}',
  '¿Qué tal, {n}?',
  '¿Gasto hoy, {n}?',
  'Cuentas claras, {n}',
  '¿Anotamos, {n}?',
  'Paso a paso, {n}',
  'Vamos a ello, {n}',
  'A ver qué hay, {n}',
  'Listo para hoy, {n}',
];

const MORNING = ['Buenos días, {n}', '¡Buen día, {n}!', 'Despierta, {n}'];
const AFTERNOON = ['Buenas tardes, {n}', '¿Cómo va hoy, {n}?', 'Vamos con hoy, {n}'];
const NIGHT = ['Buenas noches, {n}', '¿Repaso, {n}?', 'Cierra el día, {n}'];

const FRIDAY = ['¡Por fin viernes, {n}!'];
const WEEKEND = ['Buen finde, {n}', '¿Plan barato, {n}?'];
const MONTH_START = ['Mes nuevo, {n}'];
const MONTH_END = ['Recta final, {n}'];

const LIMIT_EXCEEDED = ['Ojo, {n}: te pasaste'];
const LIMIT_NEAR = ['{n}, límite justo'];
const LIMITS_OK = ['Todo en orden, {n}'];

export function greetingTemplates(context: GreetingContext): string[] {
  const { now, limitStatuses } = context;
  const templates = [...ALWAYS];

  const hour = now.getHours();
  if (hour >= 6 && hour < 13) templates.push(...MORNING);
  else if (hour >= 13 && hour < 21) templates.push(...AFTERNOON);
  else templates.push(...NIGHT);

  const weekday = weekdayIndex(now);
  if (weekday === 4) templates.push(...FRIDAY);
  if (weekday >= 5) templates.push(...WEEKEND);

  const day = now.getDate();
  if (day <= 3) templates.push(...MONTH_START);
  if (day > daysInMonth(now.getFullYear(), now.getMonth() + 1) - 3) templates.push(...MONTH_END);

  if (limitStatuses.includes('danger')) templates.push(...LIMIT_EXCEEDED);
  else if (limitStatuses.includes('warning')) templates.push(...LIMIT_NEAR);
  else if (limitStatuses.length > 0) templates.push(...LIMITS_OK);

  templates.push(...easterEggPhrases(context.name));

  return templates;
}

export function fillGreeting(template: string, context: GreetingContext): string {
  let text = template;
  if (context.name === '') {
    text = text.replace(/^\{n\}, /, '').replace(/,? \{n\}/, '');
  } else {
    text = text.replace('{n}', context.name);
  }
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

export function pickGreeting(context: GreetingContext, roll: number, firstVisit = false): string {
  const eggs = easterEggPhrases(context.name);
  const templates = firstVisit && eggs.length > 0 ? [...eggs] : greetingTemplates(context);
  const index = Math.min(templates.length - 1, Math.max(0, Math.floor(roll * templates.length)));
  return fillGreeting(templates[index], context);
}

export const LONG_GREETING_LENGTH = 24;

export function isLongGreeting(text: string): boolean {
  return Array.from(text).length > LONG_GREETING_LENGTH;
}
