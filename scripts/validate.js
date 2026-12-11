'use strict';
const fs = require('fs');
const path = require('path');
const core = require('../lib/core.js');

const ROOT = path.resolve(__dirname, '..');
const LOG_DIR = path.join(ROOT, 'log');
const LAYOUT_PATH = path.join(ROOT, 'layout.json');
const CONFIG_PATH = path.join(ROOT, 'config.json');

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return null;
  }
}

function loadLogEntries(dir) {
  if (!fs.existsSync(dir)) return [];
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json') && f !== 'manifest.json')
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    try {
      return { file, raw, data: JSON.parse(raw) };
    } catch (e) {
      return { file, raw, parseError: e.message };
    }
  });
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const dirArgIdx = args.indexOf('--dir');
  const logDir = dirArgIdx >= 0 && args[dirArgIdx + 1] ? path.resolve(args[dirArgIdx + 1]) : LOG_DIR;

  const config = fs.existsSync(CONFIG_PATH) ? readJsonSafe(CONFIG_PATH) : null;
  const layoutJson = fs.existsSync(LAYOUT_PATH) ? readJsonSafe(LAYOUT_PATH) : null;
  const frozenPositions = layoutJson && layoutJson.positions ? layoutJson.positions : null;

  const entries = loadLogEntries(logDir);
  const issues = core.validate(entries, { config, frozenPositions });

  const errors = issues.filter((i) => i.level === 'error');
  const warnings = issues.filter((i) => i.level === 'aviso');

  if (asJson) {
    console.log(JSON.stringify({ files: entries.length, errors: errors.length, warnings: warnings.length, issues }, null, 2));
  } else {
    for (const iss of issues) {
      const loc = iss.where ? ' (' + iss.where + ')' : '';
      console.log(`${iss.file}: [${iss.level}]${loc} ${iss.msg}`);
    }
    console.log(`Resumen: ${entries.length} archivo(s), ${errors.length} error(es), ${warnings.length} aviso(s).`);
  }

  if (errors.length > 0) process.exit(1);
}

if (require.main === module) {
  main();
}

module.exports = { loadLogEntries };
