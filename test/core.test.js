'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const core = require('../lib/core.js');
const example = require('../lib/example.js');
const golden = require('./golden-layout.json');

test('A3.1 Golden layout: reproduce exactamente golden-layout.json', () => {
  const model = core.mergeLogs(example.logs);
  const { positions } = core.layout(model, {});
  assert.deepStrictEqual(positions, golden);
});

test('A3.2 Estabilidad: posiciones con los primeros 1, 2 y 3 logs no cambian actores previos', () => {
  const m1 = core.mergeLogs(example.logs.slice(0, 1));
  const p1 = core.layout(m1, {}).positions;

  const m2 = core.mergeLogs(example.logs.slice(0, 2));
  const p2 = core.layout(m2, {}).positions;

  const m3 = core.mergeLogs(example.logs.slice(0, 3));
  const p3 = core.layout(m3, {}).positions;

  for (const id of Object.keys(p1)) {
    assert.deepStrictEqual(p2[id], p1[id], `Actor ${id} movido en log 2`);
    assert.deepStrictEqual(p3[id], p1[id], `Actor ${id} movido en log 3`);
  }
  for (const id of Object.keys(p2)) {
    assert.deepStrictEqual(p3[id], p2[id], `Actor ${id} movido en log 3`);
  }
});

test('A3.3 Sin choques: ningún par de actores está a menos de CONFIG.layout.foot', () => {
  const model = core.mergeLogs(example.logs);
  const { positions } = core.layout(model, {});
  const ids = Object.keys(positions);
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = positions[ids[i]];
      const b = positions[ids[j]];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      assert.ok(dist >= core.CONFIG.layout.foot - 1e-6, `Choque entre ${ids[i]} y ${ids[j]}: ${dist}`);
    }
  }
});

test('A3.4 Congelado: frozen respeta posición fija y evita solapamientos', () => {
  const model = core.mergeLogs(example.logs);
  const { positions } = core.layout(model, { positions: { mineduc: [5000, 5000] } });
  assert.deepStrictEqual(positions.mineduc, [5000, 5000]);
  for (const id of Object.keys(positions)) {
    if (id === 'mineduc') continue;
    const dist = Math.hypot(positions[id][0] - 5000, positions[id][1] - 5000);
    assert.ok(dist >= core.CONFIG.layout.foot - 1e-6, `Solapamiento con actor congelado: ${id}`);
  }
});

test('B1 Migración: esquema 0 a 1 (depende/parte_de, ley->norma, schema futuro)', () => {
  const oldLog = {
    id: 'viejo',
    date: '2026-01-01',
    actors: [
      { id: 'ley-vieja', name: 'Ley Antigua', kind: 'ley', año: 1999 },
      { id: 'a1', name: 'A1', kind: 'servicio-publico' },
      { id: 'a2', name: 'A2', kind: 'servicio-publico' }
    ],
    relations: [
      { from: 'a1', to: 'a2', type: 'depende' },
      { from: 'a2', to: 'a1', type: 'parte_de', detalle: 'unidad interna' }
    ]
  };
  const m = core.migrate(oldLog);
  assert.equal(m.schema, core.SCHEMA);
  assert.equal(m.actors[0].kind, 'norma');
  assert.equal(m.actors[0].year, 1999);
  assert.equal(m.relations[0].type, 'vinculo');
  assert.equal(m.relations[0].detalle, 'depende de');
  assert.equal(m.relations[1].type, 'vinculo');
  assert.equal(m.relations[1].detalle, 'unidad interna');
  assert.equal(oldLog.schema, undefined); // no muta entrada

  const future = core.mergeLogs([{ id: 'fut', date: '2027-01-01', schema: 99, actors: [] }]);
  assert.equal(future.LG.length, 0);
  assert.ok(future.issues.some((i) => i.level === 'error' && i.where === 'schema'));
});

