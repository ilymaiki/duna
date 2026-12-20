import { formatMoney } from '../../data/amount';
import type { Currency } from '../../data/models';
import type { LimitStatus } from './month-summary';

export interface GreetingContext {
  name: string;
  now: Date;
  todaySpentCents: number;
  currency: Currency;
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

const SPENT_TODAY = ['Hoy: {amount}, {n}'];
const LIMIT_EXCEEDED = ['Ojo, {n}: te pasaste'];
const LIMIT_NEAR = ['{n}, límite justo'];
const LIMITS_OK = ['Todo en orden, {n}'];

function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function greetingTemplates(context: GreetingContext): string[] {
  const { now, todaySpentCents, limitStatuses } = context;
  const templates = [...ALWAYS];

  const hour = now.getHours();
  if (hour >= 6 && hour < 13) templates.push(...MORNING);
  else if (hour >= 13 && hour < 21) templates.push(...AFTERNOON);
  else templates.push(...NIGHT);

  const weekday = now.getDay();
  if (weekday === 5) templates.push(...FRIDAY);
  if (weekday === 6 || weekday === 0) templates.push(...WEEKEND);

  const day = now.getDate();
  if (day <= 3) templates.push(...MONTH_START);
  if (day > daysInMonth(now) - 3) templates.push(...MONTH_END);

  if (todaySpentCents > 0) templates.push(...SPENT_TODAY);

  if (limitStatuses.includes('danger')) templates.push(...LIMIT_EXCEEDED);
  else if (limitStatuses.includes('warning')) templates.push(...LIMIT_NEAR);
  else if (limitStatuses.length > 0) templates.push(...LIMITS_OK);

  return templates;
}

export function fillGreeting(template: string, context: GreetingContext): string {
  const amount = formatMoney(context.todaySpentCents, context.currency);
  let text = template.replace('{amount}', amount);
  if (context.name === '') {
    text = text.replace(/^\{n\}, /, '').replace(/,? \{n\}/, '');
  } else {
    text = text.replace('{n}', context.name);
  }
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

export function pickGreeting(context: GreetingContext, roll: number): string {
  const templates = greetingTemplates(context);
  const index = Math.min(templates.length - 1, Math.max(0, Math.floor(roll * templates.length)));
  return fillGreeting(templates[index], context);
}
