const configuredThreshold = Number(process.env.IMAGE_MODERATION_BLOCK_THRESHOLD);
const configuredReviewThreshold = Number(process.env.IMAGE_MODERATION_REVIEW_THRESHOLD);
const configuredSexyThreshold = Number(process.env.IMAGE_MODERATION_SEXY_THRESHOLD);
const BLOCK_THRESHOLD = Number.isFinite(configuredThreshold) && configuredThreshold >= 0.5 && configuredThreshold <= 1 ? configuredThreshold : 0.7;
const REVIEW_THRESHOLD = Number.isFinite(configuredReviewThreshold) && configuredReviewThreshold >= 0.2 && configuredReviewThreshold < BLOCK_THRESHOLD ? configuredReviewThreshold : 0.45;
const SEXY_THRESHOLD = Number.isFinite(configuredSexyThreshold) && configuredSexyThreshold >= 0.1 && configuredSexyThreshold <= 1 ? configuredSexyThreshold : 0.35;
const MAX_IMAGE_PIXELS = 100_000_000;
const BLOCKED_CLASSES = new Set(['Porn', 'Hentai']);
const EXPECTED_CLASSES = new Set(['Drawing', 'Hentai', 'Neutral', 'Porn', 'Sexy']);

class ImageModerationError extends Error {
  constructor(kind) {
    super(kind === 'rejected'
      ? 'La fotografía no se puede adjuntar. Elige otra imagen adecuada para el reporte.'
      : kind === 'invalid'
        ? 'Usa una imagen estática de hasta 100 megapíxeles en PNG, JPEG o WebP.'
        : 'No se pudo validar la fotografía. Intenta nuevamente más tarde.');
    this.name = 'ImageModerationError';
    this.kind = kind;
    this.status = kind === 'unavailable' ? 503 : 422;
  }
}

function assertSupportedImageMetadata(metadata, maxPixels = MAX_IMAGE_PIXELS) {
  const {width, height, pages} = metadata || {};
  if (!Number.isSafeInteger(width) || width < 1 || !Number.isSafeInteger(height) || height < 1 ||
      (pages !== undefined && (!Number.isSafeInteger(pages) || pages !== 1)) || width * height > maxPixels) {
    throw new ImageModerationError('invalid');
  }
}

function isExplicit(predictions, threshold = BLOCK_THRESHOLD) {
  return predictions.some(({ className, probability }) =>
    BLOCKED_CLASSES.has(className) && Number(probability) >= threshold);
}

let modelPromise;
async function getModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      // tfjs-node 4.x still imports this deprecated helper, removed from Node 24.
      const nodeUtil = require('node:util');
      nodeUtil.isNullOrUndefined ||= value => value === null || value === undefined;
      const tf = require('@tensorflow/tfjs-node');
      const nsfw = require('nsfwjs');
      await tf.ready();
      return { tf, model: await nsfw.load() };
    })().catch(error => {
      modelPromise = undefined;
      throw error;
    });
  }
  return modelPromise;
}

async function classifyPhoto(dataUrl) {
  const sharp = require('sharp');
  const encoded = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  const imageOptions = {limitInputPixels: MAX_IMAGE_PIXELS};
  const metadata = await sharp(encoded, imageOptions).metadata();
  assertSupportedImageMetadata(metadata);
  const { tf, model } = await getModel();
  const { data, info } = await sharp(encoded, imageOptions)
    .rotate()
    .resize(224, 224, { fit: 'fill' })
    .toColourspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.channels !== 3 || data.length !== 224 * 224 * 3) {
    throw new Error('La imagen no pudo prepararse para el análisis');
  }
  const pixels = tf.tensor3d(new Uint8Array(data), [224, 224, 3]);
  try {
    return await model.classify(pixels);
  } finally {
    pixels.dispose();
  }
}

function createImageGuard(classifier = classifyPhoto, threshold = BLOCK_THRESHOLD, sexyThreshold = SEXY_THRESHOLD) {
  return async images => {
    for (const image of images) {
      let predictions;
      try {
        predictions = await classifier(image);
        if (!Array.isArray(predictions) || predictions.length !== EXPECTED_CLASSES.size ||
            predictions.some(p => !p || typeof p.className !== 'string' || !EXPECTED_CLASSES.has(p.className) ||
              typeof p.probability !== 'number' || !Number.isFinite(p.probability) || p.probability < 0 || p.probability > 1) ||
            new Set(predictions.map(p => p.className)).size !== EXPECTED_CLASSES.size) {
          throw new Error('El clasificador devolvió una respuesta inválida');
        }
      } catch (error) {
        if (error instanceof ImageModerationError) throw error;
        throw new ImageModerationError('unavailable');
      }
      if (isExplicit(predictions, threshold) || predictions.some(({ className, probability }) =>
        (BLOCKED_CLASSES.has(className) && Number(probability) >= REVIEW_THRESHOLD) ||
        (className === 'Sexy' && Number(probability) >= sexyThreshold))) {
        throw new ImageModerationError('rejected');
      }
    }
  };
}

const guardImages = createImageGuard();
async function assertSafeImages(images, testDecision) {
  // Integration tests use tiny transparent fixtures and exercise decisions separately
  // with synthetic predictions. Never enable this bypass outside the isolated test DB.
  if (process.env.NODE_ENV === 'test' && process.env.IMAGE_MODERATION_TEST_ALLOW === 'true' && process.env.TEST_MEMORY_DB === 'true') {
    if (testDecision === 'rejected' || testDecision === 'sexy') throw new ImageModerationError('rejected');
    if (testDecision === 'invalid') throw new ImageModerationError('invalid');
    if (testDecision === 'unavailable') throw new ImageModerationError('unavailable');
    return;
  }
  return guardImages(images);
}

module.exports = { assertSafeImages, assertSupportedImageMetadata, classifyPhoto, createImageGuard, isExplicit, ImageModerationError, MAX_IMAGE_PIXELS };
