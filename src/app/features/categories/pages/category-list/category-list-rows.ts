import { canDeleteCategory } from '../../../../data/categories/categories';
import { categoryMonthExpenses } from '../../../../data/categories/month-summary';
import type { AppData } from '../../../../data/models';
import { formatMoney } from '../../../../data/values/money/amount';
import {
  groupCategories,
  type CategoryGroups,
  type CategoryRow,
} from '../../logic/category-groups';
import { sortRows, type SortKey } from '../../logic/category-sort';

export interface CategoryListRow extends CategoryRow {
  spentCents: number;
  spent: string;
  deletable: boolean;
}

export interface CategoryListGroups {
  active: CategoryListRow[];
  archived: CategoryGroups['archived'];
}

export function buildCategoryListGroups(
  data: AppData,
  month: string,
  sortKey: SortKey,
): CategoryListGroups {
  const { currency, moneyFormat } = data.settings;
  const { active, archived } = groupCategories(data.categories, data.shortcuts);
  const rows = active.map((row) => {
    const spentCents = categoryMonthExpenses(data, row.id, month).reduce(
      (sum, expense) => sum + expense.amountCents,
      0,
    );
    return {
      ...row,
      spentCents,
      spent: formatMoney(spentCents, currency, moneyFormat),
      deletable: canDeleteCategory(data, row.id),
    };
  });
  return { active: sortRows(rows, sortKey), archived };
}