test('B3 Dinero: monedas distintas, grupos <3, presupuesto, no_revelado y congelado', () => {
  const AM = {
    p1: { id: 'p1', presupuesto: 1000, moneda: 'CLP' },
    p2: { id: 'p2' },
    d1: { id: 'd1' },
    d2: { id: 'd2' },
    d3: { id: 'd3' }
  };
  const R = [
    // Presupuesto del pagador
    { from: 'p1', to: 'd1', type: 'financia', monto: 50, moneda: 'CLP', anio: 2025 },   // 5% -> fino
    { from: 'p1', to: 'd2', type: 'financia', monto: 200, moneda: 'CLP', anio: 2025 },  // 20% -> medio
    { from: 'p1', to: 'd3', type: 'financia', monto: 600, moneda: 'CLP', anio: 2025 },  // 60% -> grueso
    // Grupo >= 3 en (USD, 2025)
    { from: 'p2', to: 'd1', type: 'financia', monto: 10, moneda: 'USD', anio: 2025 },
    { from: 'p2', to: 'd2', type: 'financia', monto: 50, moneda: 'USD', anio: 2025 },
    { from: 'p2', to: 'd3', type: 'financia', monto: 100, moneda: 'USD', anio: 2025 },
    // Grupo de solo 2 montos en (EUR, 2025) -> no usa percentiles -> estimado medio
    { from: 'p2', to: 'd4', type: 'financia', monto: 5, moneda: 'EUR', anio: 2025 },
    { from: 'p2', to: 'd5', type: 'financia', monto: 999999, moneda: 'EUR', anio: 2025 },
    // no_revelado
    { from: 'p2', to: 'd3', type: 'financia', no_revelado: true, anio: 2025 }
  ];
  const frozen = { 'p2>d1@2025': 'grueso' }; // congelado fuerza valor previo sin recalcular
  core.moneyCategories(R, AM, frozen);

  assert.equal(R[0].mc, 'fino');
  assert.equal(R[1].mc, 'medio');
  assert.equal(R[2].mc, 'grueso');
  assert.equal(R[3].mc, 'grueso'); // congelado respetado
  assert.equal(R[4].mc, 'medio');
  assert.equal(R[5].mc, 'grueso');
  assert.equal(R[6].mc, 'medio');
  assert.equal(R[6].mcEstimated, true);
  assert.equal(R[7].mc, 'medio');
  assert.equal(R[7].mcEstimated, true);
  assert.equal(R[8].mc, null);
});

test('D5 + F0.8 Hash: parseHash(buildHash(x)) ida y vuelta + safeUrl', () => {
  const x = { a: 'mineduc', d: '2026-12-01', c: 'BA50', y: 2015, t: ['chile', 'publico'] };
  const h = core.buildHash(x);
  assert.deepStrictEqual(core.parseHash(h), x);
  assert.deepStrictEqual(core.parseHash('#t=uno,dos&a=slepn'), { t: ['uno', 'dos'], a: 'slepn' });

  assert.equal(core.safeUrl('https://ejemplo.cl/doc.pdf'), 'https://ejemplo.cl/doc.pdf');
  assert.equal(core.safeUrl('http://ejemplo.cl'), 'http://ejemplo.cl');
  assert.equal(core.safeUrl('javascript:alert(1)'), '');
  assert.equal(core.safeUrl('data:text/html,hi'), '');
});

