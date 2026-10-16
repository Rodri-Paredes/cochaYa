const assert = require('node:assert/strict');
const test = require('node:test');
const {createPhotoPickerGate} = require('../photoPickerGate.cjs');

test('ignora una segunda apertura mientras cámara o galería siguen activas', async () => {
  const runPhotoPicker = createPhotoPickerGate();
  let finishFirstPicker;
  let opened = 0;
  const first = runPhotoPicker(() => {
    opened += 1;
    return new Promise(resolve => {finishFirstPicker = resolve;});
  });

  const second = await runPhotoPicker(async () => {opened += 1;});
  assert.equal(second, false);
  assert.equal(opened, 1);

  finishFirstPicker();
  assert.equal(await first, true);
  assert.equal(await runPhotoPicker(async () => {opened += 1;}), true);
  assert.equal(opened, 2);
});

test('libera la apertura si el selector falla', async () => {
  const runPhotoPicker = createPhotoPickerGate();
  await assert.rejects(runPhotoPicker(async () => {throw new Error('fallo del selector');}), /fallo del selector/);
  assert.equal(await runPhotoPicker(async () => {}), true);
});
