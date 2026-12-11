/* EduAtlas · MIT License · Copyright (c) 2026 Ricky Gárate */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AtlasExample = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const A = (id, name, kind, home, note, confidence) => ({
    id, name, kind, home, note, confidence, t: 60
  });

  const EX = {
    actors: [
      {
        ...A('mineduc', 'Ministerio de Educación', 'servicio-publico', 0, 'Cabeza del sistema educativo'),
        resumen: 'Organismo que dirige la política educativa del reino.',
        funcion: 'Define el currículo, reparte los recursos y coordina a las subsecretarías y servicios.',
        puede: ['Dictar normas técnicas', 'Asignar presupuesto a los servicios'],
        no_puede: ['Contratar profesores de colegios locales'],
        observaciones: [
          { fecha: '2026-12-01', texto: 'Parece tener un papel central en la organización del sistema.', t: 120 }
        ]
      },
      A('ministra', 'Ministra de Educación', 'cargo', 'mineduc'),
      A('subparv', 'Subsecretaría de Párvulos', 'servicio-publico', 'mineduc'),
      A('subesc', 'Subsecretaría Escolar', 'servicio-publico', 'mineduc'),
      A('superint', 'Superintendencia', 'servicio-publico', 'mineduc', 'Fiscaliza a los sostenedores'),
      A('seremi', 'SEREMI Norte', 'servicio-publico', 'mineduc'),
      A('jardines', 'Servicio de Jardines', 'servicio-publico', 'subparv', 'Jardines infantiles públicos'),
      A('becas', 'Agencia de Becas', 'servicio-publico', 'subesc'),
      { ...A('slepn', 'SLEP Norte', 'servicio-publico', 'subesc'), funcion: 'Administra los colegios públicos del territorio norte.' },
      A('sleps', 'SLEP Sur', 'servicio-publico', 'subesc'),
      A('cole-a', 'Colegio Aurora', 'servicio-publico', 'slepn'),
      A('cole-b', 'Colegio Brisa', 'servicio-publico', 'slepn'),
      A('cole-c', 'Colegio Cima', 'servicio-publico', 'sleps'),
      A('tesoro', 'Tesoro Público', 'servicio-publico', 0, 'Caja fiscal del reino'),
      A('gobreg', 'Gobierno Regional Norte', 'servicio-publico', 0),
      A('unesco', 'Organismo Internacional de Educación', 'servicio-publico', 0, 'Sin territorio definido'),
      A('faro', 'Fundación Faro', 'ong', 0, 'Programas de lectura'),
      A('pizarra', 'Editorial Pizarra', 'empresa', 0, 'Textos escolares'),
      A('alt', 'Educación alternativa', 'educacion-alternativa', 0, 'No sé dónde ubicarla todavía', 'unverified'),
      A('docente', 'Docente de básica', 'persona', 0, 'Arquetipo, sin nombre'),
      A('apoderada', 'Apoderada', 'persona', 0, 'Representa a las familias'),
      { id: 'ley15', name: 'Ley de Aurelia 2015', kind: 'norma', year: 2015, note: 'Creó los servicios locales' },
      { id: 'ley11', name: 'Ley de Calidad 2011', kind: 'norma', year: 2011, note: 'Creó la Superintendencia y reguló a los colegios' },
      { id: 'ley08', name: 'Ley de Financiamiento 2008', kind: 'norma', year: 2008, note: 'Define cómo se paga a los sostenedores' }
    ],
    relations: [
      { from: 'tesoro', to: 'mineduc', type: 'financia', monto: 2400, moneda: 'M A$', anio: 2025 },
      { from: 'mineduc', to: 'jardines', type: 'financia', monto: 310, moneda: 'M A$', anio: 2025 },
      { from: 'mineduc', to: 'becas', type: 'financia', monto: 45, moneda: 'M A$', anio: 2025 },
      { from: 'subesc', to: 'slepn', type: 'financia', monto: 520, moneda: 'M A$', anio: 2025 },
      { from: 'subesc', to: 'sleps', type: 'financia', monto: 380, moneda: 'M A$', anio: 2025 },
      { from: 'slepn', to: 'cole-a', type: 'financia', amount: 'medio' },
      { from: 'slepn', to: 'cole-b', type: 'financia', amount: 'medio' },
      { from: 'sleps', to: 'cole-c', type: 'financia', amount: 'medio' },
      { from: 'slepn', to: 'pizarra', type: 'financia', no_revelado: true },
      { from: 'faro', to: 'jardines', type: 'financia', confidence: 'unverified' },
      { from: 'unesco', to: 'faro', type: 'financia', amount: 'fino', confidence: 'unverified' },
      { from: 'superint', to: 'slepn', type: 'fiscaliza' },
      { from: 'superint', to: 'sleps', type: 'fiscaliza' },
      { from: 'mineduc', to: 'pizarra', type: 'regula' },
      { from: 'seremi', to: 'gobreg', type: 'vinculo', detalle: 'depende administrativamente' },
      { from: 'faro', to: 'cole-c', type: 'vinculo', confidence: 'unverified' },
      { from: 'unesco', to: 'mineduc', type: 'vinculo' },
      { from: 'ley15', to: 'slepn', type: 'crea' },
      { from: 'ley15', to: 'sleps', type: 'crea' },
      { from: 'ley11', to: 'superint', type: 'crea' },
      { from: 'ley11', to: 'cole-a', type: 'regula' },
      { from: 'ley11', to: 'cole-b', type: 'regula' },
      { from: 'ley11', to: 'cole-c', type: 'regula' },
      { from: 'ley08', to: 'subesc', type: 'financia' },
      { from: 'cole-a', to: 'docente', type: 'financia', amount: 'fino' },
      { from: 'apoderada', to: 'cole-b', type: 'financia', amount: 'fino' },
      { from: 'docente', to: 'slepn', type: 'vinculo' }
    ],
    questions: [
      { id: 'q1', about: 'faro', text: '¿Cómo se financia la fundación?' },
      { id: 'q2', about: 'sleps', text: '¿Por qué el SLEP Sur recibe menos?' }
    ]
  };

  const EXS = (() => {
    const G = [
      { d: '2026-12-01', t: 'Primer acercamiento: el Ministerio y su dinero', ids: ['mineduc', 'ministra', 'tesoro', 'subesc', 'ley08', 'unesco'] },
      { d: '2026-12-08', t: 'Los servicios y los colegios', ids: ['subparv', 'jardines', 'becas', 'slepn', 'sleps', 'cole-a', 'cole-b', 'cole-c', 'superint', 'ley15', 'ley11'] },
      { d: '2026-12-15', t: 'Fundaciones, editoriales y personas', ids: ['seremi', 'gobreg', 'faro', 'pizarra', 'alt', 'docente', 'apoderada'] }
    ];
    const li = {};
    G.forEach((g, i) => g.ids.forEach((id) => { li[id] = i; }));
    const out = G.map((g, i) => ({
      schema: 1,
      id: 'ejemplo-' + (i + 1),
      date: g.d,
      video: '',
      title: g.t,
      actors: EX.actors.filter((a) => li[a.id] === i),
      relations: EX.relations.filter((r) => Math.max(li[r.from], li[r.to]) === i),
      questions: EX.questions.filter((q) => li[q.about] === i),
      resolves: [],
      patches: []
    }));
    out[2].resolves = ['q2'];
    out[2].patches = [
      {
        actor: 'mineduc',
        observaciones: [
          { fecha: '2026-12-15', texto: 'Su presupuesto llega casi completo desde el Tesoro Público.', t: 900 }
        ]
      }
    ];
    return out;
  })();

  return { EX, logs: EXS };
});
