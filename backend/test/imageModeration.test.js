const test = require('node:test');
const assert = require('node:assert/strict');
const { assertSupportedImageMetadata, classifyPhoto, createImageGuard, ImageModerationError, MAX_IMAGE_PIXELS } = require('../lib/imageModeration');
const {combineModerationPredictions, extractModerationPatches} = require('../lib/moderationViews.cjs');

const safe = [
  { className: 'Drawing', probability: 0.01 }, { className: 'Hentai', probability: 0.01 },
  { className: 'Neutral', probability: 0.94 }, { className: 'Porn', probability: 0.01 },
  { className: 'Sexy', probability: 0.03 },
];
const explicit = [
  { className: 'Drawing', probability: 0.01 }, { className: 'Hentai', probability: 0.01 },
  { className: 'Neutral', probability: 0.03 }, { className: 'Porn', probability: 0.91 },
  { className: 'Sexy', probability: 0.04 },
];
const sexualized = [
  { className: 'Drawing', probability: 0.02 }, { className: 'Hentai', probability: 0.01 },
  { className: 'Neutral', probability: 0.2 }, { className: 'Porn', probability: 0.09 },
  { className: 'Sexy', probability: 0.68 },
];
const drawing = [
  { className: 'Drawing', probability: 0.91 }, { className: 'Hentai', probability: 0.02 },
  { className: 'Neutral', probability: 0.04 }, { className: 'Porn', probability: 0.01 },
  { className: 'Sexy', probability: 0.02 },
];

test('permite una fotografía de calle clasificada como neutral', async () => {
  await createImageGuard(async () => safe)(['synthetic-image']);
});

test('rechaza contenido sexual explícito con error 422', async () => {
  await assert.rejects(createImageGuard(async () => explicit)(['synthetic-image']), error => {
    assert.ok(error instanceof ImageModerationError);
    assert.equal(error.status, 422);
    assert.equal(error.kind, 'rejected');
    return true;
  });
});

test('rechaza desnudez probable clasificada como Sexy desde el umbral configurado', async () => {
  await assert.rejects(createImageGuard(async () => sexualized)(['synthetic-image']), error => error.status === 422);
});

test('permite resultados Sexy por debajo del umbral para limitar falsos positivos', async () => {
  const borderline = safe.map(item => ({ ...item }));
  borderline[2].probability = 0.3;
  borderline[4].probability = 0.34;
  await createImageGuard(async () => borderline)(['synthetic-image']);
});

test('rechaza una clasificación ambigua de posible contenido explícito', async () => {
  const uncertain = [
    { className: 'Drawing', probability: 0.01 }, { className: 'Hentai', probability: 0.52 },
    { className: 'Neutral', probability: 0.45 }, { className: 'Porn', probability: 0.01 },
    { className: 'Sexy', probability: 0.01 },
  ];
  await assert.rejects(createImageGuard(async () => uncertain)(['synthetic-image']), error => error.status === 422);
});

test('permite un dibujo no explícito', async () => {
  await createImageGuard(async () => drawing)(['synthetic-image']);
});

test('falla de forma cerrada si el analizador no responde', async () => {
  await assert.rejects(createImageGuard(async () => { throw new Error('offline'); })(['synthetic-image']), error => {
    assert.ok(error instanceof ImageModerationError);
    assert.equal(error.status, 503);
    assert.equal(error.kind, 'unavailable');
    return true;
  });
});

test('falla de forma cerrada ante una clasificación vacía o inválida', async () => {
  const missingClass = safe.slice(1);
  const duplicateClass = [...safe.slice(0, 4), { className: 'Porn', probability: 0.1 }];
  const unknownClass = [...safe.slice(0, 4), { className: 'Unknown', probability: 0.03 }];
  for (const predictions of [[], missingClass, duplicateClass, unknownClass, [{ className: 'Neutral', probability: NaN }]]) {
    await assert.rejects(createImageGuard(async () => predictions)(['synthetic-image']), error => error.status === 503);
  }
});

