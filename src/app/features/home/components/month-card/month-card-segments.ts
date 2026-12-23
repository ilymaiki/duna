import type { CategorySummary } from '../../../../data/categories/month-summary';
import type { CategoryColor } from '../../../../data/models';

export interface BarSegment {
  id: string;
  name: string;
  color: CategoryColor;
  permille: number;
}

export function buildSegments(categories: CategorySummary[], totalCents: number): BarSegment[] {
  if (totalCents <= 0) return [];
  const segments: BarSegment[] = [];
  let cumulativeCents = 0;
  let previousEdge = 0;
  for (const category of categories) {
    if (category.spentCents <= 0) continue;
    cumulativeCents += category.spentCents;
    const edge = Math.min(1000, Math.floor((cumulativeCents * 1000) / totalCents));
    segments.push({
      id: category.id,
      name: category.name,
      color: category.color,
      permille: edge - previousEdge,
    });
    previousEdge = edge;
  }
  return segments;
}
