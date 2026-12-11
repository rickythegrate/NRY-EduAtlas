'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const D3_URL = 'https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js';
const ROOT = path.resolve(__dirname, '..');
const VENDOR_DIR = path.join(ROOT, 'vendor');
const D3_PATH = path.join(VENDOR_DIR, 'd3.min.js');
const SHA_PATH = path.join(VENDOR_DIR, 'd3.sha256');

async function main() {
  fs.mkdirSync(VENDOR_DIR, { recursive: true });
  console.log('Descargando D3 7.9.0 desde', D3_URL);
  const res = await fetch(D3_URL);
  if (!res.ok) {
    throw new Error('HTTP ' + res.status + ' al descargar ' + D3_URL);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const hash = crypto.createHash('sha256').update(buf).digest('hex');

  if (fs.existsSync(SHA_PATH)) {
    const expected = fs.readFileSync(SHA_PATH, 'utf8').trim().split(/\s+/)[0].toLowerCase();
    if (expected && expected !== hash) {
      throw new Error(
        'Hash SHA-256 no coincide para d3.min.js.\nEsperado: ' + expected + '\nObtenido: ' + hash
      );
    }
  } else {
    fs.writeFileSync(SHA_PATH, hash + '  d3.min.js\n');
    console.log('SHA-256 guardado en vendor/d3.sha256:', hash);
  }

  fs.writeFileSync(D3_PATH, buf);
  console.log('vendor/d3.min.js listo (' + buf.length + ' bytes, sha256 ' + hash.slice(0, 12) + '...)');
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