test('falla de forma cerrada si una probabilidad no es numérica o sale del rango permitido', async () => {
  for (const probability of [null, '0.4', -0.01, 1.01]) {
    const predictions = safe.map(item => ({ ...item }));
    predictions[0].probability = probability;
    await assert.rejects(createImageGuard(async () => predictions)(['synthetic-image']), error => error.status === 503);
  }
});

test('acepta imágenes estáticas dentro del límite de píxeles', () => {
  assert.doesNotThrow(() => assertSupportedImageMetadata({width: 10000, height: 10000, pages: 1}));
  assert.equal(MAX_IMAGE_PIXELS, 100_000_000);
});

test('rechaza imágenes animadas, dimensiones inválidas y archivos sobre 100 megapíxeles', () => {
  for (const metadata of [
    {width: 100, height: 100, pages: 2},
    {width: 10_001, height: 10_000, pages: 1},
    {width: 100, height: 0, pages: 1},
    {width: 100, height: 100, pages: 0},
  ]) {
    assert.throws(() => assertSupportedImageMetadata(metadata), error => {
      assert.ok(error instanceof ImageModerationError);
      assert.equal(error.kind, 'invalid');
      assert.equal(error.status, 422);
      return true;
    });
  }
});

test('el clasificador inspecciona páginas y fija el límite antes de cargar el modelo', async () => {
  const sharpPath = require.resolve('sharp');
  const originalSharp = require.cache[sharpPath];
  let optionsSeen;
  require.cache[sharpPath] = {
    id: sharpPath,
    filename: sharpPath,
    loaded: true,
    exports: (_buffer, options) => {
      optionsSeen = options;
      return {metadata: async () => ({width: 400, height: 400, pages: 2})};
    },
  };

  try {
    await assert.rejects(classifyPhoto('data:image/webp;base64,AA=='), error => {
      assert.ok(error instanceof ImageModerationError);
      assert.equal(error.kind, 'invalid');
      return true;
    });
    assert.equal(optionsSeen.limitInputPixels, MAX_IMAGE_PIXELS);
  } finally {
    if (originalSharp) require.cache[sharpPath] = originalSharp;
    else delete require.cache[sharpPath];
  }
});

test('la API diferencia una imagen no admitida de la indisponibilidad del analizador', async () => {
  await assert.rejects(createImageGuard(async () => { throw new ImageModerationError('invalid'); })(['synthetic-image']), error => {
    assert.equal(error.kind, 'invalid');
    assert.equal(error.status, 422);
    return true;
  });
});

test('prepara cuatro cuadrantes y un recorte central del lienzo', () => {
  const width = 448, height = 448, channels = 3;
  const pixels = Buffer.alloc(width * height * channels);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) pixels[(y * width + x) * channels] = x;
  const patches = extractModerationPatches(pixels, width, height, channels);
  assert.equal(patches.length, 5);
  assert.deepEqual(patches.map(patch => patch[0]), [0, 224, 0, 224, 112]);
  assert.throws(() => extractModerationPatches(pixels, 224, height, channels), /dividirse/);
});

test('una puntuación localizada de cualquier vista prevalece y activa el rechazo', async () => {
  const localExplicit = sexualized.map(item => ({...item}));
  localExplicit.find(item => item.className === 'Sexy').probability = 0.72;
  const merged = combineModerationPredictions([safe, safe, safe, localExplicit, safe, safe]);
  assert.equal(merged.find(item => item.className === 'Sexy').probability, 0.72);
  await assert.rejects(createImageGuard(async () => merged)(['synthetic-image']), error => error.kind === 'rejected');
});

test('una vista ausente o inválida no puede aprobar la imagen', () => {
  assert.throws(() => combineModerationPredictions([safe]), /no cubrió todas/);
  const invalidView = safe.map(item => ({...item}));
  invalidView[0].probability = Number.NaN;
  assert.throws(() => combineModerationPredictions([safe, safe, safe, safe, safe, invalidView]), /vista inválida/);
});
