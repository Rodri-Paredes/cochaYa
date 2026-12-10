const path = require('node:path');

function isExpectedMongo(options, expectedDirectory) {
  const actualDirectory = options?.parsed?.storage?.dbPath;
  return typeof actualDirectory === 'string' &&
    path.resolve(actualDirectory) === path.resolve(expectedDirectory);
}

function isCochaYaApi(body) {
  try {
    const value = typeof body === 'string' ? JSON.parse(body) : body;
    return value?.message === 'cochaYa! API disponible' && typeof value.version === 'string';
  } catch {
    return false;
  }
}

function isCurrentCochaYaApi(body, expectedFingerprint) {
  try {
    const value = typeof body === 'string' ? JSON.parse(body) : body;
    return isCochaYaApi(value) && typeof expectedFingerprint === 'string' &&
      value.buildFingerprint === expectedFingerprint;
  } catch {
    return false;
  }
}

function isCochaYaWeb(html) {
  return typeof html === 'string' &&
    /<title>\s*cochaYa!\s*·\s*Reportes ciudadanos de Cochabamba\s*<\/title>/i.test(html) &&
    /<div\s+id=["']root["']\s*>/i.test(html) &&
    /<script\s+type=["']module["']\s+src=["']\/src\/main\.tsx(?:\?[^"']*)?["']/i.test(html);
}

module.exports = {isExpectedMongo, isCochaYaApi, isCurrentCochaYaApi, isCochaYaWeb};