test('E1 Validador sobre fixtures rotos y ejemplo válido', () => {
  const exIssues = core.validate(example.logs);
  assert.equal(exIssues.filter((i) => i.level === 'error').length, 0);

  let exitCode = 0;
  let output = '';
  try {
    output = execFileSync(process.execPath, [
      path.join(__dirname, '..', 'scripts', 'validate.js'),
      '--dir',
      path.join(__dirname, 'fixtures', 'broken'),
      '--json'
    ], { encoding: 'utf8' });
  } catch (e) {
    exitCode = e.status;
    output = e.stdout;
  }
  assert.equal(exitCode, 1);
  const parsed = JSON.parse(output);
  assert.ok(parsed.errors >= 6, 'Debe detectar múltiples errores en test/fixtures/broken');
  const msgs = parsed.issues.map((i) => i.msg).join('\n');
  assert.match(msgs, /JSON inválido/);
  assert.match(msgs, /home apunta a actor inexistente/);
  assert.match(msgs, /ciclo en home/);
  assert.match(msgs, /correo electrónico/);
  assert.match(msgs, /t negativo/);
  assert.match(msgs, /monto debe ser numérico > 0/);
  assert.match(msgs, /http:\/\/ o https:\/\//);
});

test('F1 Confirmar, corroborar y contradecir (stateAt, shownState, redeclaración)', () => {
  const logs = [
    {
      schema: 1,
      id: 'l1',
      date: '2026-01-01',
      actors: [
        { id: 'a1', name: 'Uno', kind: 'servicio-publico' },
        { id: 'a2', name: 'Dos', kind: 'ong' }
      ],
      relations: [
        { from: 'a1', to: 'a2', type: 'financia', confidence: 'unverified', anio: 2025 }
      ]
    },
    {
      schema: 1,
      id: 'l2',
      date: '2026-01-08',
      actors: [],
      relations: [
        // Redeclaración no duplica ni confirma por sí sola, pero suma corroboración
        { from: 'a1', to: 'a2', type: 'financia', anio: 2025, monto: 100, moneda: 'CLP' }
      ]
    },
    {
      schema: 1,
      id: 'l3',
      date: '2026-01-15',
      actors: [],
      relations: [],
      confirma: [{ from: 'a1', to: 'a2', type: 'financia', anio: 2025 }]
    },
    {
      schema: 1,
      id: 'l4',
      date: '2026-01-22',
      actors: [],
      relations: [],
      contradice: [{ from: 'a1', to: 'a2', type: 'financia', anio: 2025, motivo: 'rectificación oficial' }]
    }
  ];

  const m = core.mergeLogs(logs);
  assert.equal(m.R.length, 1); // no se duplicó
  const r = m.R[0];
  assert.equal(r.monto, 100);
  assert.equal(core.stateAt(r, 0), 'unverified');
  assert.equal(core.stateAt(r, 1), 'unverified');
  assert.equal(core.shownState(r, 1, { state: { corroborate: 0 } }), 'unverified');
  assert.equal(core.shownState(r, 1, { state: { corroborate: 2 } }), 'corroborated');
  assert.equal(core.stateAt(r, 2), 'confirmed');
  assert.equal(core.shownState(r, 2), 'confirmed');
  assert.equal(core.stateAt(r, 3), 'contradicted');
  assert.equal(core.shownState(r, 3), 'contradicted');
});

test('F2 Validación en memoria: válido, JSON roto, error semántico, solo avisos', () => {
  const base = example.logs;
  const goodTest = { file: '(prueba)', data: { schema: 1, id: 'p1', date: '2026-12-20', video: 'https://youtu.be/dQw4w9WgXcQ', actors: [{ id: 'nuevo-a', name: 'Nuevo', kind: 'ong' }], relations: [{ from: 'mineduc', to: 'nuevo-a', type: 'vinculo' }] } };
  const badJson = { file: '(prueba)', parseError: 'Unexpected token' };
  const badHome = { file: '(prueba)', data: { schema: 1, id: 'p2', date: '2026-12-20', video: 'https://youtu.be/dQw4w9WgXcQ', actors: [{ id: 'nuevo-b', name: 'Nuevo B', kind: 'ong', home: 'fantasma' }] } };
  const onlyWarns = { file: '(prueba)', data: { schema: 1, id: 'p3', date: '2026-12-20', video: '', actors: [{ id: 'nuevo-c', name: 'Nuevo C', kind: 'ong' }] } };

  assert.equal(core.validate([...base, goodTest]).filter((i) => i.file === '(prueba)' && i.level === 'error').length, 0);
  assert.ok(core.validate([...base, badJson]).some((i) => i.file === '(prueba)' && i.level === 'error'));
  assert.ok(core.validate([...base, badHome]).some((i) => i.file === '(prueba)' && i.level === 'error' && /fantasma/.test(i.msg)));

  const warnRes = core.validate([...base, onlyWarns]).filter((i) => i.file === '(prueba)');
  assert.equal(warnRes.filter((i) => i.level === 'error').length, 0);
  assert.ok(warnRes.some((i) => i.level === 'aviso'));
});

test('F3 Guía de entrevista: actor con vacíos vs actor completo', () => {
  const m = core.mergeLogs(example.logs);
  const { positions } = core.layout(m, {});
  m.positions = positions;

  const faroGuide = core.interviewGuide(m, 'faro', 2);
  assert.match(faroGuide, /GUÍA DE ENTREVISTA: Fundación Faro/);
  assert.match(faroGuide, /PREGUNTAS ABIERTAS/);
  assert.match(faroGuide, /POR CONFIRMAR/);
  assert.match(faroGuide, /VACÍOS DE INFORMACIÓN/);
  assert.match(faroGuide, /PREGUNTAS BASE/);

  const minGuide = core.interviewGuide(m, 'mineduc', 2);
  assert.doesNotMatch(minGuide, /VACÍOS DE INFORMACIÓN/);
});

test('F4 Búsqueda en texto: tildes, mayúsculas, AND multi-palabra y respeto a cur', () => {
  const m = core.mergeLogs(example.logs);
  // Patch on mineduc appears at li=2 ("presupuesto")
  const idxAt0 = core.buildIndex(m, 0);
  assert.equal(core.search(idxAt0, 'presupuesto completo').length, 0);
  assert.equal(core.search(idxAt0, 'organizacion').length, 1); // sin tilde encuentra "organización"

  const idxAt2 = core.buildIndex(m, 2);
  const hits = core.search(idxAt2, 'PRESUPUESTO tesoro');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].actor, 'mineduc');
  assert.match(hits[0].snippetHtml, /<mark>/);
});

