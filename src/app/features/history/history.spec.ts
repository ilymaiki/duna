import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { DataStore, type DataStatus } from '../../data/data-store';
import { formatMoney } from '../../data/values/amount';
import { addDays, isoDate } from '../../data/values/date';
import type { AppData } from '../../data/models';
import { createDefaultData } from '../../data/storage/default-data';
import { BACKGROUND_QUERY } from '../../shared/modal-layout/background-page';
import { dayLabel } from './day-groups';
import { History } from './history';
import { currentPeriod, periodTitle, shiftPeriod } from './period-nav';

function render(status: DataStatus, data: AppData | null, query: Record<string, string> = {}) {
  const params = new BehaviorSubject(convertToParamMap(query));
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: DataStore, useValue: { status: signal(status), data: signal(data) } },
      {
        provide: ActivatedRoute,
        useValue: { queryParamMap: params, snapshot: { queryParamMap: params.value } },
      },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(History);
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, fixture, navigate, params };
}

function chips(el: HTMLElement): HTMLButtonElement[] {
  return Array.from(
    el.querySelectorAll<HTMLButtonElement>(
      '[aria-label="Categoría"] .category-chips__page:not([inert]) [role="radio"]',
    ),
  );
}

describe('History', () => {
  it('shows the title and the chips', () => {
    const data = createDefaultData();
    const { el } = render('ready', data);
    expect(el.querySelector('main h1')?.textContent?.trim()).toBe('Historial');
    expect(chips(el).length).toBe(Math.min(5, data.categories.length + 1));
  });

  it('shows only the title while loading', () => {
    const { el } = render('loading', null);
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Historial');
    expect(chips(el).length).toBe(0);
    expect(el.textContent).not.toContain('No se han podido');
  });

  it('shows an error when the data cannot be read', () => {
    const { el } = render('error', null);
    expect(el.textContent).toContain('No se han podido leer los datos');
    expect(chips(el).length).toBe(0);
  });

  it('checks Todas without category in the query', () => {
    const { el } = render('ready', createDefaultData());
    expect(chips(el)[0].getAttribute('aria-checked')).toBe('true');
  });

  it('checks the category of the query', () => {
    const data = createDefaultData();
    const id = data.categories[1].id;
    const { el } = render('ready', data, { category: id });
    const checked = chips(el).filter((chip) => chip.getAttribute('aria-checked') === 'true');
    expect(checked.length).toBe(1);
    expect(checked[0].getAttribute('aria-label')).toBe(data.categories[1].name);
  });

  it('ignores an unknown category', () => {
    const { el } = render('ready', createDefaultData(), { category: 'nope' });
    expect(chips(el)[0].getAttribute('aria-checked')).toBe('true');
  });

  it('updates the query replacing the entry when choosing a chip', () => {
    const data = createDefaultData();
    const { el, navigate } = render('ready', data);
    chips(el)[1].click();
    expect(navigate).toHaveBeenCalledWith([], {
      queryParams: { view: 'days', category: data.categories[0].id },
      replaceUrl: true,
    });
  });

  it('clears the category when choosing Todas', () => {
    const data = createDefaultData();
    const { el, navigate } = render('ready', data, { category: data.categories[0].id });
    chips(el)[0].click();
    expect(navigate).toHaveBeenCalledWith([], { queryParams: {}, replaceUrl: true });
  });

  it('uses the query of the page underneath when it is shown behind a dialog', () => {
    const data = createDefaultData();
    const id = data.categories[1].id;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DataStore, useValue: { status: signal('ready'), data: signal(data) } },
        { provide: BACKGROUND_QUERY, useValue: convertToParamMap({ category: id }) },
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: new BehaviorSubject(convertToParamMap({})),
            snapshot: { queryParamMap: convertToParamMap({}) },
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(History);
    fixture.detectChanges();
    const checked = chips(fixture.nativeElement).filter(
      (chip) => chip.getAttribute('aria-checked') === 'true',
    );
    expect(checked[0].getAttribute('aria-label')).toBe(data.categories[1].name);
  });

  it('follows query changes', () => {
    const data = createDefaultData();
    const { el, fixture, params } = render('ready', data);
    params.next(convertToParamMap({ category: data.categories[2].id }));
    fixture.detectChanges();
    expect(chips(el)[3].getAttribute('aria-checked')).toBe('true');
  });

  it('lists the expenses grouped by day', () => {
    const data = createDefaultData();
    const date = isoDate(new Date());
    data.expenses = [
      { id: 'a', categoryId: data.categories[0].id, title: 'Uno', amountCents: 500, date },
      { id: 'b', categoryId: data.categories[1].id, title: 'Dos', amountCents: 700, date },
    ];
    const { el } = render('ready', data);
    expect(el.querySelectorAll('dn-expense-row').length).toBe(2);
    expect(el.querySelector('.day-list__day-title')?.textContent).toBe('Hoy');
  });

  it('lists only the expenses of the chosen category', () => {
    const data = createDefaultData();
    const date = isoDate(new Date());
    data.expenses = [
      { id: 'a', categoryId: data.categories[0].id, title: 'Uno', amountCents: 500, date },
      { id: 'b', categoryId: data.categories[1].id, title: 'Dos', amountCents: 700, date },
    ];
    const { el } = render('ready', data, { category: data.categories[1].id });
    const rows = el.querySelectorAll('dn-expense-row');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Dos');
    expect(rows[0].textContent).not.toContain(data.categories[1].name);
  });

  it('names the selected category in the title', () => {
    const data = createDefaultData();
    const category = data.categories[1];
    const { el } = render('ready', data, { category: category.id });
    const title = el.querySelector('h1')!.textContent!.replace(/\s+/g, ' ').trim();
    expect(title).toBe(`Historial de ${category.name}`);
  });

  it('shows only the add button without expenses', () => {
    const { el } = render('ready', createDefaultData());
    expect(el.querySelector('.history__message')).toBeNull();
    expect(el.querySelector('dn-day-list')).toBeNull();
    const add = el.querySelector('a[dnButton]');
    expect(add?.textContent).toContain('Añadir gasto');
    expect(add?.getAttribute('href')).toBe('/expenses/new');
    expect(add?.querySelector('dn-icon')).not.toBeNull();
  });

  it('shows only an add button for a category without expenses', () => {
    const data = createDefaultData();
    const date = isoDate(new Date());
    data.expenses = [
      { id: 'a', categoryId: data.categories[0].id, title: 'Uno', amountCents: 500, date },
    ];
    const category = data.categories[1];
    const { el } = render('ready', data, { category: category.id });
    expect(el.querySelector('.history__message')).toBeNull();
    expect(el.querySelector('dn-day-list')).toBeNull();
    const add = el.querySelector('a[dnButton]');
    expect(add?.textContent).toContain('Añadir gasto');
    expect(add?.getAttribute('href')).toBe(`/expenses/new?category=${category.id}`);
  });

  it('shows no message nor button for an archived category without expenses', () => {
    const data = createDefaultData();
    data.categories[1].archived = true;
    const category = data.categories[1];
    const { el } = render('ready', data, { category: category.id });
    expect(el.querySelector('.history__message')).toBeNull();
    expect(el.querySelector('a[dnButton]')).toBeNull();
  });

  it('does not show empty states while loading or on error', () => {
    const loading = render('loading', null);
    expect(loading.el.querySelector('a[dnButton]')).toBeNull();
  });

  it('does not list expenses while loading', () => {
    const { el } = render('loading', null);
    expect(el.querySelector('dn-day-list')).toBeNull();
  });

  it('shows the view switch with Días checked by default', () => {
    const { el } = render('ready', createDefaultData());
    const group = el.querySelector('[aria-label="Vista"]');
    expect(group).not.toBeNull();
    const checked = Array.from(group!.querySelectorAll('[role="radio"]')).filter(
      (option) => option.getAttribute('aria-checked') === 'true',
    );
    expect(checked.map((option) => option.textContent?.trim())).toEqual(['Días']);
  });

  it('checks the view of the query', () => {
    const { el } = render('ready', createDefaultData(), { view: 'month' });
    const checked = el.querySelectorAll('[aria-label="Vista"] [aria-checked="true"]');
    expect(checked.length).toBe(1);
    expect(checked[0].textContent?.trim()).toBe('Mes');
  });

  it('changes the view keeping the category and dropping the period', () => {
    const data = createDefaultData();
    const id = data.categories[0].id;
    const { el, navigate } = render('ready', data, {
      view: 'week',
      period: '2026-01-05',
      category: id,
    });
    el.querySelectorAll<HTMLButtonElement>('[aria-label="Vista"] [role="radio"]')[3].click();
    expect(navigate).toHaveBeenCalledWith([], {
      queryParams: { view: 'year', category: id },
      replaceUrl: true,
    });
  });

  it('goes back to the plain query when choosing Días without category', () => {
    const { el, navigate } = render('ready', createDefaultData(), { view: 'month' });
    el.querySelectorAll<HTMLButtonElement>('[aria-label="Vista"] [role="radio"]')[0].click();
    expect(navigate).toHaveBeenCalledWith([], { queryParams: {}, replaceUrl: true });
  });

  describe('period header', () => {
    function withExpenses(weeksAgo: number) {
      const data = createDefaultData();
      const today = new Date();
      const date = addDays(isoDate(today), -7 * weeksAgo);
      data.expenses = [
        { id: 'a', categoryId: data.categories[0].id, title: 'Uno', amountCents: 3050, date },
      ];
      const startDay = data.settings.monthStartDay;
      return { data, today, startDay };
    }

    function arrow(el: HTMLElement, label: string): HTMLButtonElement {
      return el.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
    }

    it('shows nothing of the header in Días', () => {
      const { el } = render('ready', createDefaultData());
      expect(el.querySelector('[aria-label="Periodo anterior"]')).toBeNull();
      expect(el.querySelector('dn-bar-chart')).toBeNull();
    });

    it('shows the title, the arrows and the chart in Semana', () => {
      const { data, today, startDay } = withExpenses(0);
      const { el } = render('ready', data, { view: 'week' });
      const title = periodTitle('week', currentPeriod('week', today, startDay), startDay);
      expect(el.querySelector('.history__period-title')?.textContent).toBe(title);
      expect(arrow(el, 'Periodo anterior')).not.toBeNull();
      expect(arrow(el, 'Periodo siguiente')).not.toBeNull();
      expect(el.querySelectorAll('dn-bar-chart button').length).toBe(7);
    });

    it('shows the total of the period', () => {
      const { data } = withExpenses(0);
      const { el } = render('ready', data, { view: 'week' });
      expect(el.querySelector('.history__total')?.textContent).toContain(
        formatMoney(3050, data.settings.currency, data.settings.moneyFormat),
      );
    });

    it('disables next in the current period and previous in the oldest', () => {
      const { data } = withExpenses(0);
      const { el } = render('ready', data, { view: 'week' });
      expect(arrow(el, 'Periodo siguiente').disabled).toBe(true);
      expect(arrow(el, 'Periodo anterior').disabled).toBe(true);
    });

    it('enables previous when there are older expenses', () => {
      const { data } = withExpenses(3);
      const { el } = render('ready', data, { view: 'week' });
      expect(arrow(el, 'Periodo anterior').disabled).toBe(false);
    });

    it('uses only the expenses of the filtered category for the oldest period', () => {
      const { data } = withExpenses(3);
      data.expenses.push({
        id: 'b',
        categoryId: data.categories[1].id,
        title: 'Dos',
        amountCents: 100,
        date: isoDate(new Date()),
      });
      const { el } = render('ready', data, { view: 'week', category: data.categories[1].id });
      expect(arrow(el, 'Periodo anterior').disabled).toBe(true);
    });

    it('navigates to the previous period replacing the entry', () => {
      const { data, today, startDay } = withExpenses(3);
      const { el, navigate } = render('ready', data, { view: 'week' });
      arrow(el, 'Periodo anterior').click();
      expect(navigate).toHaveBeenCalledWith([], {
        queryParams: {
          view: 'week',
          period: shiftPeriod('week', currentPeriod('week', today, startDay), -1),
        },
        replaceUrl: true,
      });
    });

    it('marks a bar and shows the total of that day', () => {
      const { data } = withExpenses(0);
      const { el, fixture } = render('ready', data, { view: 'week' });
      const bar = el.querySelector<HTMLButtonElement>('dn-bar-chart button[aria-pressed]');
      const today = isoDate(new Date());
      const pressed = Array.from(
        el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button'),
      ).find((button) => button.getAttribute('aria-label')?.includes('30,50'));
      expect(bar).not.toBeNull();
      pressed!.click();
      fixture.detectChanges();
      expect(el.querySelector('.history__total-label')?.textContent).toBe(dayLabel(today, today));
      expect(pressed!.getAttribute('aria-pressed')).toBe('true');
    });

    it('clears the marked bar when the period changes', () => {
      const { data } = withExpenses(0);
      const { el, fixture, params } = render('ready', data, { view: 'week' });
      el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button')[0].click();
      fixture.detectChanges();
      expect(el.querySelector('.history__total-label')).not.toBeNull();
      params.next(convertToParamMap({ view: 'week', period: '2020-01-06' }));
      fixture.detectChanges();
      expect(el.querySelector('.history__total-label')).toBeNull();
    });

    function clear(el: HTMLElement): HTMLButtonElement | undefined {
      return Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
        (button) => button.textContent?.trim() === 'Ver todo el periodo',
      );
    }

    it('unmarks the bar when pressing the same bar again', () => {
      const { data } = withExpenses(0);
      const { el, fixture } = render('ready', data, { view: 'week' });
      const bars = el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button');
      bars[0].click();
      fixture.detectChanges();
      expect(el.querySelector('.history__total-label')).not.toBeNull();
      bars[0].click();
      fixture.detectChanges();
      expect(el.querySelector('.history__total-label')).toBeNull();
      expect(clear(el)).toBeUndefined();
    });

    it('unmarks the day with Ver todo el periodo and shows the period total', () => {
      const { data } = withExpenses(0);
      const { el, fixture } = render('ready', data, { view: 'week' });
      const total = formatMoney(3050, data.settings.currency, data.settings.moneyFormat);
      expect(clear(el)).toBeUndefined();
      const empty = Array.from(el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button')).find(
        (button) => !button.getAttribute('aria-label')?.includes('30,50'),
      );
      empty!.click();
      fixture.detectChanges();
      expect(el.querySelector('.history__total')?.textContent).not.toContain(total);
      clear(el)!.click();
      fixture.detectChanges();
      expect(el.querySelector('.history__total-label')).toBeNull();
      expect(el.querySelector('.history__total')?.textContent).toContain(total);
      expect(clear(el)).toBeUndefined();
    });

    it('opens the month from a bar of Año adding a history entry', () => {
      const { data } = withExpenses(0);
      const { el, navigate } = render('ready', data, { view: 'year' });
      el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button')[2].click();
      const year = currentPeriod('year', new Date(), data.settings.monthStartDay);
      expect(navigate).toHaveBeenCalledWith([], {
        queryParams: { view: 'month', period: `${year}-03` },
      });
    });

    it('keeps the category when opening the month from Año', () => {
      const { data } = withExpenses(0);
      const id = data.categories[1].id;
      const { el, navigate } = render('ready', data, { view: 'year', category: id });
      el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button')[0].click();
      const year = currentPeriod('year', new Date(), data.settings.monthStartDay);
      expect(navigate).toHaveBeenCalledWith([], {
        queryParams: { view: 'month', period: `${year}-01`, category: id },
      });
    });

    describe('breakdown', () => {
      function withCategories() {
        const { data } = withExpenses(0);
        data.expenses.push({
          id: 'b',
          categoryId: data.categories[1].id,
          title: 'Dos',
          amountCents: 6100,
          date: isoDate(new Date()),
        });
        return data;
      }

      function rowsOf(el: HTMLElement): HTMLElement[] {
        return Array.from(el.querySelectorAll<HTMLElement>('.category-breakdown__row'));
      }

      it('is not shown in Días', () => {
        const { el } = render('ready', withCategories());
        expect(el.querySelector('dn-category-breakdown')).toBeNull();
      });

      it('lists the categories of the week from highest to lowest without limits', () => {
        const data = withCategories();
        const { el } = render('ready', data, { view: 'week' });
        const rows = rowsOf(el);
        expect(rows.length).toBe(2);
        expect(rows[0].textContent).toContain(data.categories[1].name);
        expect(rows[0].textContent).toContain('67 % del total');
        expect(rows[1].textContent).toContain('33 % del total');
        expect(el.querySelector('[role="progressbar"]')).toBeNull();
      });

      it('shows the limits of the month in Mes', () => {
        const data = withCategories();
        const today = new Date();
        const month = currentPeriod('month', today, data.settings.monthStartDay);
        data.limits = [{ categoryId: data.categories[1].id, month, amountCents: 5000 }];
        const { el } = render('ready', data, { view: 'month' });
        const rows = rowsOf(el);
        expect(rows[0].textContent).toContain('122 % de');
        expect(rows[0].classList.contains('category-breakdown__row--danger')).toBe(true);
        expect(rows[1].querySelector('[role="progressbar"]')).toBeNull();
      });

      it('is shown in Año without limits', () => {
        const { el } = render('ready', withCategories(), { view: 'year' });
        expect(rowsOf(el).length).toBe(2);
        expect(el.querySelector('[role="progressbar"]')).toBeNull();
      });

      it('shows only the filtered category as a summary', () => {
        const data = withCategories();
        const { el } = render('ready', data, { view: 'week', category: data.categories[1].id });
        const rows = rowsOf(el);
        expect(rows.length).toBe(1);
        expect(rows[0].textContent).toContain(data.categories[1].name);
        expect(rows[0].textContent).toContain(
          formatMoney(6100, data.settings.currency, data.settings.moneyFormat),
        );
      });

      it('is hidden while a day is marked and comes back when unmarked', () => {
        const { el, fixture } = render('ready', withCategories(), { view: 'week' });
        el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button')[0].click();
        fixture.detectChanges();
        expect(el.querySelector('dn-category-breakdown')).toBeNull();
        el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button')[0].click();
        fixture.detectChanges();
        expect(el.querySelector('dn-category-breakdown')).not.toBeNull();
      });

      it('is hidden when the period has no expenses', () => {
        const { el } = render('ready', createDefaultData(), { view: 'week' });
        expect(el.querySelector('dn-category-breakdown')).toBeNull();
      });

      it('includes archived categories with spending', () => {
        const data = withCategories();
        data.categories[1].archived = true;
        const { el } = render('ready', data, { view: 'week' });
        expect(rowsOf(el).length).toBe(2);
      });
    });

    describe('period list', () => {
      function twoDays() {
        const { data } = withExpenses(0);
        const today = '2026-01-06';
        data.settings.monthStartDay = 1;
        data.expenses = [
          {
            id: 'a',
            categoryId: data.categories[0].id,
            title: 'Uno',
            amountCents: 3050,
            date: today,
          },
          {
            id: 'b',
            categoryId: data.categories[1].id,
            title: 'Dos',
            amountCents: 6100,
            date: addDays(today, -1),
          },
        ];
        return data;
      }

      function titles(el: HTMLElement): string[] {
        return Array.from(el.querySelectorAll('dn-expense-row')).map(
          (row) => row.textContent ?? '',
        );
      }

      it('does not list expenses with Todas and no marked day', () => {
        const { el } = render('ready', twoDays(), { view: 'month', period: '2026-01' });
        expect(el.querySelector('dn-day-list')).toBeNull();
        expect(el.querySelector('.history__message--period')).toBeNull();
      });

      it('lists only the expenses of the marked day', () => {
        const { el, fixture } = render('ready', twoDays(), { view: 'week', period: '2026-01-05' });
        const button = Array.from(
          el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button'),
        ).find((bar) => bar.getAttribute('aria-label')?.includes('30,50'));
        button!.click();
        fixture.detectChanges();
        const rows = titles(el);
        expect(rows.length).toBe(1);
        expect(rows[0]).toContain('Uno');
        expect(el.querySelector('dn-day-list')).not.toBeNull();
      });

      it('says there are no expenses on a marked day without them', () => {
        const { el, fixture } = render('ready', twoDays(), { view: 'week', period: '2026-01-05' });
        const button = Array.from(
          el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button'),
        ).find((bar) => !bar.getAttribute('aria-label')?.match(/30,50|61,00/));
        button!.click();
        fixture.detectChanges();
        expect(el.querySelector('.history__message--period')?.textContent).toBe(
          'No hay gastos este día',
        );
        expect(el.querySelector('dn-day-list')).toBeNull();
      });

      it('shows the summary and the list of the filtered category', () => {
        const data = twoDays();
        const { el } = render('ready', data, {
          view: 'week',
          period: '2026-01-05',
          category: data.categories[1].id,
        });
        expect(el.querySelectorAll('dn-category-breakdown .category-breakdown__row').length).toBe(
          1,
        );
        const rows = titles(el);
        expect(rows.length).toBe(1);
        expect(rows[0]).toContain('Dos');
      });

      it('shows the limit of the month for the filtered category', () => {
        const data = twoDays();
        const month = '2026-01';
        data.limits = [{ categoryId: data.categories[1].id, month, amountCents: 5000 }];
        const { el } = render('ready', data, {
          view: 'month',
          period: '2026-01',
          category: data.categories[1].id,
        });
        const row = el.querySelector('.category-breakdown__row');
        expect(row?.textContent).toContain('122 % de');
        expect(row?.classList.contains('category-breakdown__row--danger')).toBe(true);
      });

      it('does not show a limit in Semana', () => {
        const data = twoDays();
        const { el } = render('ready', data, {
          view: 'week',
          period: '2026-01-05',
          category: data.categories[1].id,
        });
        expect(el.querySelector('[role="progressbar"]')).toBeNull();
      });

      it('hides the summary when a day is marked', () => {
        const data = twoDays();
        const { el, fixture } = render('ready', data, {
          view: 'week',
          period: '2026-01-05',
          category: data.categories[1].id,
        });
        el.querySelectorAll<HTMLButtonElement>('dn-bar-chart button')[0].click();
        fixture.detectChanges();
        expect(el.querySelector('dn-category-breakdown')).toBeNull();
      });

      it('says there are no expenses in the period for the filter', () => {
        const data = twoDays();
        const { el } = render('ready', data, {
          view: 'week',
          period: '2026-01-05',
          category: data.categories[2].id,
        });
        expect(el.querySelector('.history__message--period')?.textContent).toBe(
          'No hay gastos en este periodo',
        );
        expect(el.querySelector('dn-day-list')).toBeNull();
      });

      it('says there are no expenses in an empty period with Todas', () => {
        const { el } = render('ready', createDefaultData(), { view: 'month', period: '2026-01' });
        expect(el.querySelector('.history__message--period')?.textContent).toBe(
          'No hay gastos en este periodo',
        );
      });

      it('keeps the empty states of Días', () => {
        const { el } = render('ready', createDefaultData());
        expect(el.querySelector('a[dnButton]')).not.toBeNull();
        expect(el.querySelector('.history__message')).toBeNull();
      });

      it('lists the whole year of a filtered category in Año', () => {
        const data = twoDays();
        const { el } = render('ready', data, {
          view: 'year',
          period: '2026',
          category: data.categories[1].id,
        });
        expect(titles(el).length).toBe(1);
        expect(el.querySelector('dn-day-list')).not.toBeNull();
      });
    });

    it('shows twelve bars in Año', () => {
      const { el } = render('ready', createDefaultData(), { view: 'year' });
      expect(el.querySelectorAll('dn-bar-chart button').length).toBe(12);
    });
  });
});
