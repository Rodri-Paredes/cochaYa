const IMAGE_PROFILES = Object.freeze([
  Object.freeze({maxSide: 1600, compress: 0.72}),
  Object.freeze({maxSide: 1200, compress: 0.56}),
]);
const MAX_SOURCE_BYTES = 50 * 1024 * 1024;

function validateSourceSize(size) {
  if (typeof size === 'number' && size > MAX_SOURCE_BYTES) {
    throw new Error('La foto original supera 50 MB. Elige una imagen más ligera.');
  }
}
const SOURCE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);
const SOURCE_MIME_BY_EXTENSION = Object.freeze({
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.heic': 'image/heic', '.heif': 'image/heif',
});

function resolveSupportedSourceMime(mime, extension) {
  const normalizedMime = String(mime || '').toLowerCase() === 'image/jpg' ? 'image/jpeg' : String(mime || '').toLowerCase();
  if (SOURCE_MIME_TYPES.has(normalizedMime)) return normalizedMime;
  if (normalizedMime && normalizedMime !== 'application/octet-stream' && normalizedMime !== 'binary/octet-stream') return null;
  return SOURCE_MIME_BY_EXTENSION[String(extension || '').toLowerCase()] || null;
}

function removeUriUnlessSource(uri, sourceUri, remove) {
  if (!uri || uri === sourceUri) return;
  try { remove(uri); } catch {}
}

function withTimeout(operation, timeoutMs, timeoutMessage, onLateResolve) {
  let timedOut = false;
  let timer;
  const observed = Promise.resolve(operation).then(value => {
    if (timedOut && onLateResolve) {
      try { onLateResolve(value); } catch {}
    }
    return value;
  });
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      reject(new Error(timeoutMessage));
    }, timeoutMs);
  });
  return Promise.race([observed, deadline]).finally(() => clearTimeout(timer));
}

function resizeDimensions(width, height, maxSide) {
  if (![width, height, maxSide].every(value => Number.isFinite(value) && value > 0)) {
    throw new Error('No se pudieron leer las dimensiones de la foto.');
  }
  const scale = Math.min(1, maxSide / Math.max(width, height));
  if (scale === 1) return undefined;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

async function encodeWithProfiles({uri, dimensions, maxBytes, prepare, remove}) {
  let temporaryUri;
  const safelyRemove = path => removeUriUnlessSource(path, uri, remove);

  try {
    for (const profile of IMAGE_PROFILES) {
      const resize = resizeDimensions(dimensions.width, dimensions.height, profile.maxSide);
      const result = await prepare(uri, {...profile, resize});
      temporaryUri = result.uri;
      if (!result.base64) throw new Error('No se pudo preparar la foto. Vuelve a seleccionarla e inténtalo otra vez.');
      if (Math.ceil(result.base64.length * 3 / 4) <= maxBytes) {
        return `data:image/jpeg;base64,${result.base64}`;
      }
      safelyRemove(temporaryUri);
      temporaryUri = undefined;
    }
    throw new Error('La imagen preparada supera 5 MB. Elige una foto con menos detalle e inténtalo otra vez.');
  } finally {
    if (temporaryUri) safelyRemove(temporaryUri);
  }
}

module.exports = {IMAGE_PROFILES, MAX_SOURCE_BYTES, validateSourceSize, resizeDimensions, encodeWithProfiles, removeUriUnlessSource, resolveSupportedSourceMime, withTimeout};
