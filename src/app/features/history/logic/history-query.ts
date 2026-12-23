import type { Category } from '../../../data/models';
import { isValidMonthKey, isValidWeekKey, isValidYearKey } from '../../../data/values/dates/period';
import { currentPeriod } from './period-nav';

export type HistoryView = 'days' | 'week' | 'month' | 'year';

export interface HistoryQuery {
  view: HistoryView;
  period: string;
  categoryId: string | null;
}

export interface QueryParams {
  get(name: string): string | null;
}

const VIEWS: readonly HistoryView[] = ['days', 'week', 'month', 'year'];

function parseView(text: string | null): HistoryView {
  return VIEWS.find((view) => view === text) ?? 'days';
}

function currentPeriodOf(view: HistoryView, today: Date, startDay: number): string {
  return view === 'days' ? '' : currentPeriod(view, today, startDay);
}

function isValidPeriod(view: HistoryView, period: string): boolean {
  switch (view) {
    case 'week':
      return isValidWeekKey(period);
    case 'month':
      return isValidMonthKey(period);
    case 'year':
      return isValidYearKey(period);
    default:
      return false;
  }
}

function parsePeriod(
  view: HistoryView,
  text: string | null,
  today: Date,
  startDay: number,
): string {
  const current = currentPeriodOf(view, today, startDay);
  if (view === 'days' || text === null || !isValidPeriod(view, text) || text > current) {
    return current;
  }
  return text;
}

export function parseHistoryQuery(
  params: QueryParams,
  categories: Pick<Category, 'id'>[],
  today: Date,
  startDay: number,
): HistoryQuery {
  const view = parseView(params.get('view'));
  const category = params.get('category');
  return {
    view,
    period: parsePeriod(view, params.get('period'), today, startDay),
    categoryId: categories.some((candidate) => candidate.id === category) ? category : null,
  };
}

export function historyQueryParams(state: HistoryQuery): Record<string, string> {
  const params: Record<string, string> = {};
  if (state.view !== 'days' || state.categoryId !== null) {
    params['view'] = state.view;
  }
  if (state.view !== 'days' && state.period !== '') {
    params['period'] = state.period;
  }
  if (state.categoryId !== null) {
    params['category'] = state.categoryId;
  }
  return params;
}
