'use strict';
const fs = require('fs');
const path = require('path');
const core = require('../lib/core.js');

const ROOT = path.resolve(__dirname, '..');
const LOG_DIR = path.join(ROOT, 'log');
const LAYOUT_PATH = path.join(ROOT, 'layout.json');
const CONFIG_PATH = path.join(ROOT, 'config.json');

function sortObjectKeys(obj) {
  const out = {};
  for (const k of Object.keys(obj || {}).sort()) {
    out[k] = obj[k];
  }
  return out;
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return null;
  }
}

function main() {
  const rawCfg = fs.existsSync(CONFIG_PATH) ? readJsonSafe(CONFIG_PATH) : null;
  const cfg = core.mergeConfig(rawCfg);

  const existingRaw = fs.existsSync(LAYOUT_PATH) ? fs.readFileSync(LAYOUT_PATH, 'utf8') : null;
  const existing = existingRaw ? JSON.parse(existingRaw) : {};
  const prevPositions = existing.positions && typeof existing.positions === 'object' ? existing.positions : {};
  const prevMoney = existing.money && typeof existing.money === 'object' ? existing.money : {};

  const logs = [];
  if (fs.existsSync(LOG_DIR)) {
    const files = fs
      .readdirSync(LOG_DIR)
      .filter((f) => f.endsWith('.json') && f !== 'manifest.json')
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

    for (const file of files) {
      const data = JSON.parse(fs.readFileSync(path.join(LOG_DIR, file), 'utf8'));
      data.file = file;
      logs.push(data);
    }
  }

  const model = core.mergeLogs(logs, { frozenMoney: prevMoney, config: cfg });
  const { positions: calcPositions } = core.layout(model, { positions: prevPositions }, cfg);

  const mergedPositions = Object.assign({}, prevPositions);
  let newPosCount = 0;
  for (const id of Object.keys(calcPositions)) {
    if (!Object.prototype.hasOwnProperty.call(mergedPositions, id)) {
      mergedPositions[id] = calcPositions[id];
      newPosCount++;
    }
  }

  const mergedMoney = Object.assign({}, prevMoney);
  let newMoneyCount = 0;
  for (const k of Object.keys(model.moneyMap || {})) {
    if (!Object.prototype.hasOwnProperty.call(mergedMoney, k)) {
      mergedMoney[k] = model.moneyMap[k];
      newMoneyCount++;
    }
  }

  const nextLayout = {
    schema: 1,
    cell: cfg.layout.cell,
    positions: sortObjectKeys(mergedPositions),
    money: sortObjectKeys(mergedMoney)
  };

  const serialized = JSON.stringify(nextLayout, null, 2) + '\n';
  if (existingRaw === serialized) {
    console.log('layout.json sin cambios (0 posiciones nuevas).');
    return;
  }

  fs.writeFileSync(LAYOUT_PATH, serialized, 'utf8');
  console.log(`layout.json actualizado: ${newPosCount} posición(es) nueva(s), ${newMoneyCount} ruta(s) de dinero nueva(s).`);
}

main();
