'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, '_site');

function copyDirRecursive(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const sPath = path.join(src, entry.name);
    const dPath = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(sPath, dPath);
    else if (entry.isFile()) fs.copyFileSync(sPath, dPath);
  }
}

function main() {
  fs.rmSync(SITE_DIR, { recursive: true, force: true });
  fs.mkdirSync(SITE_DIR, { recursive: true });

  // Copy static app files
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(SITE_DIR, 'index.html'));
  copyDirRecursive(path.join(ROOT, 'lib'), path.join(SITE_DIR, 'lib'));
  copyDirRecursive(path.join(ROOT, 'vendor'), path.join(SITE_DIR, 'vendor'));

  for (const optFile of ['layout.json', 'config.json']) {
    const src = path.join(ROOT, optFile);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(SITE_DIR, optFile));
    }
  }

  // Copy logs (excluding manifest.json) and generate _site/log/manifest.json
  const logSrc = path.join(ROOT, 'log');
  const logDst = path.join(SITE_DIR, 'log');
  fs.mkdirSync(logDst, { recursive: true });

  let files = [];
  if (fs.existsSync(logSrc)) {
    files = fs
      .readdirSync(logSrc)
      .filter((f) => f.endsWith('.json') && f !== 'manifest.json')
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

    for (const f of files) {
      fs.copyFileSync(path.join(logSrc, f), path.join(logDst, f));
    }
  }

  fs.writeFileSync(path.join(logDst, 'manifest.json'), JSON.stringify({ files }, null, 2) + '\n', 'utf8');

  const sha = process.env.GITHUB_SHA || 'dev';
  const buildInfo = { sha, time: new Date().toISOString() };
  fs.writeFileSync(path.join(SITE_DIR, 'build.json'), JSON.stringify(buildInfo, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(SITE_DIR, '.nojekyll'), '', 'utf8');

  console.log(`_site/ generado (${files.length} log(s), sha ${sha.slice(0, 7)}).`);
}

main();
