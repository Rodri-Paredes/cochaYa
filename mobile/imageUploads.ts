import {File} from 'expo-file-system';
import {manipulateAsync, SaveFormat} from 'expo-image-manipulator';
import {Image} from 'react-native';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const FILE_READ_TIMEOUT_MS = 30_000;
const SUPPORTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

type ResizeSize = {width: number; height: number};
type ImageProfile = {maxSide: number; compress: number; resize?: ResizeSize};
const {encodeWithProfiles, removeUriUnlessSource, withTimeout} = require('./imageUploadPipeline.cjs') as {
  encodeWithProfiles: (options: {
    uri: string;
    dimensions: {width: number; height: number};
    maxBytes: number;
    prepare: (uri: string, profile: ImageProfile) => Promise<{uri: string; base64?: string}>;
    remove: (uri: string) => void;
  }) => Promise<string>;
  removeUriUnlessSource: (uri: string | undefined, sourceUri: string, remove: (uri: string) => void) => void;
  withTimeout: <T>(operation: Promise<T>, timeoutMs: number, timeoutMessage: string, onLateResolve?: (value: T) => void) => Promise<T>;
};

function removeTemporaryImage(uri: string) {
  try {new File(uri).delete();} catch {}
}

async function imageDimensions(uri: string): Promise<{width: number; height: number}> {
  const dimensions = new Promise<{width: number; height: number}>((resolve, reject) => Image.getSize(uri, (width, height) => resolve({width, height}), reject));
  return withTimeout(dimensions, FILE_READ_TIMEOUT_MS, 'La lectura de la foto tardó demasiado. Si está en iCloud, descárgala al teléfono e inténtalo otra vez.');
}

async function prepareImage(uri: string, resize: ResizeSize | undefined, compress: number) {
  const actions = resize ? [{resize}] : [];
  const operation = manipulateAsync(uri, actions, {format: SaveFormat.JPEG, compress, base64: true});
  return withTimeout(
    operation,
    FILE_READ_TIMEOUT_MS,
    'La preparación de la foto tardó demasiado. Si está en iCloud, descárgala al teléfono e inténtalo otra vez.',
    result => removeUriUnlessSource(result?.uri, uri, removeTemporaryImage),
  );
}

export async function encodePhotoForApi(uri: string): Promise<string> {
  const file = new File(uri);
  if (!file.exists || !file.size) throw new Error('No se pudo abrir el archivo de la foto. Si está en iCloud, descárgala al teléfono y vuelve a seleccionarla.');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('La imagen supera 5 MB. Elige una foto más ligera.');

  const extension = file.extension.toLowerCase();
  const extensionType = extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : 'image/jpeg';
  const mime = file.type.toLowerCase() || extensionType;
  const normalizedMime = mime === 'image/jpg' ? 'image/jpeg' : mime;
  if (!SUPPORTED_TYPES.has(normalizedMime)) throw new Error('Usa una foto JPG, PNG o WebP.');

  try {
    const dimensions = await imageDimensions(uri);
    return await encodeWithProfiles({
      uri, dimensions, maxBytes: MAX_IMAGE_BYTES, remove: removeTemporaryImage,
      prepare: (source, profile) => prepareImage(source, profile.resize, profile.compress),
    });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('La preparación de la foto tardó')) throw error;
    if (error instanceof Error && error.message.startsWith('La lectura de la foto tardó')) throw error;
    if (error instanceof Error && /supera 5 MB/.test(error.message)) throw error;
    throw new Error('No se pudo preparar la foto. El adjunto sigue en el formulario; vuelve a intentarlo o quítalo.');
  }
}

export async function encodePhotosForApi(uris: string[]): Promise<string[]> {
  const photos: string[] = [];
  for (const uri of uris) photos.push(await encodePhotoForApi(uri));
  return photos;
}
