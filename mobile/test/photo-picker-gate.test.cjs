const assert = require('node:assert/strict');
const test = require('node:test');
const {createPhotoPickerGate, withPhotoPickerTimeout} = require('../photoPickerGate.cjs');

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

test('vence el selector sin permitir que una respuesta tardía cambie el borrador', async () => {
  const runPhotoPicker = createPhotoPickerGate();
  const events = [];
  let finishPicker;
  const nativePicker = new Promise(resolve => {finishPicker = resolve;});

  await assert.rejects(() => runPhotoPicker(async () => {
    const result = await withPhotoPickerTimeout(nativePicker, 5, 'selector vencido');
    events.push(result);
  }), /selector vencido/);
  assert.equal(await runPhotoPicker(async () => {}), true);

  finishPicker({uri: 'file://late.jpg'});
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(events, []);
});

test('devuelve el resultado si cámara o galería responden antes del límite', async () => {
  const result = await withPhotoPickerTimeout(Promise.resolve({uri: 'file://photo.jpg'}), 100, 'selector vencido');
  assert.deepEqual(result, {uri: 'file://photo.jpg'});
});

test('si la ubicación vence, una posición tardía no se aplica al formulario', async () => {
  let finishLocation;
  const location = new Promise(resolve => {finishLocation = resolve;});
  let appliedPoint;
  await assert.rejects(async () => {
    const point = await withPhotoPickerTimeout(location, 5, 'ubicación vencida');
    appliedPoint = point;
  }, /ubicación vencida/);
  finishLocation({latitude: -17.39, longitude: -66.15});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(appliedPoint, undefined);
});
