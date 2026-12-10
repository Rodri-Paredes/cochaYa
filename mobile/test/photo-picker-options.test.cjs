const assert = require('node:assert/strict');
const test = require('node:test');
const {createPhotoPickerOptions} = require('../photoPickerOptions.cjs');

test('el selector conserva la imagen original y aplaza conversión/Base64 hasta el envío', () => {
  assert.deepEqual(createPhotoPickerOptions('current'), {
    mediaTypes: ['images'],
    quality: 1,
    base64: false,
    shouldDownloadFromNetwork: false,
    preferredAssetRepresentationMode: 'current',
  });
});
