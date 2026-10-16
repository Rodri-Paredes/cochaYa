function createPhotoPickerOptions(preferredAssetRepresentationMode) {
  return {
    mediaTypes: ['images'],
    quality: 1,
    base64: false,
    shouldDownloadFromNetwork: false,
    preferredAssetRepresentationMode,
  };
}

module.exports = {createPhotoPickerOptions};
