'use strict';

const VIEW_SIZE = 224;
const CANVAS_SIZE = VIEW_SIZE * 2;
const CHANNELS = 3;
const CLASS_NAMES = ['Drawing', 'Hentai', 'Neutral', 'Porn', 'Sexy'];
const PATCH_ORIGINS = [
  [0, 0],
  [VIEW_SIZE, 0],
  [0, VIEW_SIZE],
  [VIEW_SIZE, VIEW_SIZE],
  [VIEW_SIZE / 2, VIEW_SIZE / 2],
];

function extractModerationPatches(data, width = CANVAS_SIZE, height = CANVAS_SIZE, channels = CHANNELS) {
  const pixels = Buffer.isBuffer(data) ? data : Buffer.from(data || []);
  if (width !== CANVAS_SIZE || height !== CANVAS_SIZE || channels !== CHANNELS ||
      pixels.length !== width * height * channels) {
    throw new Error('La imagen no pudo dividirse para el análisis');
  }

  const rowBytes = VIEW_SIZE * CHANNELS;
  return PATCH_ORIGINS.map(([left, top]) => {
    const patch = Buffer.allocUnsafe(VIEW_SIZE * rowBytes);
    for (let row = 0; row < VIEW_SIZE; row++) {
      const start = ((top + row) * width + left) * channels;
      pixels.copy(patch, row * rowBytes, start, start + rowBytes);
    }
    return patch;
  });
}

function combineModerationPredictions(predictionViews) {
  if (!Array.isArray(predictionViews) || predictionViews.length !== PATCH_ORIGINS.length + 1) {
    throw new Error('El análisis no cubrió todas las vistas de la imagen');
  }
  const maximumByClass = new Map(CLASS_NAMES.map(className => [className, 0]));
  for (const predictions of predictionViews) {
    if (!Array.isArray(predictions) || predictions.length !== CLASS_NAMES.length) {
      throw new Error('El análisis devolvió una vista incompleta');
    }
    const seen = new Set();
    for (const prediction of predictions) {
      if (!prediction || !CLASS_NAMES.includes(prediction.className) || seen.has(prediction.className) ||
          typeof prediction.probability !== 'number' || !Number.isFinite(prediction.probability) ||
          prediction.probability < 0 || prediction.probability > 1) {
        throw new Error('El análisis devolvió una vista inválida');
      }
      seen.add(prediction.className);
      maximumByClass.set(prediction.className, Math.max(maximumByClass.get(prediction.className), prediction.probability));
    }
    if (seen.size !== CLASS_NAMES.length) throw new Error('El análisis devolvió una vista incompleta');
  }
  return CLASS_NAMES.map(className => ({className, probability: maximumByClass.get(className)}));
}

module.exports = {VIEW_SIZE, CANVAS_SIZE, extractModerationPatches, combineModerationPredictions};
