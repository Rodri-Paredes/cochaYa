const PAGE_SIZE = 30;

function parseNoticePage(value) {
  if (value === undefined) return {valid: true, page: 1};
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return {valid: false};
  const page = Number(value);
  if (!Number.isSafeInteger(page) || page < 1) return {valid: false};
  return {valid: true, page};
}

function resolveNoticePage(requestedPage, total, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  return {page, limit: pageSize, skip: (page - 1) * pageSize};
}

module.exports = {PAGE_SIZE, parseNoticePage, resolveNoticePage};
