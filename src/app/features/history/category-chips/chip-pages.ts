export const CHIPS_PER_PAGE = 5;

export function chipPageCount(total: number): number {
  return Math.max(1, Math.ceil(total / CHIPS_PER_PAGE));
}

export function chipPageOf(index: number): number {
  return Math.floor(Math.max(0, index) / CHIPS_PER_PAGE);
}

export function clampChipPage(page: number, total: number): number {
  return Math.min(Math.max(0, page), chipPageCount(total) - 1);
}
