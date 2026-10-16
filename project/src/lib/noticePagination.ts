export function clampNoticePage(requestedPage: number, total: number, pageSize = 30): number {
  const safePageSize = Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 30;
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  const pages = Math.max(1, Math.ceil(safeTotal / safePageSize));
  const safePage = Number.isFinite(requestedPage) ? Math.max(1, Math.floor(requestedPage)) : 1;
  return Math.min(safePage, pages);
}
