'use strict';

const {createHash} = require('node:crypto');
const {readdirSync, readFileSync} = require('node:fs');
const path = require('node:path');

const SOURCE_DIRECTORIES = ['config', 'controllers', 'lib', 'middleware', 'models', 'routes'];
const ROOT_FILES = ['package-lock.json', 'package.json', 'server.js'];
const SOURCE_EXTENSIONS = new Set(['.cjs', '.js', '.json']);

function collectSourceFiles(root, relativeDirectory = '') {
  const absoluteDirectory = path.join(root, relativeDirectory);
  return readdirSync(absoluteDirectory, {withFileTypes: true})
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap(entry => {
      const relativePath = path.posix.join(relativeDirectory.split(path.sep).join('/'), entry.name);
      if (entry.isDirectory()) return collectSourceFiles(root, relativePath);
      if (!entry.isFile() || !SOURCE_EXTENSIONS.has(path.extname(entry.name))) return [];
      return [relativePath];
    });
}

function computeBuildFingerprint(backendRoot = path.resolve(__dirname, '..')) {
  const files = [
    ...ROOT_FILES,
    ...SOURCE_DIRECTORIES.flatMap(directory => collectSourceFiles(backendRoot, directory)),
  ].sort();
  const hash = createHash('sha256');
  for (const relativePath of files) {
    hash.update(relativePath);
    hash.update('\0');
    hash.update(readFileSync(path.join(backendRoot, relativePath)));
    hash.update('\0');
  }
  return hash.digest('hex');
}

module.exports = {computeBuildFingerprint};
