function createPhotoPickerGate() {
  let active = false;

  return async function runPhotoPicker(operation) {
    if (active) return false;
    active = true;
    try {
      await operation();
      return true;
    } finally {
      active = false;
    }
  };
}

module.exports = {createPhotoPickerGate};
