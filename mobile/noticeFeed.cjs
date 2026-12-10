function clampNoticePage(requestedPage, total, pageSize = 30) {
  const pages = Math.max(1, Math.ceil(Math.max(0, Number(total) || 0) / Math.max(1, Number(pageSize) || 30)));
  return Math.min(pages, Math.max(1, Math.floor(Number(requestedPage) || 1)));
}

const NOTICE_STATUSES = new Set(['pending', 'in_progress', 'resolved', 'closed', 'rejected', 'duplicate']);

function parseNoticeFeed(value) {
  const invalid = () => {throw new Error('El servidor devolvió avisos incompletos. Conservamos la bandeja anterior; vuelve a intentar.');};
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid();
  const {items, total, unread, page, limit} = value;
  const pageCount = Number.isSafeInteger(total) && Number.isSafeInteger(limit) && limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 0;
  const maxItems = Number.isSafeInteger(total) && Number.isSafeInteger(page) && Number.isSafeInteger(limit) && page > 0 && limit > 0
    ? Math.max(0, Math.min(limit, total - (page - 1) * limit)) : 0;
  if (!Array.isArray(items) || !Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(unread) || unread < 0
    || !Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit !== 30
    || unread > total || page > pageCount || items.length > maxItems) invalid();
  for (const item of items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)
      || typeof item._id !== 'string' || !item._id.trim()
      || typeof item.title !== 'string' || !item.title.trim() || typeof item.body !== 'string' || !item.body.trim()
      || typeof item.incident !== 'string' || !item.incident.trim()
      || !NOTICE_STATUSES.has(item.status) || !Object.prototype.hasOwnProperty.call(item, 'readAt')
      || typeof item.createdAt !== 'string' || !Number.isFinite(Date.parse(item.createdAt))
      || (item.readAt !== null && (typeof item.readAt !== 'string' || !Number.isFinite(Date.parse(item.readAt))))) invalid();
  }
  return {items, total, unread, page, limit};
}

module.exports = {clampNoticePage, parseNoticeFeed};
