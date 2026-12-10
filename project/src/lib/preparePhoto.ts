const MAX_PREPARED_BYTES = 5 * 1024 * 1024;
const MAX_SOURCE_BYTES = 50 * 1024 * 1024;
const PROFILES = [{maxSide: 1600, quality: 0.72}, {maxSide: 1200, quality: 0.56}];

function readDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('No se pudo leer la fotografía.'));
    reader.onerror = () => reject(new Error('No se pudo leer la fotografía.'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const timer = window.setTimeout(() => finish(new Error('La preparación de la foto tardó demasiado. Inténtalo otra vez.')), 30000);
    const finish = (error?: Error) => {
      window.clearTimeout(timer);
      image.onload = null; image.onerror = null;
      if (error) reject(error); else resolve(image);
    };
    image.onload = () => finish();
    image.onerror = () => finish(new Error('No se pudo abrir la foto. Elige otra imagen o inténtalo de nuevo.'));
    image.src = url;
  });
}

function canvasJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('La preparación de la foto tardó demasiado. Inténtalo otra vez.')), 30000);
    canvas.toBlob(blob => {
      window.clearTimeout(timer);
      if (blob) resolve(blob); else reject(new Error('No se pudo preparar la fotografía.'));
    }, 'image/jpeg', quality);
  });
}

export async function preparePhotoForApi(file: File): Promise<string> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error('Elige una foto JPG, PNG o WebP compatible con tu navegador.');
  if (!file.size) throw new Error('La foto está vacía. Elige otra imagen.');
  if (file.size > MAX_SOURCE_BYTES) throw new Error('La foto original supera 50 MB. Elige una imagen más ligera.');
  if (file.size <= MAX_PREPARED_BYTES) return readDataUrl(file);

  const url = URL.createObjectURL(file);
  const canvas = document.createElement('canvas');
  try {
    const image = await loadImage(url);
    const width = image.naturalWidth, height = image.naturalHeight;
    if (!width || !height || width * height > 100_000_000) throw new Error('La foto tiene demasiados píxeles. Elige una imagen de hasta 100 megapíxeles.');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No se pudo preparar la fotografía en este navegador.');
    for (const {maxSide, quality} of PROFILES) {
      const scale = Math.min(1, maxSide / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const output = await canvasJpeg(canvas, quality);
      if (output.size <= MAX_PREPARED_BYTES) return await readDataUrl(output);
    }
    throw new Error('No se pudo reducir la foto a 5 MB. Elige otra imagen e inténtalo de nuevo.');
  } finally {
    canvas.width = 0; canvas.height = 0;
    URL.revokeObjectURL(url);
  }
}
