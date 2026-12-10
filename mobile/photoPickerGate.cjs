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

function withPhotoPickerTimeout(operation, timeoutMs, timeoutMessage) {
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
  });
  return Promise.race([Promise.resolve(operation), deadline]).finally(() => clearTimeout(timer));
}

module.exports = {createPhotoPickerGate, withPhotoPickerTimeout};
