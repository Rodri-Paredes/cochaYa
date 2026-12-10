export type NoticeFeedItem = {
  _id: string;
  incident: string;
  title: string;
  body: string;
  status: string;
  createdAt: string;
  readAt: string | null;
};

export type NoticeFeed = {items: NoticeFeedItem[]; total: number; unread: number; page: number; limit: 30};
const NOTICE_STATUSES = new Set(['pending', 'in_progress', 'resolved', 'closed', 'rejected', 'duplicate']);

const invalidFeed = (): never => {
  throw new Error('El servidor devolvió avisos incompletos. Conservamos la bandeja anterior; vuelve a intentar.');
};

export function parseNoticeFeed(value: unknown): NoticeFeed {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return invalidFeed();
  const feed = value as Record<string, unknown>;
  const {items, total, unread, page, limit} = feed;
  const maxItems = Number.isSafeInteger(total) && Number.isSafeInteger(page) && (page as number) > 0 && limit === 30
    ? Math.max(0, Math.min(30, (total as number) - ((page as number) - 1) * 30)) : 0;
  if (!Array.isArray(items) || !Number.isSafeInteger(total) || (total as number) < 0
    || !Number.isSafeInteger(unread) || (unread as number) < 0
    || (unread as number) > (total as number)
    || !Number.isSafeInteger(page) || (page as number) < 1
    || limit !== 30
    || (page as number) > Math.max(1, Math.ceil((total as number) / 30))
    || items.length > maxItems) return invalidFeed();

  for (const item of items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return invalidFeed();
    const notice = item as Record<string, unknown>;
    if (typeof notice._id !== 'string' || !notice._id.trim()
      || typeof notice.incident !== 'string' || !notice.incident.trim()
      || typeof notice.title !== 'string' || !notice.title.trim()
      || typeof notice.body !== 'string' || !notice.body.trim()
      || typeof notice.status !== 'string' || !NOTICE_STATUSES.has(notice.status)
      || !Object.prototype.hasOwnProperty.call(notice, 'readAt')
      || typeof notice.createdAt !== 'string' || !Number.isFinite(Date.parse(notice.createdAt))
      || (notice.readAt !== null && (typeof notice.readAt !== 'string' || !Number.isFinite(Date.parse(notice.readAt))))) return invalidFeed();
  }
  return {items: items as NoticeFeedItem[], total: total as number, unread: unread as number, page: page as number, limit: 30};
}