test('F6 Rastreo de dinero: cadena, bifurcación, ciclo sin cuelgue y filtro cur', () => {
  const AM = { a: { li: 0 }, b: { li: 0 }, c: { li: 0 }, d: { li: 1 } };
  const R = [
    { from: 'a', to: 'b', type: 'financia', li: 0, monto: 100, moneda: 'CLP', anio: 2025 },
    { from: 'b', to: 'c', type: 'financia', li: 0, monto: 50, moneda: 'CLP', anio: 2025 },
    { from: 'c', to: 'a', type: 'financia', li: 0, monto: 10, moneda: 'CLP', anio: 2025 }, // ciclo
    { from: 'b', to: 'd', type: 'financia', li: 1, monto: 20, moneda: 'CLP', anio: 2025 }
  ];
  const up0 = core.traceMoney(R, 'c', 'up', 0, AM);
  assert.ok(up0.nodes.has('a'));
  assert.ok(up0.nodes.has('b'));
  assert.ok(!up0.nodes.has('d'));

  const down0 = core.traceMoney(R, 'a', 'down', 0, AM);
  assert.ok(!down0.nodes.has('d'));
  const down1 = core.traceMoney(R, 'a', 'down', 1, AM);
  assert.ok(down1.nodes.has('d'));
});

test('F7 Resumen del sector: cadena Tesoro -> Ministerio -> Jardines no cuenta doble', () => {
  const m = core.mergeLogs(example.logs);
  const s = core.summary(m, 2);
  // Origins in example: tesoro (2400), subesc (520+380=900), apoderada (no monto), cole-a (no monto), unesco (no monto)
  // Notice mineduc (310 + 45) receives from tesoro, so mineduc is NOT an origin!
  assert.equal(s.money.mainInflow.total, 2400 + 520 + 380);
  assert.equal(s.actors.total, 21);
});

test('F8 Historia real: parseYear, desde/hasta y hy=null', () => {
  assert.equal(core.parseYear(2015), 2015);
  assert.ok(Math.abs(core.parseYear('2015-06') - 2015.4167) < 0.01);
  assert.equal(core.parseYear('invalido'), null);

  const aFuture = { id: 'x', li: 0, desde: 2015 };
  const aEnded = { id: 'y', li: 0, desde: 2005, hasta: 2012 };
  assert.equal(core.isActorVisible(aFuture, 0, null), true);
  assert.equal(core.isActorVisible(aFuture, 0, 2010), false);
  assert.equal(core.isActorVisible(aFuture, 0, 2015), true);
  assert.equal(core.isActorEnded(aEnded, 2013), true);
  assert.equal(core.isActorEnded(aEnded, 2011), false);
});

