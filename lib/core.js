/* EduAtlas · MIT License · Copyright (c) 2026 Ricky Gárate */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AtlasCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SCHEMA = 1;

  const DEFAULT_PALETTE = {
    body: ['#f2f8fa', '#141414'],
    ong: ['#a3e635', '#6b7a2a'],
    empresa: ['#a78bfa', '#6e2f4f'],
    concepto: ['#e879f9', '#9a3b6e'],
    persona: ['#f5e6d3', '#c19a6b']
  };

  const DEFAULT_KINDS = {
    'servicio-publico': { label: 'servicio público', palette: 'body' },
    'ong': { label: 'fundación', palette: 'ong' },
    'fundacion': { label: 'fundación', palette: 'ong' },
    'empresa': { label: 'empresa', palette: 'empresa' },
    'educacion-alternativa': { label: 'educación alternativa', palette: 'concepto' },
    'persona': { label: 'persona', palette: 'persona' },
    'colectivo': { label: 'colectivo', palette: 'persona' },
    'cargo': { label: 'cargo', palette: 'body' },
    'concepto': { label: 'concepto', palette: 'concepto' },
    'norma': { label: 'norma', palette: 'body' }
  };

  const DEFAULT_SITE = {
    title: 'EDUATLAS',
    documentTitle: 'EduAtlas',
    boot: ['EDUATLAS', 'INICIANDO RADAR…'],
    searchPlaceholder: 'Buscar actor o coordenada (ej. BA50)…',
    kinds: DEFAULT_KINDS,
    palette: DEFAULT_PALETTE,
    legend: [
      ['body', 'institución'],
      ['ong', 'fundación'],
      ['empresa', 'empresa'],
      ['concepto', 'educ. alternativa'],
      ['persona', 'persona']
    ]
  };

  const CONFIG = {
    // Rejilla de coordenadas y parámetros de disposición espacial de solo agregado
    layout: {
      cell: 200,
      cols: 104,
      rows: 101,
      foot: 50,
      rootSpiral: 1000,
      base: [150, 110, 80, 64],
      step: [90, 70, 56, 48],
      spacing: [90, 76, 64, 56],
      personBase: 120,
      personStep: 70
    },
    // Umbrales de evolución visual (estrella, sistema, galaxia) y multiplicadores de radio
    classes: {
      sysH: 2,
      sysD: 8,
      galH: 3,
      galD: 25,
      sizes: [1, 1.45, 2, 2.8]
    },
    // Grados mínimos para encender un actor y umbral de corroboración automática
    state: {
      onMinDegree: 2,
      onWithNoteDegree: 1,
      deepDegree: 3,
      corroborate: 2
    },
    // Normalización del flujo de dinero y animación de partículas
    money: {
      shareLow: 0.1,
      shareHigh: 0.4,
      minGroup: 3,
      speed: { fino: 7000, medio: 4200, grueso: 2600 },
      count: { fino: 2, medio: 3, grueso: 4 }
    },
    // Parámetros de visualización en el canvas
    view: {
      autoAllRelations: 30,
      orbitDash: [7, 5],
      labelMinSr: 8,
      dpr: 2
    },
    // Presupuestos de rendimiento y modo ligero automático
    perf: {
      lightAfterMs: 24,
      lightWindow: 60,
      maxDots: 600,
      idleFps: 30
    },
    // Subtítulo opcional en modo cámara
    camera: {
      caption: true
    },
    // Personalización de sector (plantilla)
    site: DEFAULT_SITE
  };

  const REL_TYPES = new Set(['vinculo', 'regula', 'fiscaliza', 'financia', 'crea', 'limita', 'depende', 'parte_de']);
  const FUENTE_TIPOS = new Set(['ley', 'presupuesto', 'informe', 'web', 'otro']);
  const VALID_AMOUNTS = new Set(['fino', 'medio', 'grueso']);
  const VALID_CONFIDENCES = new Set(['unverified', 'contradicted']);
  const TAG_RE = /^[a-z0-9][a-z0-9-]*$/;
  const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const EMAIL_RE = /\S+@\S+\.\S+/;
  const PHONE_RE = /(?:\+?\d[\s().-]?){8,}/;
  const RUT_RE = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/;

  const BASE_INTERVIEW_QUESTIONS = [
    '¿Cómo se financia?',
    '¿Quién lo fiscaliza o regula?',
    '¿Qué puede y qué no puede hacer?',
    '¿Con quién trabaja más?',
    '¿Qué cambió en los últimos años?',
    '¿A quién más debería entrevistar?'
  ];

  function cloneJson(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function mergeConfig(rawCfg) {
    const out = cloneJson(CONFIG);
    if (!rawCfg || typeof rawCfg !== 'object') return out;
    for (const sec of ['layout', 'classes', 'state', 'money', 'view', 'perf', 'camera']) {
      if (rawCfg[sec] && typeof rawCfg[sec] === 'object' && !Array.isArray(rawCfg[sec])) {
        out[sec] = Object.assign({}, out[sec], rawCfg[sec]);
        if (sec === 'money') {
          if (rawCfg.money.speed && typeof rawCfg.money.speed === 'object') {
            out.money.speed = Object.assign({}, CONFIG.money.speed, rawCfg.money.speed);
          }
          if (rawCfg.money.count && typeof rawCfg.money.count === 'object') {
            out.money.count = Object.assign({}, CONFIG.money.count, rawCfg.money.count);
          }
        }
      }
    }
    if (rawCfg.site && typeof rawCfg.site === 'object') {
      const rs = rawCfg.site;
      if (typeof rs.title === 'string') out.site.title = rs.title;
      if (typeof rs.documentTitle === 'string') out.site.documentTitle = rs.documentTitle;
      if (Array.isArray(rs.boot)) out.site.boot = rs.boot.map(String);
      if (typeof rs.searchPlaceholder === 'string') out.site.searchPlaceholder = rs.searchPlaceholder;
      if (Array.isArray(rs.legend)) out.site.legend = rs.legend.slice();
      if (rs.kinds && typeof rs.kinds === 'object') {
        const mergedKinds = Object.assign({}, out.site.kinds);
        for (const k of Object.keys(rs.kinds)) {
          const v = rs.kinds[k];
          if (v && typeof v === 'object') {
            mergedKinds[k] = {
              label: typeof v.label === 'string' ? v.label : k,
              palette: Object.prototype.hasOwnProperty.call(DEFAULT_PALETTE, v.palette) ? v.palette : 'body'
            };
          }
        }
        out.site.kinds = mergedKinds;
      }
      if (rs.palette && typeof rs.palette === 'object') {
        const mergedPal = Object.assign({}, out.site.palette);
        for (const pk of Object.keys(DEFAULT_PALETTE)) {
          if (Array.isArray(rs.palette[pk]) && rs.palette[pk].length >= 2) {
            mergedPal[pk] = [String(rs.palette[pk][0]), String(rs.palette[pk][1])];
          }
        }
        out.site.palette = mergedPal;
      }
    }
    return out;
  }

  const hash = (s) => [...String(s || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const colName = (i) => (i < 26 ? '' : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26));

  function coord(pos, cfg) {
    const lc = (cfg && cfg.layout) || CONFIG.layout;
    const x = Array.isArray(pos) ? pos[0] : pos && pos.bx;
    const y = Array.isArray(pos) ? pos[1] : pos && pos.by;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return '';
    return colName(clamp(Math.floor(x / lc.cell), 0, lc.cols - 1)) + clamp(Math.floor(y / lc.cell), 0, lc.rows - 1);
  }

  function safeUrl(u) {
    if (typeof u !== 'string') return '';
    const s = u.trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }

  function ytId(url) {
    if (typeof url !== 'string') return '';
    const s = url.trim();
    if (!/^https?:\/\//i.test(s)) return '';
    let id = '';
    try {
      const u = new URL(s);
      const host = u.hostname.replace(/^www\./i, '').toLowerCase();
      if (host === 'youtu.be') {
        id = u.pathname.split('/').filter(Boolean)[0] || '';
      } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        if (u.pathname === '/watch') id = u.searchParams.get('v') || '';
        else {
          const m = /^\/(?:embed|shorts|v)\/([^/?#]+)/i.exec(u.pathname);
          if (m) id = m[1];
        }
      }
    } catch (e) {
      return '';
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
  }

  const escHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const normText = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function parseYear(v) {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v !== 'string') return null;
    const s = v.trim();
    if (!s) return null;
    if (/^\d{4}$/.test(s)) return Number(s);
    let m = /^(\d{4})-(\d{2})$/.exec(s);
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]);
      if (mo < 1 || mo > 12) return null;
      return y + (mo - 1) / 12;
    }
    m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]);
      const d = Number(m[3]);
      if (!isValidIsoDate(s)) return null;
      return y + (mo - 1) / 12 + (d - 1) / 365;
    }
    return null;
  }

  function isValidIsoDate(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function parseHash(str) {
    const out = {};
    if (typeof str !== 'string') return out;
    const clean = str.replace(/^[#?]+/, '').trim();
    if (!clean) return out;
    for (const part of clean.split('&')) {
      if (!part) continue;
      const eq = part.indexOf('=');
      if (eq < 0) continue;
      const k = decodeURIComponent(part.slice(0, eq));
      let v = '';
      try {
        v = decodeURIComponent(part.slice(eq + 1));
      } catch (e) {
        v = part.slice(eq + 1);
      }
      if (!v) continue;
      if (k === 'a') out.a = v;
      else if (k === 'd') out.d = v;
      else if (k === 'c' && /^[a-z]{1,2}\d{1,3}$/i.test(v)) out.c = v.toUpperCase();
      else if (k === 'y') {
        const yn = Number(v);
        if (Number.isFinite(yn)) out.y = yn;
      } else if (k === 't') {
        const tags = v.split(',').map((x) => x.trim()).filter(Boolean);
        if (tags.length) out.t = tags;
      }
    }
    return out;
  }

  function buildHash(obj) {
    if (!obj || typeof obj !== 'object') return '';
    const parts = [];
    if (obj.a) parts.push('a=' + encodeURIComponent(String(obj.a)));
    if (obj.d) parts.push('d=' + encodeURIComponent(String(obj.d)));
    if (obj.c) parts.push('c=' + encodeURIComponent(String(obj.c).toUpperCase()));
    if (obj.y !== null && obj.y !== undefined && obj.y !== '' && Number.isFinite(Number(obj.y))) {
      parts.push('y=' + encodeURIComponent(String(obj.y)));
    }
    if (Array.isArray(obj.t) && obj.t.length) {
      parts.push('t=' + obj.t.map((x) => encodeURIComponent(String(x))).join(','));
    } else if (typeof obj.t === 'string' && obj.t.trim()) {
      parts.push('t=' + obj.t.split(',').map((x) => encodeURIComponent(x.trim())).filter(Boolean).join(','));
    }
    return parts.length ? '#' + parts.join('&') : '';
  }

  function migrate(log) {
    if (!log || typeof log !== 'object') return log;
    if (log.schema != null && Number(log.schema) > SCHEMA) return log;
    const out = cloneJson(log);
    const sc = out.schema == null ? 0 : Number(out.schema);
    if (sc < 1) {
      if (Array.isArray(out.actors)) {
        out.actors = out.actors.map((a) => {
          if (!a || typeof a !== 'object') return a;
          if (a.kind === 'ley') {
            a.kind = 'norma';
            if (a.year == null) {
              if (a.año != null) a.year = a.año;
              else if (a.anio != null) a.year = a.anio;
            }
          }
          return a;
        });
      }
      if (Array.isArray(out.relations)) {
        out.relations = out.relations.map((r) => {
          if (!r || typeof r !== 'object') return r;
          if (r.type === 'depende' || r.type === 'parte_de') {
            r.type = 'vinculo';
            if (!r.detalle) r.detalle = 'depende de';
          }
          return r;
        });
      }
      if (Array.isArray(out.confirma)) {
        out.confirma = out.confirma.map((c) => {
          if (c && (c.type === 'depende' || c.type === 'parte_de')) {
            return Object.assign({}, c, { type: 'vinculo' });
          }
          return c;
        });
      }
      if (Array.isArray(out.contradice)) {
        out.contradice = out.contradice.map((c) => {
          if (c && (c.type === 'depende' || c.type === 'parte_de')) {
            return Object.assign({}, c, { type: 'vinculo' });
          }
          return c;
        });
      }
    }
    out.schema = SCHEMA;
    return out;
  }

  const relBaseKey = (r) => r.from + '>' + r.to + '@' + r.type;
  const relKey = (r) => relBaseKey(r) + (r.type === 'financia' && r.anio != null && r.anio !== '' ? '#' + r.anio : '');

  function stateAt(x, cur) {
    if (!x) return 'confirmed';
    if (!Array.isArray(x.hist) || !x.hist.length) return x.confidence || 'confirmed';
    let st = x.hist[0].state || 'confirmed';
    for (const h of x.hist) {
      if (h.li <= cur) st = h.state;
      else break;
    }
    return st;
  }

  function corroboration(x, cur) {
    if (!x || !Array.isArray(x.logs)) return 1;
    let c = 0;
    for (const li of x.logs) {
      if (li <= cur) c++;
    }
    return c || 1;
  }

  function shownState(x, cur, cfg) {
    const st = stateAt(x, cur);
    if (st !== 'unverified') return st;
    const th = cfg && cfg.state && cfg.state.corroborate !== undefined ? cfg.state.corroborate : CONFIG.state.corroborate;
    if (th > 0 && corroboration(x, cur) >= th) return 'corroborated';
    return 'unverified';
  }

  function tagsAt(a, cur) {
    if (!a) return [];
    if (Array.isArray(a.tagHist)) {
      const seen = new Set();
      const res = [];
      for (const item of a.tagHist) {
        if (item.li <= cur && !seen.has(item.tag)) {
          seen.add(item.tag);
          res.push(item.tag);
        }
      }
      return res;
    }
    return Array.isArray(a.tags) ? a.tags.slice() : [];
  }

  function actorDesde(a) {
    if (!a) return null;
    if (a.desde != null && a.desde !== '') return parseYear(a.desde);
    if (a.kind === 'norma' && a.year != null) return parseYear(a.year);
    return null;
  }

  function actorHasta(a) {
    if (!a || a.hasta == null || a.hasta === '') return null;
    return parseYear(a.hasta);
  }

  function isActorVisible(a, cur, hy) {
    if (!a) return false;
    if ((a.li || 0) > cur) return false;
    if (hy == null) return true;
    const d = actorDesde(a);
    if (d != null && d > hy) return false;
    return true;
  }

  function isActorEnded(a, hy) {
    if (!a || hy == null) return false;
    const h = actorHasta(a);
    return h != null && h < hy;
  }

  function isRelVisible(r, AM, cur, hy) {
    if (!r) return false;
    if ((r.li || 0) > cur) return false;
    if (AM) {
      if (!isActorVisible(AM[r.from], cur, hy) || !isActorVisible(AM[r.to], cur, hy)) return false;
    }
    if (hy == null) return true;
    const d = parseYear(r.desde);
    if (d != null && d > hy) return false;
    return true;
  }

  function isRelEnded(r, hy) {
    if (!r || hy == null) return false;
    const h = parseYear(r.hasta);
    return h != null && h < hy;
  }

  function moneyCategories(R, AM, frozenMoney, cfg) {
    const mc = (cfg && cfg.money) || CONFIG.money;
    const fm = frozenMoney || {};
    const pairCount = {};
    const groups = {};

    for (const r of R) {
      if (r.type !== 'financia') continue;
      if (+r.monto > 0 && r.moneda && r.anio != null && r.anio !== '') {
        const gk = r.moneda + '@' + r.anio;
        (groups[gk] = groups[gk] || []).push(+r.monto);
      }
    }
    for (const gk of Object.keys(groups)) {
      groups[gk].sort((a, b) => a - b);
    }

    const computed = {};
    for (const r of R) {
      if (r.type !== 'financia') continue;
      const pk = r.from + '>' + r.to;
      const n = (pairCount[pk] = (pairCount[pk] || 0) + 1);
      const key = r.anio != null && r.anio !== '' ? pk + '@' + r.anio : pk + '#' + n;
      r.mkey = key;

      if (Object.prototype.hasOwnProperty.call(fm, key)) {
        r.mc = fm[key];
        r.mcEstimated = false;
        computed[key] = r.mc;
        continue;
      }

      if (VALID_AMOUNTS.has(r.amount)) {
        r.mc = r.amount;
        r.mcEstimated = false;
      } else if (r.no_revelado) {
        r.mc = null;
        r.mcEstimated = false;
      } else {
        const payer = AM && AM[r.from];
        const pr = payer && +payer.presupuesto;
        const sameUnit = !payer || !payer.moneda || !r.moneda || payer.moneda === r.moneda;
        if (+r.monto > 0 && pr > 0 && sameUnit) {
          const share = +r.monto / pr;
          r.mc = share < mc.shareLow ? 'fino' : share < mc.shareHigh ? 'medio' : 'grueso';
          r.mcEstimated = false;
        } else if (+r.monto > 0 && r.moneda && r.anio != null && r.anio !== '') {
          const ms = groups[r.moneda + '@' + r.anio];
          if (ms && ms.length >= mc.minGroup) {
            const q = ms.indexOf(+r.monto) / (ms.length - 1);
            r.mc = q < 0.34 ? 'fino' : q < 0.67 ? 'medio' : 'grueso';
            r.mcEstimated = false;
          } else {
            r.mc = 'medio';
            r.mcEstimated = true;
          }
        } else {
          r.mc = 'medio';
          r.mcEstimated = true;
        }
      }
      computed[key] = r.mc;
    }
    return computed;
  }

  function activeMoney(R, refYear) {
    const byPair = new Map();
    const undated = [];
    for (const r of R) {
      if (r.type !== 'financia') continue;
      if (r.anio == null || r.anio === '') {
        undated.push(r);
      } else {
        const pk = r.from + '>' + r.to;
        if (!byPair.has(pk)) byPair.set(pk, []);
        byPair.get(pk).push(r);
      }
    }
    const active = [...undated];
    const hasRef = refYear != null && Number.isFinite(refYear);
    const ref = hasRef ? Math.floor(refYear) : null;
    for (const list of byPair.values()) {
      const candidates = hasRef ? list.filter((r) => Number(r.anio) <= ref) : list;
      if (!candidates.length) continue;
      candidates.sort((a, b) => Number(b.anio) - Number(a.anio));
      active.push(candidates[0]);
    }
    return active;
  }

  function addInfo(a, li, o) {
    const v = { li };
    let any = 0;
    for (const f of ['resumen', 'funcion', 'puede', 'no_puede']) {
      if (o[f]) {
        v[f] = o[f];
        any = 1;
      }
    }
    if (any) (a.ver = a.ver || []).push(v);
    for (const ob of o.observaciones || []) {
      (a.obs = a.obs || []).push(Object.assign({ li }, ob));
    }
  }

  function mergeLogs(rawLogs, opts) {
    const options = opts || {};
    const cfg = options.config ? mergeConfig(options.config) : CONFIG;
    const issues = [];
    const validRaw = [];

    for (let i = 0; i < (rawLogs || []).length; i++) {
      const raw = rawLogs[i];
      const file = (raw && raw.file) || (raw && raw.id) || 'log[' + i + ']';
      if (!raw || typeof raw !== 'object') {
        issues.push({ level: 'error', file, where: 'root', msg: 'entrada de log inválida' });
        continue;
      }
      if (raw.schema != null && Number(raw.schema) > SCHEMA) {
        issues.push({
          level: 'error',
          file,
          where: 'schema',
          msg: 'log más nuevo que el visor (schema ' + raw.schema + ' > ' + SCHEMA + ')'
        });
        continue;
      }
      const m = migrate(raw);
      if (raw.file) m._file = raw.file;
      validRaw.push(m);
    }

    const LG = [...validRaw].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    const AM = {};
    const RAll = [];
    const relByKey = new Map();
    const Q = [];
    const QMap = {};
    const RES = {};
    const dates = [];
    const acts = [];
    let ord = 0;

    LG.forEach((lg, li) => {
      const file = lg._file || lg.id || 'log[' + li + ']';
      if (lg.date) dates.push(lg.date);
      const act = {
        li,
        id: lg.id || file,
        date: lg.date || '',
        title: lg.title || '',
        newActors: [],
        newNorms: [],
        newRelations: 0,
        confirmations: 0,
        contradictions: 0,
        newQuestions: 0,
        resolvedQuestions: [],
        patches: 0
      };

      const declaredThisLogRel = new Set();
      const declaredThisLogActor = new Set();

      (lg.actors || []).forEach((a, idx) => {
        if (!a || !a.id || !a.name) {
          issues.push({ level: 'error', file, where: 'actors[' + idx + ']', msg: 'actor sin id o nombre' });
          return;
        }
        const isFirst = !AM[a.id];
        const st = a.confidence === 'contradicted' ? 'contradicted' : a.confidence === 'unverified' ? 'unverified' : 'confirmed';
        if (isFirst) {
          const obj = Object.assign({}, a, {
            video: a.video || lg.video || '',
            li,
            ord: ord++,
            logs: [li],
            hist: [{ li, date: lg.date || '', state: st, motivo: a.motivo, fuente: a.fuente }],
            noteHist: a.note ? [{ li, note: a.note }] : [],
            aliasHist: (a.aliases || []).map((al) => ({ li, alias: al })),
            tagHist: (a.tags || []).map((tg) => ({ li, tag: tg })),
            tags: Array.isArray(a.tags) ? a.tags.slice() : []
          });
          if (lg.test) obj.test = true;
          AM[a.id] = obj;
          declaredThisLogActor.add(a.id);
          if (obj.kind === 'norma') act.newNorms.push(obj.name);
          else act.newActors.push(obj.name);
        } else {
          const ex = AM[a.id];
          if (!ex.logs.includes(li)) ex.logs.push(li);
          const keepLi = ex.li;
          const keepOrd = ex.ord;
          const keepHist = ex.hist;
          const keepLogs = ex.logs;
          const keepVer = ex.ver;
          const keepObs = ex.obs;
          const keepNoteHist = ex.noteHist;
          const keepAliasHist = ex.aliasHist;
          const keepTagHist = ex.tagHist;
          const keepTags = ex.tags || [];
          const keepVideo = ex.video || lg.video || a.video || '';
          const keepTest = ex.test;
          for (const k of Object.keys(a)) {
            if (k === 'confidence' || k === 'tags' || k === 'aliases' || k === 'observaciones') continue;
            if (ex[k] === undefined || ex[k] === null || ex[k] === '') ex[k] = a[k];
          }
          if (a.note && !keepNoteHist.some((x) => x.li === li && x.note === a.note)) {
            ex.note = a.note;
            keepNoteHist.push({ li, note: a.note });
          }
          if (Array.isArray(a.aliases)) {
            ex.aliases = ex.aliases || [];
            for (const al of a.aliases) {
              if (!ex.aliases.includes(al)) ex.aliases.push(al);
              keepAliasHist.push({ li, alias: al });
            }
          }
          if (Array.isArray(a.tags)) {
            for (const tg of a.tags) {
              if (!keepTags.includes(tg)) keepTags.push(tg);
              if (!keepTagHist.some((x) => x.tag === tg)) keepTagHist.push({ li, tag: tg });
            }
          }
          ex.li = keepLi;
          ex.ord = keepOrd;
          ex.video = keepVideo;
          ex.hist = keepHist;
          ex.logs = keepLogs;
          ex.ver = keepVer;
          ex.obs = keepObs;
          ex.noteHist = keepNoteHist;
          ex.aliasHist = keepAliasHist;
          ex.tagHist = keepTagHist;
          ex.tags = keepTags;
          if (keepTest) ex.test = true;
        }
        addInfo(AM[a.id], li, a);
      });

      (lg.relations || []).forEach((r, idx) => {
        if (!r || !r.from || !r.to || !r.type) {
          issues.push({ level: 'error', file, where: 'relations[' + idx + ']', msg: 'relación incompleta (falta from, to o type)' });
          return;
        }
        if (!AM[r.from] || !AM[r.to]) {
          issues.push({
            level: 'error',
            file,
            where: 'relations[' + idx + ']',
            msg: 'relación con actor inexistente: ' + r.from + ' -> ' + r.to
          });
          return;
        }
        const key = relKey(r);
        const existing = relByKey.get(key);
        if (existing) {
          if (!existing.logs.includes(li)) existing.logs.push(li);
          for (const f of ['detalle', 'fuente', 'monto', 'moneda', 'anio', 'amount', 'no_revelado', 'desde', 'hasta', 't', 'video']) {
            if ((existing[f] === undefined || existing[f] === null || existing[f] === '') && r[f] !== undefined) {
              existing[f] = r[f];
            }
          }
        } else {
          const st = r.confidence === 'contradicted' ? 'contradicted' : r.confidence === 'unverified' ? 'unverified' : 'confirmed';
          const obj = Object.assign({ li, logs: [li], hist: [{ li, date: lg.date || '', state: st, motivo: r.motivo, fuente: r.fuente }] }, r);
          if (!obj.video && lg.video) obj.video = lg.video;
          if (lg.test) obj.test = true;
          RAll.push(obj);
          relByKey.set(key, obj);
          declaredThisLogRel.add(key);
          if (AM[r.from].kind !== 'norma' && AM[r.to].kind !== 'norma') act.newRelations++;
        }
      });

      (lg.questions || []).forEach((q, idx) => {
        if (!q || !q.id || !q.about || !q.text) {
          issues.push({ level: 'error', file, where: 'questions[' + idx + ']', msg: 'pregunta incompleta' });
          return;
        }
        if (!AM[q.about] || AM[q.about].kind === 'norma') {
          issues.push({
            level: 'error',
            file,
            where: 'questions[' + idx + ']',
            msg: 'pregunta sobre actor inexistente o norma: ' + q.about
          });
          return;
        }
        const obj = Object.assign({ li }, q);
        if (lg.test) obj.test = true;
        Q.push(obj);
        QMap[q.id] = obj;
        act.newQuestions++;
      });

      (lg.patches || []).forEach((p, idx) => {
        if (!p || !p.actor) {
          issues.push({ level: 'error', file, where: 'patches[' + idx + ']', msg: 'patch sin actor' });
          return;
        }
        const a = AM[p.actor];
        if (!a) {
          issues.push({ level: 'error', file, where: 'patches[' + idx + ']', msg: 'patch para actor inexistente: ' + p.actor });
          return;
        }
        act.patches++;
        if (p.note) {
          a.note = p.note;
          (a.noteHist = a.noteHist || []).push({ li, note: p.note });
        }
        if (p.add_alias) {
          a.aliases = a.aliases || [];
          a.aliasHist = a.aliasHist || [];
          for (const al of [].concat(p.add_alias)) {
            if (!a.aliases.includes(al)) a.aliases.push(al);
            a.aliasHist.push({ li, alias: al });
          }
        }
        if (p.add_tags) {
          a.tags = a.tags || [];
          a.tagHist = a.tagHist || [];
          for (const tg of [].concat(p.add_tags)) {
            if (!a.tags.includes(tg)) a.tags.push(tg);
            if (!a.tagHist.some((x) => x.tag === tg)) a.tagHist.push({ li, tag: tg });
          }
        }
        addInfo(a, li, p);
      });

      (lg.resolves || []).forEach((id, idx) => {
        if (!QMap[id]) {
          issues.push({ level: 'error', file, where: 'resolves[' + idx + ']', msg: 'resolves apunta a pregunta inexistente: ' + id });
          return;
        }
        RES[id] = li;
        act.resolvedQuestions.push(QMap[id].text);
      });

      (lg.confirma || []).forEach((c, idx) => {
        if (!c || !c.from || !c.to || !c.type) {
          issues.push({ level: 'error', file, where: 'confirma[' + idx + ']', msg: 'confirma incompleto' });
          return;
        }
        const matches = RAll.filter((r) =>
          r.from === c.from && r.to === c.to && r.type === c.type && (c.anio == null || c.anio === '' || r.anio === c.anio)
        );
        if (!matches.length) {
          issues.push({
            level: 'error',
            file,
            where: 'confirma[' + idx + ']',
            msg: 'confirma apunta a relación inexistente a esa fecha: ' + c.from + ' -> ' + c.to + ' (' + c.type + ')'
          });
          return;
        }
        for (const r of matches) {
          if (declaredThisLogRel.has(relKey(r))) {
            issues.push({
              level: 'aviso',
              file,
              where: 'confirma[' + idx + ']',
              msg: 'se declara y se confirma la misma relación en el mismo registro: ' + c.from + ' -> ' + c.to
            });
          } else if (stateAt(r, li) === 'confirmed') {
            issues.push({
              level: 'aviso',
              file,
              where: 'confirma[' + idx + ']',
              msg: 'confirma relación ya confirmada: ' + c.from + ' -> ' + c.to
            });
          }
          r.hist.push({ li, date: lg.date || '', state: 'confirmed', fuente: c.fuente });
          if (c.fuente && !r.fuente) r.fuente = c.fuente;
          act.confirmations++;
        }
      });

      (lg.contradice || []).forEach((c, idx) => {
        if (!c || !c.from || !c.to || !c.type) {
          issues.push({ level: 'error', file, where: 'contradice[' + idx + ']', msg: 'contradice incompleto' });
          return;
        }
        const matches = RAll.filter((r) =>
          r.from === c.from && r.to === c.to && r.type === c.type && (c.anio == null || c.anio === '' || r.anio === c.anio)
        );
        if (!matches.length) {
          issues.push({
            level: 'error',
            file,
            where: 'contradice[' + idx + ']',
            msg: 'contradice apunta a relación inexistente a esa fecha: ' + c.from + ' -> ' + c.to + ' (' + c.type + ')'
          });
          return;
        }
        if (!c.motivo) {
          issues.push({
            level: 'aviso',
            file,
            where: 'contradice[' + idx + ']',
            msg: 'contradice sin motivo: ' + c.from + ' -> ' + c.to
          });
        }
        for (const r of matches) {
          r.hist.push({ li, date: lg.date || '', state: 'contradicted', motivo: c.motivo || '' });
          act.contradictions++;
        }
      });

      (lg.confirma_actor || []).forEach((item, idx) => {
        const id = typeof item === 'string' ? item : item && item.id;
        const a = id && AM[id];
        if (!a) {
          issues.push({ level: 'error', file, where: 'confirma_actor[' + idx + ']', msg: 'confirma_actor apunta a actor inexistente: ' + id });
          return;
        }
        if (declaredThisLogActor.has(id)) {
          issues.push({ level: 'aviso', file, where: 'confirma_actor[' + idx + ']', msg: 'se declara y confirma el mismo actor en el mismo registro: ' + id });
        } else if (stateAt(a, li) === 'confirmed') {
          issues.push({ level: 'aviso', file, where: 'confirma_actor[' + idx + ']', msg: 'confirma actor ya confirmado: ' + id });
        }
        a.hist.push({ li, date: lg.date || '', state: 'confirmed', fuente: item && item.fuente });
        act.confirmations++;
      });

      (lg.contradice_actor || []).forEach((c, idx) => {
        const id = typeof c === 'string' ? c : c && c.id;
        const a = id && AM[id];
        if (!a) {
          issues.push({ level: 'error', file, where: 'contradice_actor[' + idx + ']', msg: 'contradice_actor apunta a actor inexistente: ' + id });
          return;
        }
        if (!c || !c.motivo) {
          issues.push({ level: 'aviso', file, where: 'contradice_actor[' + idx + ']', msg: 'contradice_actor sin motivo: ' + id });
        }
        a.hist.push({ li, date: lg.date || '', state: 'contradicted', motivo: (c && c.motivo) || '' });
        act.contradictions++;
      });

      acts.push(act);
    });

    const NORMS = Object.values(AM).filter((a) => a.kind === 'norma');
    const isN = (id) => AM[id] && AM[id].kind === 'norma';
    const EF = RAll.filter((r) => isN(r.from) && !isN(r.to));
    const R = RAll.filter((r) => !isN(r.from) && !isN(r.to));
    const moneyMap = moneyCategories(R, AM, options.frozenMoney, cfg);

    const order = Object.keys(AM)
      .filter((i) => !isN(i))
      .sort((a, b) => AM[a].li - AM[b].li || AM[a].ord - AM[b].ord);

    for (const id of order) {
      let h = AM[id].home;
      let n = 0;
      while (h && AM[h] && n++ < 30) h = AM[h].home;
      if (n >= 30 || (AM[id].home && (!AM[AM[id].home] || isN(AM[id].home)))) {
        issues.push({
          level: 'error',
          file: AM[id]._file || 'actors',
          where: 'actors[' + id + '].home',
          msg: n >= 30 ? 'ciclo en home para ' + id : 'home inválido en ' + id + ': ' + AM[id].home
        });
        AM[id].home = 0;
      }
    }

    return { LG, AM, R, Q, RES, NORMS, EF, order, dates, issues, acts, moneyMap };
  }

  function layout(model, frozen, cfg) {
    const AM = model.AM;
    const R = model.R || [];
    const order =
      model.order ||
      Object.keys(AM)
        .filter((i) => AM[i] && AM[i].kind !== 'norma')
        .sort((a, b) => AM[a].li - AM[b].li || AM[a].ord - AM[b].ord);
    const lc = (cfg && cfg.layout) || CONFIG.layout;
    const GW = lc.cell * lc.cols;
    const GH = lc.cell * lc.rows;
    const WCX = GW / 2;
    const WCY = GH / 2;
    const frozenPos = (frozen && (frozen.positions || frozen)) || {};

    const root = { id: '__r', children: [], depth: 0 };
    const nodes = {};
    const isP = (i) => /^(persona|colectivo)$/.test(AM[i].kind);

    order.forEach((i) => {
      nodes[i] = { id: i, a: AM[i], children: [], parent: null, placed: 0, bx: 0, by: 0 };
    });
    order.forEach((i) => {
      if (isP(i)) {
        nodes[i].parent = root;
        return;
      }
      const hp = AM[i].home;
      const p = (hp && nodes[hp] && !isP(hp) && nodes[hp]) || root;
      nodes[i].parent = p;
      p.children.push(nodes[i]);
    });
    (function dh(n, d) {
      n.depth = d;
      n.children.forEach((c) => dh(c, d + 1));
    })(root, 0);

    const placed = [];
    const FOOT = lc.foot;
    const SP = lc.spacing;
    const BASE = lc.base;
    const STEP = lc.step;
    let rk = 0;

    const free = (x, y) => placed.every((p) => Math.hypot(p.bx - x, p.by - y) >= FOOT);
    const slot = () => {
      for (;;) {
        const k = rk++;
        const a = k * 2.39996;
        const r = lc.rootSpiral * Math.sqrt(k);
        const x = WCX + Math.cos(a) * r;
        const y = WCY + Math.sin(a) * r;
        if (free(x, y)) return [x, y];
      }
    };
    const put = (n, x, y) => {
      n.bx = x;
      n.by = y;
      n.placed = 1;
      placed.push(n);
    };
    const around = (P, base, step, sp, dir) => {
      for (let i = 0; i < 80; i++) {
        const rho = base + i * step;
        const cap = Math.max(6, Math.floor((2 * Math.PI * rho) / sp));
        const off = ((i % 2) * Math.PI) / cap;
        const c = [];
        for (let j = 0; j < cap; j++) {
          const a = off + (j * 2 * Math.PI) / cap;
          c.push({ a, d: Math.abs(((a - dir + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) });
        }
        c.sort((u, v) => u.d - v.d || u.a - v.a);
        for (const q of c) {
          const x = P.bx + Math.cos(q.a) * rho;
          const y = P.by + Math.sin(q.a) * rho;
          if (free(x, y)) return { x, y, rho };
        }
      }
      return { x: P.bx + base, y: P.by, rho: base };
    };

    // Place frozen positions first so existing actors never move and new actors avoid colliding with them
    for (const id of order) {
      const fp = frozenPos[id];
      if (Array.isArray(fp) && fp.length >= 2 && Number.isFinite(+fp[0]) && Number.isFinite(+fp[1])) {
        put(nodes[id], +fp[0], +fp[1]);
      }
    }

    const attempt = (id) => {
      const n = nodes[id];
      if (n.placed) return true;
      if (isP(id)) {
        const cnt = {};
        R.forEach((r) => {
          if ((r.from === id || r.to === id) && r.li <= AM[id].li) {
            const o = r.from === id ? r.to : r.from;
            if (nodes[o] && !isP(o) && nodes[o].placed) cnt[o] = (cnt[o] || 0) + 1;
          }
        });
        const pid = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || (a < b ? -1 : 1))[0];
        if (pid) {
          const s = around(nodes[pid], lc.personBase, lc.personStep, 70, (hash(id) % 628) / 100);
          put(n, s.x, s.y);
        } else {
          const s = slot();
          put(n, s[0], s[1]);
        }
        return true;
      }
      const hid = AM[id].home;
      if (!hid || !nodes[hid] || isP(hid)) {
        const s = slot();
        put(n, s[0], s[1]);
        return true;
      }
      const P = nodes[hid];
      if (!P.placed) return false;
      const d = Math.min(P.depth, 4) - 1;
      const G = P.parent;
      const dir =
        (G && G.id !== '__r' && G.placed ? Math.atan2(P.by - G.by, P.bx - G.bx) + 2 * Math.PI : (hash(hid) % 628) / 100) %
        (2 * Math.PI);
      const s = around(P, BASE[d], STEP[d], SP[d], dir);
      put(n, s.x, s.y);
      return true;
    };

    const pend = [];
    for (const id of order) {
      if (nodes[id].placed) continue;
      if (!attempt(id)) pend.push(id);
      else {
        let ch = 1;
        while (ch && pend.length) {
          ch = 0;
          for (const q of [...pend]) {
            if (attempt(q)) {
              pend.splice(pend.indexOf(q), 1);
              ch = 1;
            }
          }
        }
      }
    }
    pend.forEach((id) => {
      const s = slot();
      put(nodes[id], s[0], s[1]);
    });

    const positions = {};
    for (const id of order) {
      positions[id] = [nodes[id].bx, nodes[id].by];
    }
    return { positions };
  }

  function scanPrivacy(val, key, file, where, issues) {
    if (val == null) return;
    if (typeof val === 'string') {
      if (key === 'video' || key === 'url' || key === 'date' || key === 'fecha' || key === 'desde' || key === 'hasta') return;
      const cleaned = val.replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ');
      if (EMAIL_RE.test(cleaned)) {
        issues.push({ level: 'error', file, where, msg: 'posible correo electrónico en texto (privacidad)' });
      }
      if (PHONE_RE.test(cleaned)) {
        issues.push({ level: 'error', file, where, msg: 'posible número de teléfono en texto (privacidad)' });
      }
      if (RUT_RE.test(cleaned)) {
        issues.push({ level: 'error', file, where, msg: 'posible RUT chileno en texto (privacidad)' });
      }
      return;
    }
    if (Array.isArray(val)) {
      val.forEach((item, idx) => scanPrivacy(item, key, file, where + '[' + idx + ']', issues));
      return;
    }
    if (typeof val === 'object') {
      for (const k of Object.keys(val)) {
        scanPrivacy(val[k], k, file, where ? where + '.' + k : k, issues);
      }
    }
  }

  function checkFuente(f, file, where, issues) {
    if (!f || typeof f !== 'object' || Array.isArray(f)) {
      issues.push({ level: 'error', file, where, msg: 'fuente debe ser un objeto' });
      return;
    }
    const hasTitle = typeof f.titulo === 'string' && f.titulo.trim().length > 0;
    const hasUrl = typeof f.url === 'string' && f.url.trim().length > 0;
    if (!hasTitle && !hasUrl) {
      issues.push({ level: 'error', file, where, msg: 'fuente requiere al menos titulo o url' });
    }
    if (hasUrl && !safeUrl(f.url)) {
      issues.push({ level: 'error', file, where: where + '.url', msg: 'url de fuente debe comenzar con http:// o https://' });
    }
    if (f.tipo != null && !FUENTE_TIPOS.has(f.tipo)) {
      issues.push({ level: 'aviso', file, where: where + '.tipo', msg: 'tipo de fuente no reconocido: ' + f.tipo });
    }
  }

  function checkLongQuotes(text, file, where, issues) {
    if (typeof text !== 'string') return;
    if (/"[^"]{201,}"|«[^»]{201,}»|“[^”]{201,}”/.test(text)) {
      issues.push({ level: 'aviso', file, where, msg: 'texto entre comillas supera 200 caracteres (posible cita larga)' });
    }
  }

  function checkTags(tags, file, where, issues) {
    if (tags == null) return;
    const arr = Array.isArray(tags) ? tags : [tags];
    if (arr.length > 8) {
      issues.push({ level: 'aviso', file, where, msg: 'más de 8 etiquetas (' + arr.length + ')' });
    }
    arr.forEach((tg, i) => {
      if (typeof tg !== 'string' || !TAG_RE.test(tg)) {
        issues.push({ level: 'aviso', file, where: where + '[' + i + ']', msg: 'etiqueta con formato inválido: ' + tg });
      }
    });
  }

  function checkDatesPair(obj, file, where, issues) {
    let dVal = null;
    let hVal = null;
    if (obj.desde != null && obj.desde !== '') {
      dVal = parseYear(obj.desde);
      if (dVal == null) {
        issues.push({ level: 'aviso', file, where: where + '.desde', msg: 'desde no se puede interpretar: ' + obj.desde });
      }
    }
    if (obj.hasta != null && obj.hasta !== '') {
      hVal = parseYear(obj.hasta);
      if (hVal == null) {
        issues.push({ level: 'aviso', file, where: where + '.hasta', msg: 'hasta no se puede interpretar: ' + obj.hasta });
      }
    }
    if (dVal != null && hVal != null && hVal < dVal) {
      issues.push({ level: 'error', file, where, msg: 'hasta (' + obj.hasta + ') es anterior a desde (' + obj.desde + ')' });
    }
  }

  function validate(rawEntries, opts) {
    const options = opts || {};
    const cfg = options.config ? mergeConfig(options.config) : CONFIG;
    const knownKinds = new Set(Object.keys(cfg.site.kinds || DEFAULT_KINDS));
    const issues = [];

    const seenActors = {}; // id -> { kind, home, li, file, hasRel }
    const seenQuestions = new Set();
    const seenRels = new Map(); // relKey -> { r, file, li, histState }
    const seenActorState = new Map(); // id -> state
    let prevDate = '';
    let prevDateFile = '';
    const parsedLogs = [];

    for (let li = 0; li < (rawEntries || []).length; li++) {
      const entry = rawEntries[li];
      const file = (entry && entry.file) || (entry && entry.id ? entry.id + '.json' : 'log[' + li + ']');
      if (entry && entry.parseError) {
        issues.push({ level: 'error', file, where: 'json', msg: 'JSON inválido: ' + entry.parseError });
        continue;
      }
      const raw = entry && entry.data !== undefined ? entry.data : entry;
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        issues.push({ level: 'error', file, where: 'json', msg: 'el archivo debe contener un objeto JSON' });
        continue;
      }
      if (raw.schema != null && Number(raw.schema) > SCHEMA) {
        issues.push({
          level: 'error',
          file,
          where: 'schema',
          msg: 'log más nuevo que el visor (schema ' + raw.schema + ' > ' + SCHEMA + ')'
        });
        continue;
      }

      const lg = migrate(raw);
      parsedLogs.push({ file, lg, li });

      if (!lg.id) {
        issues.push({ level: 'error', file, where: 'id', msg: 'falta id' });
      } else if (file !== '(prueba)' && /\.json$/i.test(file) && file.replace(/\.json$/i, '') !== lg.id) {
        issues.push({ level: 'error', file, where: 'id', msg: 'id "' + lg.id + '" distinto del nombre de archivo "' + file + '"' });
      }

      if (!lg.date) {
        issues.push({ level: 'error', file, where: 'date', msg: 'falta date' });
      } else if (!isValidIsoDate(lg.date)) {
        issues.push({ level: 'error', file, where: 'date', msg: 'date no válida (esperado AAAA-MM-DD real): ' + lg.date });
      } else if (file !== '(prueba)' && prevDate && lg.date < prevDate) {
        issues.push({
          level: 'error',
          file,
          where: 'date',
          msg: 'date ' + lg.date + ' anterior a la de ' + prevDateFile + ' (' + prevDate + ')'
        });
      }
      if (lg.date && isValidIsoDate(lg.date) && file !== '(prueba)') {
        prevDate = lg.date;
        prevDateFile = file;
      }

      if (lg.video != null && lg.video !== '' && !safeUrl(lg.video)) {
        issues.push({ level: 'error', file, where: 'video', msg: 'video debe comenzar con http:// o https://' });
      } else if (!lg.video) {
        issues.push({ level: 'aviso', file, where: 'video', msg: 'video vacío' });
      }

      scanPrivacy(lg, '', file, '', issues);

      const inThisLogIds = new Set();
      const actorsList = Array.isArray(lg.actors) ? lg.actors : [];

      actorsList.forEach((a, idx) => {
        const w = 'actors[' + idx + ']';
        if (!a || typeof a !== 'object') {
          issues.push({ level: 'error', file, where: w, msg: 'actor inválido' });
          return;
        }
        if (!a.id || !a.name) {
          issues.push({ level: 'error', file, where: w, msg: 'actor sin id o name' });
          return;
        }
        if (!ID_RE.test(a.id)) {
          issues.push({ level: 'error', file, where: w + '.id', msg: 'id fuera de patrón (minúsculas, números y guiones): ' + a.id });
        }
        if (inThisLogIds.has(a.id)) {
          issues.push({ level: 'error', file, where: w + '.id', msg: 'id duplicado dentro del mismo log: ' + a.id });
        }
        inThisLogIds.add(a.id);

        if (seenActors[a.id]) {
          issues.push({ level: 'aviso', file, where: w + '.id', msg: 'actor redeclarado en un log posterior (debería usar patches): ' + a.id });
        }

        if (a.kind != null && !knownKinds.has(a.kind)) {
          issues.push({ level: 'aviso', file, where: w + '.kind', msg: 'kind no reconocido: ' + a.kind });
        }

        if (a.confidence != null && !VALID_CONFIDENCES.has(a.confidence)) {
          issues.push({ level: 'error', file, where: w + '.confidence', msg: 'confidence inválido: ' + a.confidence });
        }

        if (a.t != null && (typeof a.t !== 'number' || !Number.isFinite(a.t) || a.t < 0)) {
          issues.push({ level: 'error', file, where: w + '.t', msg: 't negativo o no numérico' });
        }

        if (a.kind === 'norma') {
          if (typeof a.year !== 'number' || !Number.isFinite(a.year)) {
            issues.push({ level: 'error', file, where: w + '.year', msg: 'norma sin year numérico' });
          }
          if (a.home) {
            issues.push({ level: 'error', file, where: w + '.home', msg: 'norma no debe tener home' });
          }
        }
        if (/^(persona|colectivo)$/.test(a.kind) && a.home) {
          issues.push({ level: 'error', file, where: w + '.home', msg: a.kind + ' no debe tener home' });
        }

        if (a.video != null && a.video !== '' && !safeUrl(a.video)) {
          issues.push({ level: 'error', file, where: w + '.video', msg: 'video de actor debe ser http(s)' });
        }
        if (a.fuente != null) checkFuente(a.fuente, file, w + '.fuente', issues);

        checkDatesPair(a, file, w, issues);
        checkTags(a.tags, file, w + '.tags', issues);
        if (a.resumen) checkLongQuotes(a.resumen, file, w + '.resumen', issues);
        if (a.funcion) checkLongQuotes(a.funcion, file, w + '.funcion', issues);

        (a.observaciones || []).forEach((ob, oi) => {
          const ow = w + '.observaciones[' + oi + ']';
          if (ob && ob.texto && ob.texto.length > 300) {
            issues.push({ level: 'aviso', file, where: ow + '.texto', msg: 'observación supera 300 caracteres (' + ob.texto.length + ')' });
          }
          if (ob && ob.texto) checkLongQuotes(ob.texto, file, ow + '.texto', issues);
          if (ob && ob.t != null && (typeof ob.t !== 'number' || !Number.isFinite(ob.t) || ob.t < 0)) {
            issues.push({ level: 'error', file, where: ow + '.t', msg: 't negativo o no numérico' });
          }
          const obVid = (ob && ob.video) || a.video || lg.video;
          if (obVid && (ob.t === undefined || ob.t === null)) {
            issues.push({ level: 'aviso', file, where: ow + '.t', msg: 't ausente cuando hay video' });
          }
          if (ob && ob.video != null && ob.video !== '' && !safeUrl(ob.video)) {
            issues.push({ level: 'error', file, where: ow + '.video', msg: 'video de observación debe ser http(s)' });
          }
          if (ob && ob.fuente != null) checkFuente(ob.fuente, file, ow + '.fuente', issues);
        });

        if (!seenActors[a.id]) {
          seenActors[a.id] = { kind: a.kind, home: a.home, li, file, hasRel: false };
          seenActorState.set(a.id, a.confidence || 'confirmed');
        } else {
          if (a.home !== undefined) seenActors[a.id].home = a.home;
        }
      });

      // Validate home references & cycles after registering all actors in this log
      actorsList.forEach((a, idx) => {
        if (!a || !a.id || !a.home) return;
        const w = 'actors[' + idx + '].home';
        const target = seenActors[a.home];
        if (!target) {
          issues.push({ level: 'error', file, where: w, msg: 'home apunta a actor inexistente: ' + a.home });
          return;
        }
        if (/^(persona|colectivo|norma)$/.test(target.kind)) {
          issues.push({ level: 'error', file, where: w, msg: 'home apunta a ' + target.kind + ' (' + a.home + ')' });
          return;
        }
        let curId = a.home;
        const visited = new Set([a.id]);
        while (curId && seenActors[curId]) {
          if (visited.has(curId)) {
            issues.push({ level: 'error', file, where: w, msg: 'ciclo en home detectado en ' + a.id });
            break;
          }
          visited.add(curId);
          curId = seenActors[curId].home;
        }
      });

      const relsThisLog = new Set();
      (lg.relations || []).forEach((r, idx) => {
        const w = 'relations[' + idx + ']';
        if (!r || typeof r !== 'object') return;
        if (!r.from || !seenActors[r.from]) {
          issues.push({ level: 'error', file, where: w + '.from', msg: 'from inexistente: ' + r.from });
        }
        if (!r.to || !seenActors[r.to]) {
          issues.push({ level: 'error', file, where: w + '.to', msg: 'to inexistente: ' + r.to });
        }
        if (r.from && seenActors[r.from]) seenActors[r.from].hasRel = true;
        if (r.to && seenActors[r.to]) seenActors[r.to].hasRel = true;

        if (r.type != null && !REL_TYPES.has(r.type)) {
          issues.push({ level: 'aviso', file, where: w + '.type', msg: 'type no reconocido: ' + r.type });
        }
        if (r.t != null && (typeof r.t !== 'number' || !Number.isFinite(r.t) || r.t < 0)) {
          issues.push({ level: 'error', file, where: w + '.t', msg: 't negativo o no numérico' });
        }
        if (r.monto != null && (typeof r.monto !== 'number' || !Number.isFinite(r.monto) || r.monto <= 0)) {
          issues.push({ level: 'error', file, where: w + '.monto', msg: 'monto debe ser numérico > 0' });
        }
        if (r.amount != null && !VALID_AMOUNTS.has(r.amount)) {
          issues.push({ level: 'error', file, where: w + '.amount', msg: 'amount fuera de fino|medio|grueso: ' + r.amount });
        }
        if (r.confidence != null && !VALID_CONFIDENCES.has(r.confidence)) {
          issues.push({ level: 'error', file, where: w + '.confidence', msg: 'confidence inválido: ' + r.confidence });
        }
        if (r.anio != null && r.anio !== '') {
          if (!Number.isInteger(r.anio) || r.anio < 1900 || r.anio > 2100) {
            issues.push({ level: 'error', file, where: w + '.anio', msg: 'anio debe ser entero entre 1900 y 2100: ' + r.anio });
          }
        }
        if (r.fuente != null) checkFuente(r.fuente, file, w + '.fuente', issues);
        checkDatesPair(r, file, w, issues);

        if (r.from && r.to && r.type) {
          const rk = relKey(r);
          if (seenRels.has(rk)) {
            const prev = seenRels.get(rk).r;
            if (
              r.type === 'financia' &&
              r.anio != null &&
              ((r.monto != null && prev.monto != null && r.monto !== prev.monto) ||
                (Boolean(r.no_revelado) !== Boolean(prev.no_revelado)) ||
                (r.amount && prev.amount && r.amount !== prev.amount))
            ) {
              issues.push({
                level: 'aviso',
                file,
                where: w,
                msg: 'mismo par y año (' + rk + ') declarado dos veces con cifras distintas'
              });
            }
          } else {
            seenRels.set(rk, { r, file, li, state: r.confidence || 'confirmed' });
          }
          relsThisLog.add(rk);
        }
      });

      (lg.patches || []).forEach((p, idx) => {
        const w = 'patches[' + idx + ']';
        if (!p || !p.actor || !seenActors[p.actor]) {
          issues.push({ level: 'error', file, where: w + '.actor', msg: 'patch apunta a actor inexistente: ' + (p && p.actor) });
          return;
        }
        if (p.add_tags != null) checkTags(p.add_tags, file, w + '.add_tags', issues);
        if (p.resumen) checkLongQuotes(p.resumen, file, w + '.resumen', issues);
        if (p.funcion) checkLongQuotes(p.funcion, file, w + '.funcion', issues);
        (p.observaciones || []).forEach((ob, oi) => {
          const ow = w + '.observaciones[' + oi + ']';
          if (ob && ob.texto && ob.texto.length > 300) {
            issues.push({ level: 'aviso', file, where: ow + '.texto', msg: 'observación supera 300 caracteres (' + ob.texto.length + ')' });
          }
          if (ob && ob.texto) checkLongQuotes(ob.texto, file, ow + '.texto', issues);
          if (ob && ob.t != null && (typeof ob.t !== 'number' || !Number.isFinite(ob.t) || ob.t < 0)) {
            issues.push({ level: 'error', file, where: ow + '.t', msg: 't negativo o no numérico' });
          }
          const obVid = (ob && ob.video) || lg.video;
          if (obVid && (ob.t === undefined || ob.t === null)) {
            issues.push({ level: 'aviso', file, where: ow + '.t', msg: 't ausente cuando hay video' });
          }
          if (ob && ob.fuente != null) checkFuente(ob.fuente, file, ow + '.fuente', issues);
        });
      });

      (lg.questions || []).forEach((q, idx) => {
        const w = 'questions[' + idx + ']';
        if (!q || !q.about || !seenActors[q.about]) {
          issues.push({ level: 'error', file, where: w + '.about', msg: 'question.about inexistente: ' + (q && q.about) });
        }
        if (q && q.id) seenQuestions.add(q.id);
      });

      (lg.resolves || []).forEach((qid, idx) => {
        if (!seenQuestions.has(qid)) {
          issues.push({ level: 'error', file, where: 'resolves[' + idx + ']', msg: 'resolves apunta a pregunta inexistente: ' + qid });
        }
      });

      (lg.confirma || []).forEach((c, idx) => {
        const w = 'confirma[' + idx + ']';
        if (!c || !c.from || !c.to || !c.type) {
          issues.push({ level: 'error', file, where: w, msg: 'confirma incompleto' });
          return;
        }
        const matchedKeys = [];
        for (const [rk, info] of seenRels.entries()) {
          if (info.r.from === c.from && info.r.to === c.to && info.r.type === c.type && (c.anio == null || c.anio === '' || info.r.anio === c.anio)) {
            matchedKeys.push(rk);
          }
        }
        if (!matchedKeys.length) {
          issues.push({ level: 'error', file, where: w, msg: 'confirma apunta a relación inexistente a esa fecha: ' + c.from + ' -> ' + c.to });
          return;
        }
        for (const rk of matchedKeys) {
          const info = seenRels.get(rk);
          if (relsThisLog.has(rk)) {
            issues.push({ level: 'aviso', file, where: w, msg: 'se declara y se confirma la misma relación en el mismo log: ' + rk });
          } else if (info.state === 'confirmed') {
            issues.push({ level: 'aviso', file, where: w, msg: 'confirma algo que ya estaba confirmado: ' + rk });
          }
          info.state = 'confirmed';
        }
        if (c.fuente != null) checkFuente(c.fuente, file, w + '.fuente', issues);
      });

      (lg.contradice || []).forEach((c, idx) => {
        const w = 'contradice[' + idx + ']';
        if (!c || !c.from || !c.to || !c.type) {
          issues.push({ level: 'error', file, where: w, msg: 'contradice incompleto' });
          return;
        }
        const matchedKeys = [];
        for (const [rk, info] of seenRels.entries()) {
          if (info.r.from === c.from && info.r.to === c.to && info.r.type === c.type && (c.anio == null || c.anio === '' || info.r.anio === c.anio)) {
            matchedKeys.push(rk);
          }
        }
        if (!matchedKeys.length) {
          issues.push({ level: 'error', file, where: w, msg: 'contradice apunta a relación inexistente a esa fecha: ' + c.from + ' -> ' + c.to });
          return;
        }
        if (!c.motivo) {
          issues.push({ level: 'aviso', file, where: w + '.motivo', msg: 'contradice sin motivo' });
        }
        for (const rk of matchedKeys) {
          seenRels.get(rk).state = 'contradicted';
        }
      });

      (lg.confirma_actor || []).forEach((item, idx) => {
        const w = 'confirma_actor[' + idx + ']';
        const id = typeof item === 'string' ? item : item && item.id;
        if (!id || !seenActors[id]) {
          issues.push({ level: 'error', file, where: w, msg: 'confirma_actor apunta a actor inexistente: ' + id });
          return;
        }
        if (inThisLogIds.has(id)) {
          issues.push({ level: 'aviso', file, where: w, msg: 'se declara y se confirma el mismo actor en el mismo log: ' + id });
        } else if (seenActorState.get(id) === 'confirmed') {
          issues.push({ level: 'aviso', file, where: w, msg: 'confirma actor ya confirmado: ' + id });
        }
        seenActorState.set(id, 'confirmed');
      });

      (lg.contradice_actor || []).forEach((c, idx) => {
        const w = 'contradice_actor[' + idx + ']';
        const id = typeof c === 'string' ? c : c && c.id;
        if (!id || !seenActors[id]) {
          issues.push({ level: 'error', file, where: w, msg: 'contradice_actor apunta a actor inexistente: ' + id });
          return;
        }
        if (!c || !c.motivo) {
          issues.push({ level: 'aviso', file, where: w + '.motivo', msg: 'contradice_actor sin motivo' });
        }
        seenActorState.set(id, 'contradicted');
      });
    }

    // Check orphans (>= 2 logs after appearance) and outdated layout.json
    const lastLi = parsedLogs.length ? parsedLogs[parsedLogs.length - 1].li : 0;
    const frozenPos = options.frozenPositions;
    for (const id of Object.keys(seenActors)) {
      const info = seenActors[id];
      if (!info.hasRel && lastLi - info.li >= 2 && info.kind !== 'norma') {
        issues.push({
          level: 'aviso',
          file: info.file,
          where: 'actors[' + id + ']',
          msg: 'actor sin ninguna relación pasados 2 o más registros: ' + id
        });
      }
      if (frozenPos && info.kind !== 'norma' && !Object.prototype.hasOwnProperty.call(frozenPos, id)) {
        issues.push({
          level: 'aviso',
          file: 'layout.json',
          where: 'positions.' + id,
          msg: 'actor sin posición congelada en layout.json: ' + id
        });
      }
    }

    return issues;
  }

  function buildIndex(model, cur, hy) {
    const idx = [];
    const AM = model.AM || {};
    const R = model.R || [];
    const ids = model.order || Object.keys(AM);

    const visibleIds = new Set();
    for (const id of ids) {
      const a = AM[id];
      if (!a || a.kind === 'norma') continue;
      if (!isActorVisible(a, cur, hy)) continue;
      visibleIds.add(id);

      const push = (campo, priority, texto) => {
        if (!texto || typeof texto !== 'string') return;
        const clean = texto.trim();
        if (!clean) return;
        idx.push({ actor: id, name: a.name, campo, priority, texto: clean, textoNorm: normText(clean) });
      };

      push('nombre', 3, a.name);

      if (Array.isArray(a.aliasHist)) {
        for (const al of a.aliasHist) {
          if (al.li <= cur) push('alias', 3, al.alias);
        }
      } else if (Array.isArray(a.aliases)) {
        for (const al of a.aliases) push('alias', 3, al);
      }

      let resumen = '';
      let funcion = '';
      let puede = null;
      let noPuede = null;
      for (const v of a.ver || []) {
        if (v.li <= cur) {
          if (v.resumen) resumen = v.resumen;
          if (v.funcion) funcion = v.funcion;
          if (v.puede) puede = v.puede;
          if (v.no_puede) noPuede = v.no_puede;
        }
      }
      push('resumen', 2, resumen);
      push('funcion', 2, funcion);

      let note = '';
      if (Array.isArray(a.noteHist)) {
        for (const nh of a.noteHist) {
          if (nh.li <= cur) note = nh.note;
        }
      } else {
        note = a.note || '';
      }
      push('nota', 1, note);

      for (const item of [].concat(puede || [])) push('puede', 1, item);
      for (const item of [].concat(noPuede || [])) push('no puede', 1, item);

      for (const ob of a.obs || []) {
        if (ob.li <= cur) {
          push('observación', 1, ob.texto);
          if (ob.fuente && ob.fuente.titulo) push('fuente', 1, ob.fuente.titulo);
        }
      }

      if (a.fuente && a.fuente.titulo) push('fuente', 1, a.fuente.titulo);

      const tgs = tagsAt(a, cur);
      if (tgs.length) push('etiquetas', 1, tgs.join(' '));
    }

    for (const r of R) {
      if (!isRelVisible(r, AM, cur, hy)) continue;
      if (r.detalle) {
        if (visibleIds.has(r.from)) {
          idx.push({
            actor: r.from,
            name: AM[r.from].name,
            campo: 'relación',
            priority: 1,
            texto: r.detalle,
            textoNorm: normText(r.detalle)
          });
        }
        if (visibleIds.has(r.to)) {
          idx.push({
            actor: r.to,
            name: AM[r.to].name,
            campo: 'relación',
            priority: 1,
            texto: r.detalle,
            textoNorm: normText(r.detalle)
          });
        }
      }
      if (r.fuente && r.fuente.titulo) {
        if (visibleIds.has(r.from)) {
          idx.push({
            actor: r.from,
            name: AM[r.from].name,
            campo: 'fuente',
            priority: 1,
            texto: r.fuente.titulo,
            textoNorm: normText(r.fuente.titulo)
          });
        }
      }
    }

    return idx;
  }

  function makeSnippet(texto, terms) {
    const norm = normText(texto);
    let firstPos = -1;
    for (const t of terms) {
      const p = norm.indexOf(t);
      if (p >= 0 && (firstPos < 0 || p < firstPos)) firstPos = p;
    }
    let start = Math.max(0, firstPos - 24);
    let end = Math.min(texto.length, start + 70);
    if (end - start < 70 && start > 0) start = Math.max(0, end - 70);
    let slice = texto.slice(start, end);
    const prefix = start > 0 ? '…' : '';
    const suffix = end < texto.length ? '…' : '';

    // Highlight matches while preserving original characters and escaping all HTML
    const sliceNorm = normText(slice);
    const ranges = [];
    for (const t of terms) {
      if (!t) continue;
      let pos = 0;
      while (pos < sliceNorm.length) {
        const hit = sliceNorm.indexOf(t, pos);
        if (hit < 0) break;
        ranges.push([hit, hit + t.length]);
        pos = hit + t.length;
      }
    }
    if (!ranges.length) return prefix + escHtml(slice) + suffix;
    ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const merged = [ranges[0]];
    for (let i = 1; i < ranges.length; i++) {
      const last = merged[merged.length - 1];
      if (ranges[i][0] <= last[1]) last[1] = Math.max(last[1], ranges[i][1]);
      else merged.push(ranges[i]);
    }
    let html = prefix;
    let cursor = 0;
    for (const [s, e] of merged) {
      if (s > cursor) html += escHtml(slice.slice(cursor, s));
      html += '<mark>' + escHtml(slice.slice(s, e)) + '</mark>';
      cursor = e;
    }
    if (cursor < slice.length) html += escHtml(slice.slice(cursor));
    return html + suffix;
  }

  function search(index, q, limit) {
    const max = limit == null ? 12 : limit;
    const terms = normText(q).trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];

    const bestByActor = new Map();
    for (const entry of index || []) {
      if (!terms.every((t) => entry.textoNorm.includes(t))) continue;
      const pos = entry.textoNorm.indexOf(terms[0]);
      const score = entry.priority * 1000 - Math.min(pos, 500);
      const prev = bestByActor.get(entry.actor);
      if (!prev || score > prev.score) {
        bestByActor.set(entry.actor, { entry, score });
      }
    }

    return [...bestByActor.values()]
      .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
      .slice(0, max)
      .map(({ entry }) => ({
        actor: entry.actor,
        name: entry.name,
        campo: entry.campo,
        texto: entry.texto,
        snippetHtml: makeSnippet(entry.texto, terms)
      }));
  }

  function traceMoney(R, id, dir, cur, AM, hy) {
    const nodes = new Set([id]);
    const edges = new Set();
    const visibleMoney = (R || []).filter((r) => r.type === 'financia' && isRelVisible(r, AM, cur, hy));
    const maxDepth = 12;
    const paths = [];
    const terminalSet = new Set();

    function dfs(currId, depth, path, visited) {
      const nextRels = visibleMoney.filter((r) => (dir === 'up' ? r.to === currId : r.from === currId));
      const unvisitedNext = nextRels.filter((r) => {
        const nxt = dir === 'up' ? r.from : r.to;
        return !visited.has(nxt);
      });
      if (!unvisitedNext.length || depth >= maxDepth) {
        if (path.length > 1) {
          terminalSet.add(currId);
          const ordered = dir === 'up' ? [...path].reverse() : [...path];
          if (paths.length < 25) paths.push(ordered);
        }
        return;
      }
      for (const r of unvisitedNext) {
        const nxt = dir === 'up' ? r.from : r.to;
        nodes.add(nxt);
        edges.add(r);
        visited.add(nxt);
        path.push(nxt);
        dfs(nxt, depth + 1, path, visited);
        path.pop();
        visited.delete(nxt);
      }
    }

    dfs(id, 0, [id], new Set([id]));

    // Group known direct amounts touching `id` by (moneda, anio)
    const totalsMap = {};
    for (const r of visibleMoney) {
      const match = dir === 'up' ? r.to === id : r.from === id;
      if (!match || !(+r.monto > 0)) continue;
      const mon = r.moneda || '';
      const anio = r.anio != null && r.anio !== '' ? String(r.anio) : '';
      const gk = mon + '@' + anio;
      if (!totalsMap[gk]) totalsMap[gk] = { moneda: mon, anio, total: 0 };
      totalsMap[gk].total += +r.monto;
    }

    return {
      nodes,
      edges,
      origins: [...terminalSet],
      paths,
      totals: Object.values(totalsMap)
    };
  }

  function interviewGuide(model, id, cur, cfg) {
    const AM = model.AM || {};
    const R = model.R || [];
    const Q = model.Q || [];
    const RES = model.RES || {};
    const LG = model.LG || [];
    const a = AM[id];
    if (!a) return '';

    const c = cfg || CONFIG;
    const kinds = (c.site && c.site.kinds) || DEFAULT_KINDS;
    const kindLabel = (kinds[a.kind] && kinds[a.kind].label) || a.kind || 'sin clasificar';
    const pos = model.positions && model.positions[id];
    const crd = pos ? coord(pos, c) : 'sin coordenada';

    const inf = {};
    for (const v of a.ver || []) {
      if (v.li <= cur) {
        for (const f of ['resumen', 'funcion', 'puede', 'no_puede']) {
          if (v[f]) inf[f] = v[f];
        }
      }
    }
    const obs = (a.obs || []).filter((o) => o.li <= cur);
    const rels = R.filter((r) => (r.from === id || r.to === id) && r.li <= cur);
    const openQs = Q.filter((q) => q.about === id && q.li <= cur && !(RES[q.id] <= cur));

    const lines = [];
    lines.push('GUÍA DE ENTREVISTA: ' + a.name + ' (' + kindLabel + ', ' + crd + ')');
    const context = inf.resumen || a.note;
    if (context) lines.push(context);
    lines.push('');

    if (openQs.length) {
      lines.push('PREGUNTAS ABIERTAS');
      for (const q of openQs) lines.push('- ¿' + String(q.text).replace(/^¿/, ''));
      lines.push('');
    }

    const toConfirm = rels.filter((r) => {
      const st = shownState(r, cur, c);
      return st === 'unverified' || st === 'contradicted';
    });
    if (toConfirm.length) {
      lines.push('POR CONFIRMAR');
      for (const r of toConfirm) {
        const other = r.from === id ? AM[r.to] : AM[r.from];
        const st = shownState(r, cur, c);
        const since = (LG[r.li] && LG[r.li].date) || '';
        const dir = r.from === id ? '→ ' : '← ';
        lines.push('- ' + dir + (other ? other.name : '') + ' (' + r.type + ', ' + (st === 'contradicted' ? 'contradicha' : 'sin confirmar') + (since ? ' desde ' + since : '') + ')');
      }
      lines.push('');
    }

    const gaps = [];
    if (!inf.resumen) gaps.push('Falta resumen (qué es).');
    if (!inf.funcion) gaps.push('Falta función (qué hace).');
    if (!inf.puede && !inf.no_puede) gaps.push('Falta precisar qué puede y qué no puede hacer.');
    if (!obs.length) gaps.push('Sin observaciones registradas todavía.');
    if (!rels.length) gaps.push('Sin ninguna relación conocida.');
    if (gaps.length) {
      lines.push('VACÍOS DE INFORMACIÓN');
      for (const g of gaps) lines.push('- ' + g);
      lines.push('');
    }

    const payIn = rels.filter((r) => r.type === 'financia' && r.to === id);
    const payOut = rels.filter((r) => r.type === 'financia' && r.from === id);
    const moneyQs = [];
    if (!payIn.length && !payOut.length) {
      moneyQs.push('¿De dónde recibe su financiamiento?');
    }
    if (payOut.length) {
      const noAmt = payOut.filter((r) => !(+r.monto > 0) && !r.no_revelado);
      const undisc = payOut.filter((r) => r.no_revelado);
      for (const r of noAmt) {
        moneyQs.push('Pago a ' + (AM[r.to] ? AM[r.to].name : r.to) + ' sin monto conocido: ¿cuál es la cifra?');
      }
      for (const r of undisc) {
        moneyQs.push('Pago a ' + (AM[r.to] ? AM[r.to].name : r.to) + ' (no revelado): ¿se puede hablar de órdenes de magnitud?');
      }
    }
    if (moneyQs.length) {
      lines.push('DINERO');
      for (const mq of moneyQs) lines.push('- ' + mq);
      lines.push('');
    }

    const unsourced = [];
    if (inf.resumen && !a.fuente && !a.video) unsourced.push('Descripción general sin fuente documental ni video.');
    for (const o of obs) {
      if (!o.fuente && !(o.video || a.video) && o.t == null) {
        unsourced.push('Observación sin fuente ni marca de tiempo: "' + o.texto.slice(0, 60) + (o.texto.length > 60 ? '…' : '') + '"');
      }
    }
    for (const r of rels) {
      if (!r.fuente && r.t == null) {
        const other = r.from === id ? AM[r.to] : AM[r.from];
        unsourced.push('Relación ' + r.type + ' con ' + (other ? other.name : '') + ' sin fuente ni marca de tiempo.');
      }
    }
    if (unsourced.length) {
      lines.push('FUENTES POR RESPALDAR');
      for (const u of unsourced) lines.push('- ' + u);
      lines.push('');
    }

    lines.push('PREGUNTAS BASE');
    for (const q of BASE_INTERVIEW_QUESTIONS) lines.push('- ' + q);

    return lines.join('\n').trim();
  }

  function summary(model, cur, hy, cfg) {
    const c = cfg || CONFIG;
    const AM = model.AM || {};
    const R = model.R || [];
    const Q = model.Q || [];
    const RES = model.RES || {};
    const LG = model.LG || [];
    const kindsCfg = (c.site && c.site.kinds) || DEFAULT_KINDS;

    const visActors = Object.values(AM).filter((a) => a.kind !== 'norma' && isActorVisible(a, cur, hy));
    const visRels = R.filter((r) => isRelVisible(r, AM, cur, hy));
    const deg = {};
    for (const r of visRels) {
      deg[r.from] = (deg[r.from] || 0) + 1;
      deg[r.to] = (deg[r.to] || 0) + 1;
    }

    const kindCounts = {};
    let investigated = 0;
    let uninvestigated = 0;
    let orphanNoSummary = 0;

    for (const a of visActors) {
      const k = a.kind || 'sin-clasificar';
      kindCounts[k] = (kindCounts[k] || 0) + 1;
      const d = deg[a.id] || 0;
      const st = shownState(a, cur, c);
      const on = st !== 'unverified' && st !== 'contradicted' && (d >= c.state.onMinDegree || (!!a.note && d >= c.state.onWithNoteDegree));
      const lv = on ? (d >= c.state.deepDegree ? 2 : 1) : 0;
      if (lv === 2) investigated++;
      else uninvestigated++;

      let hasRes = false;
      for (const v of a.ver || []) {
        if (v.li <= cur && v.resumen) hasRes = true;
      }
      if (d === 0 && !hasRes) orphanNoSummary++;
    }

    const totalActors = visActors.length;
    const byKind = Object.keys(kindCounts)
      .sort((a, b) => kindCounts[b] - kindCounts[a])
      .map((k) => {
        const kd = kindsCfg[k] || { label: k, palette: 'body' };
        return {
          kind: k,
          label: kd.label,
          paletteKey: kd.palette || 'body',
          count: kindCounts[k],
          pct: totalActors ? Math.round((kindCounts[k] / totalActors) * 100) : 0
        };
      });

    // Money routes and inflow origins (avoid double counting chains!)
    const moneyRels = visRels.filter((r) => r.type === 'financia');
    let known = 0;
    let undisclosed = 0;
    let unknown = 0;
    const receivers = new Set();
    for (const r of moneyRels) {
      receivers.add(r.to);
      if (+r.monto > 0) known++;
      else if (r.no_revelado) undisclosed++;
      else unknown++;
    }
    const totalMoney = moneyRels.length;

    // Origin inflows: only financia relations whose payer does NOT receive money in visible data
    const originGroups = {};
    for (const r of moneyRels) {
      if (receivers.has(r.from)) continue;
      if (!(+r.monto > 0) || !r.moneda) continue;
      const anio = r.anio != null && r.anio !== '' ? String(r.anio) : 's/a';
      const gk = r.moneda + '@' + anio;
      if (!originGroups[gk]) {
        originGroups[gk] = { moneda: r.moneda, anio, total: 0, publico: 0, otros: 0, count: 0 };
      }
      const g = originGroups[gk];
      g.total += +r.monto;
      g.count++;
      if (AM[r.from] && AM[r.from].kind === 'servicio-publico') g.publico += +r.monto;
      else g.otros += +r.monto;
    }
    const inflowList = Object.values(originGroups)
      .map((g) => ({
        ...g,
        publicoPct: g.total ? Math.round((g.publico / g.total) * 100) : 0,
        otrosPct: g.total ? Math.round((g.otros / g.total) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count || b.total - a.total);

    // Questions
    const visQs = Q.filter((q) => q.li <= cur && isActorVisible(AM[q.about], cur, hy));
    const openQs = visQs.filter((q) => !(RES[q.id] <= cur));
    const answeredQs = visQs.filter((q) => RES[q.id] <= cur);
    let oldestOpenDate = '';
    for (const q of openQs) {
      const dt = (LG[q.li] && LG[q.li].date) || '';
      if (dt && (!oldestOpenDate || dt < oldestOpenDate)) oldestOpenDate = dt;
    }

    // Sources
    let totalObs = 0;
    let backedObs = 0;
    const byTipo = { ley: 0, presupuesto: 0, informe: 0, web: 0, otro: 0 };
    const countFuente = (f) => {
      if (!f) return;
      const t = FUENTE_TIPOS.has(f.tipo) ? f.tipo : 'otro';
      byTipo[t]++;
    };
    for (const a of visActors) {
      if (a.fuente) countFuente(a.fuente);
      for (const ob of a.obs || []) {
        if (ob.li > cur) continue;
        totalObs++;
        if (ob.fuente || ((ob.video || a.video) && ob.t != null)) backedObs++;
        if (ob.fuente) countFuente(ob.fuente);
      }
    }
    for (const r of visRels) {
      if (r.fuente) countFuente(r.fuente);
    }

    // Confidence across visible relations
    const confCounts = { confirmed: 0, unverified: 0, contradicted: 0, corroborated: 0 };
    for (const r of visRels) {
      const st = shownState(r, cur, c);
      confCounts[st] = (confCounts[st] || 0) + 1;
    }

    // Pace per log up to cur
    const pace = [];
    for (let i = 0; i <= cur && i < LG.length; i++) {
      const count = visActors.filter((a) => a.li === i).length;
      pace.push({ li: i, date: LG[i].date || '', title: LG[i].title || '', newActors: count });
    }

    return {
      actors: { total: totalActors, byKind, investigated, uninvestigated },
      money: {
        routes: totalMoney,
        known,
        undisclosed,
        unknown,
        knownPct: totalMoney ? Math.round((known / totalMoney) * 100) : 0,
        undisclosedPct: totalMoney ? Math.round((undisclosed / totalMoney) * 100) : 0,
        unknownPct: totalMoney ? Math.round((unknown / totalMoney) * 100) : 0,
        inflows: inflowList,
        mainInflow: inflowList[0] || null
      },
      questions: { open: openQs.length, answered: answeredQs.length, oldestOpenDate },
      sources: {
        totalObs,
        backedObs,
        backedPct: totalObs ? Math.round((backedObs / totalObs) * 100) : 0,
        byTipo
      },
      confidence: confCounts,
      coverage: { orphanNoSummary },
      pace
    };
  }

  function activity(model) {
    const acts = (model && model.acts) || [];
    return [...acts].reverse();
  }

  function toCSV(rows, columns) {
    const cols = (columns || []).map((c) => (typeof c === 'string' ? { key: c, label: c, numeric: false } : c));
    const cell = (val, numeric) => {
      let v = val == null ? '' : Array.isArray(val) ? val.join('; ') : String(val);
      if (!numeric && /^[=+\-@]/.test(v)) v = "'" + v;
      if (/[",\r\n]/.test(v)) v = '"' + v.replace(/"/g, '""') + '"';
      return v;
    };
    const header = cols.map((c) => cell(c.label != null ? c.label : c.key, false)).join(',');
    const lines = (rows || []).map((r) => cols.map((c) => cell(r[c.key], Boolean(c.numeric))).join(','));
    return '\uFEFF' + [header, ...lines].join('\r\n');
  }

  function syntheticLogs(n) {
    const total = Math.max(1, Math.min(2000, Number(n) || 50));
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const numLogs = total >= 60 ? 60 : Math.max(3, Math.ceil(total / 8));
    const kinds = ['servicio-publico', 'servicio-publico', 'ong', 'empresa', 'persona', 'cargo'];
    const logs = [];
    const startMs = Date.UTC(2026, 0, 1);

    for (let i = 0; i < numLogs; i++) {
      const d = new Date(startMs + i * 5 * 864e5);
      const iso = d.toISOString().slice(0, 10);
      logs.push({
        schema: SCHEMA,
        id: 'demo-' + String(i + 1).padStart(3, '0'),
        date: iso,
        video: '',
        title: 'Registro sintético #' + (i + 1),
        actors: [],
        relations: [],
        questions: [],
        resolves: [],
        patches: []
      });
    }

    const placedIds = [];
    for (let i = 0; i < total; i++) {
      const li = Math.min(numLogs - 1, Math.floor((i * numLogs) / total));
      const id = 'act-' + String(i + 1).padStart(4, '0');
      const kind = i === 0 ? 'servicio-publico' : kinds[Math.floor(rnd() * kinds.length)];
      let home = 0;
      if (i > 0 && kind !== 'persona' && rnd() < 0.78) {
        const candidates = placedIds.filter((p) => p.kind !== 'persona');
        if (candidates.length) home = candidates[Math.floor(rnd() * candidates.length)].id;
      }
      const actor = {
        id,
        name: 'Actor ' + (i + 1),
        kind,
        home,
        note: rnd() < 0.4 ? 'Nota sintética de prueba' : undefined,
        tags: rnd() < 0.3 ? ['sintetico', kind] : undefined
      };
      logs[li].actors.push(actor);
      placedIds.push({ id, kind, li });

      if (i > 0 && rnd() < 0.85) {
        const target = placedIds[Math.floor(rnd() * (placedIds.length - 1))];
        const relLi = Math.max(li, target.li);
        const isMoney = rnd() < 0.45;
        logs[relLi].relations.push(
          isMoney
            ? { from: target.id, to: id, type: 'financia', monto: Math.round(10 + rnd() * 500), moneda: 'M $', anio: 2026 }
            : { from: target.id, to: id, type: rnd() < 0.5 ? 'vinculo' : 'regula' }
        );
      }
      if (i > 2 && rnd() < 0.25) {
        const target = placedIds[Math.floor(rnd() * (placedIds.length - 1))];
        const relLi = Math.max(li, target.li);
        logs[relLi].relations.push({ from: id, to: target.id, type: 'fiscaliza' });
      }
    }

    return logs;
  }

  return {
    SCHEMA,
    CONFIG,
    DEFAULT_SITE,
    DEFAULT_KINDS,
    DEFAULT_PALETTE,
    BASE_INTERVIEW_QUESTIONS,
    mergeConfig,
    hash,
    clamp,
    colName,
    coord,
    safeUrl,
    ytId,
    escHtml,
    normText,
    parseYear,
    isValidIsoDate,
    isActorVisible,
    isActorEnded,
    isRelVisible,
    isRelEnded,
    parseHash,
    buildHash,
    migrate,
    relKey,
    relBaseKey,
    stateAt,
    corroboration,
    shownState,
    tagsAt,
    moneyCategories,
    activeMoney,
    mergeLogs,
    layout,
    validate,
    buildIndex,
    search,
    traceMoney,
    interviewGuide,
    summary,
    activity,
    toCSV,
    syntheticLogs
  };
});