test('F9 Pagos por año: activeMoney con y sin hy, y categorías congeladas estables', () => {
  const R = [
    { from: 'a', to: 'b', type: 'financia', anio: 2023, monto: 100, moneda: 'CLP' },
    { from: 'a', to: 'b', type: 'financia', anio: 2024, monto: 200, moneda: 'CLP' },
    { from: 'a', to: 'b', type: 'financia', anio: 2025, monto: 300, moneda: 'CLP' },
    { from: 'c', to: 'd', type: 'financia', amount: 'fino' }
  ];
  const actAll = core.activeMoney(R, null);
  assert.equal(actAll.length, 2);
  assert.equal(actAll.find((r) => r.from === 'a').anio, 2025);

  const act2024 = core.activeMoney(R, 2024);
  assert.equal(act2024.find((r) => r.from === 'a').anio, 2024);

  const frozen = { 'a>b@2023': 'grueso' };
  core.moneyCategories(R, {}, frozen);
  assert.equal(R[0].mc, 'grueso');
});

test('F10 Plantilla otros sectores: config.site.kinds evita falsos avisos', () => {
  const cfg = core.mergeConfig({
    site: {
      title: 'ATLAS / SALUD',
      kinds: { hospital: { label: 'hospital', palette: 'body' } }
    }
  });
  assert.equal(cfg.site.title, 'ATLAS / SALUD');
  const log = {
    schema: 1,
    id: 'salud-1',
    date: '2026-05-01',
    video: 'https://youtu.be/dQw4w9WgXcQ',
    actors: [{ id: 'hosp-1', name: 'Hospital Central', kind: 'hospital' }]
  };
  const issues = core.validate([{ file: 'salud-1.json', data: log }], { config: cfg });
  assert.equal(issues.filter((i) => /kind no reconocido/.test(i.msg)).length, 0);
});

test('F11 Etiquetas: tagsAt respeta cur y add_tags', () => {
  const logs = [
    { schema: 1, id: 't1', date: '2026-01-01', actors: [{ id: 'a', name: 'A', kind: 'ong', tags: ['chile'] }] },
    { schema: 1, id: 't2', date: '2026-01-02', actors: [], patches: [{ actor: 'a', add_tags: ['lectura'] }] }
  ];
  const m = core.mergeLogs(logs);
  assert.deepStrictEqual(core.tagsAt(m.AM.a, 0), ['chile']);
  assert.deepStrictEqual(core.tagsAt(m.AM.a, 1), ['chile', 'lectura']);
});

test('F12 Exportar CSV: RFC 4180, BOM UTF-8 y protección contra inyección de fórmulas', () => {
  const csv = core.toCSV(
    [{ nombre: 'Fundación "Sol", A.C.', formula: '=CMD()', num: -42 }],
    [
      { key: 'nombre', label: 'Nombre' },
      { key: 'formula', label: 'Texto' },
      { key: 'num', label: 'Monto', numeric: true }
    ]
  );
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('\r\n'));
  assert.ok(csv.includes('"Fundación ""Sol"", A.C."'));
  assert.ok(csv.includes("'=CMD()"));
  assert.ok(csv.includes(',-42'));
});

test('F13 ytId: extrae ID válido de formatos comunes y rechaza inválidos', () => {
  assert.equal(core.ytId('https://youtu.be/dQw4w9WgXcQ?t=10'), 'dQw4w9WgXcQ');
  assert.equal(core.ytId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5'), 'dQw4w9WgXcQ');
  assert.equal(core.ytId('https://youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(core.ytId('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(core.ytId('javascript:alert(1)'), '');
  assert.equal(core.ytId('https://youtube.com/watch?v=corto'), '');
});

test('F15 Registro de actividad: conteos sobre el ejemplo', () => {
  const m = core.mergeLogs(example.logs);
  const acts = core.activity(m);
  assert.equal(acts.length, 3);
  assert.equal(acts[0].li, 2); // más nuevo primero
  assert.deepStrictEqual(acts[0].resolvedQuestions, ['¿Por qué el SLEP Sur recibe menos?']);
  assert.equal(acts[0].patches, 1);
  assert.equal(acts[2].li, 0);
});
