/*
 * Avisos meteorológicos do IPMA (dados abertos: https://api.ipma.pt/open-data/forecast/warnings/warnings_www.json).
 * Cada aviso: { idAreaAviso, awarenessTypeName, awarenessLevelID (green|yellow|orange|red), startTime, endTime, text },
 * com as horas em UTC, sem fuso ("2026-12-31T09:00:00"), como diz a documentação do IPMA. Mostram-se na hora legal
 * da área (continente e Madeira: Europe/Lisbon; Açores: Atlantic/Azores).
 * Script "clássico" partilhado pela app (🆘 Emergência e Painel) e pelos lembretes: define globalThis.IPMA.
 * Testado em tests/ipma.test.mjs.
 */
(function (root) {
  const URL = 'https://api.ipma.pt/open-data/forecast/warnings/warnings_www.json';

  /** Áreas de aviso: distritos do continente, Madeira e Açores. */
  const AREAS = [
    ['AVR', 'Aveiro'], ['BJA', 'Beja'], ['BRG', 'Braga'], ['BGC', 'Bragança'], ['CBO', 'Castelo Branco'], ['CBR', 'Coimbra'],
    ['EVR', 'Évora'], ['FAR', 'Faro'], ['GDA', 'Guarda'], ['LRA', 'Leiria'], ['LSB', 'Lisboa'], ['PTG', 'Portalegre'],
    ['PTO', 'Porto'], ['STM', 'Santarém'], ['STB', 'Setúbal'], ['VCT', 'Viana do Castelo'], ['VRL', 'Vila Real'], ['VIS', 'Viseu'],
    ['MCN', 'Madeira — costa norte'], ['MCS', 'Madeira — costa sul'], ['MRM', 'Madeira — regiões montanhosas'], ['MPS', 'Porto Santo'],
    ['AOC', 'Açores — grupo ocidental'], ['ACE', 'Açores — grupo central'], ['AOR', 'Açores — grupo oriental'],
  ];
  const AREA = Object.fromEntries(AREAS);

  const LEVELS = { yellow: { n: 1, name: 'Amarelo', emoji: '🟡' }, orange: { n: 2, name: 'Laranja', emoji: '🟠' }, red: { n: 3, name: 'Vermelho', emoji: '🔴' } };
  /** Tipo de aviso → emoji e o risco de 🛡️ Autoproteção com o que fazer (js/autoprotecao.js). */
  const TYPES = {
    Vento: { emoji: '💨', risk: 'tempestade' },
    'Precipitação': { emoji: '🌧️', risk: 'cheia' },
    Trovoada: { emoji: '⛈️', risk: 'tempestade' },
    'Agitação Marítima': { emoji: '🌊', risk: 'tempestade' },
    'Tempo Quente': { emoji: '🌡️', risk: 'calor' },
    'Tempo Frio': { emoji: '🥶', risk: null },
    Neve: { emoji: '❄️', risk: null },
    Nevoeiro: { emoji: '🌫️', risk: null },
  };

  const ms = (iso) => Date.parse(`${String(iso).slice(0, 19)}Z`); // as horas do IPMA vêm em UTC
  const tzOf = (area) => (/^A(OC|CE|OR)$/.test(area) ? 'Atlantic/Azores' : 'Europe/Lisbon');

  /** Os avisos (amarelo ou mais) de uma área que ainda não acabaram, por ordem de início. Cada um com `active` (já começou). */
  function current(list = [], area, nowMs = Date.now()) {
    return list.filter((w) => w && w.idAreaAviso === area && LEVELS[w.awarenessLevelID] && ms(w.endTime) > nowMs)
      .map((w) => ({
        type: w.awarenessTypeName, level: w.awarenessLevelID, start: w.startTime, end: w.endTime, text: String(w.text || '').trim(),
        active: ms(w.startTime) <= nowMs, ...(TYPES[w.awarenessTypeName] || { emoji: '⚠️', risk: null }), levelInfo: LEVELS[w.awarenessLevelID],
      }))
      .sort((a, b) => ms(a.start) - ms(b.start) || LEVELS[b.level].n - LEVELS[a.level].n);
  }

  /** O nível mais alto de uma lista (para a cor do quadro), ou null. */
  const top = (list = []) => list.reduce((m, w) => (!m || LEVELS[w.level].n > LEVELS[m].n ? w.level : m), null);

  /** Data e hora legal de um instante numa área: { day: 'AAAA-MM-DD', hm: 'HH:MM' }. */
  function local(isoUtc, area) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: tzOf(area), year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(typeof isoUtc === 'number' ? isoUtc : ms(isoUtc))).map((x) => [x.type, x.value]));
    return { day: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` };
  }

  /** "hoje às 09:00", "amanhã às 06:00", "quinta, 1/1 às 06:00", na hora legal da área. */
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const dayNum = (day) => Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10)) / 86400000;
  function when(isoUtc, area, nowMs = Date.now()) {
    const t = local(isoUtc, area);
    const diff = dayNum(t.day) - dayNum(local(nowMs, area).day);
    if (diff === 0) return `hoje às ${t.hm}`;
    if (diff === 1) return `amanhã às ${t.hm}`;
    const d = new Date(dayNum(t.day) * 86400000);
    return `${DIAS[d.getUTCDay()]}, ${d.getUTCDate()}/${d.getUTCMonth() + 1} às ${t.hm}`;
  }

  root.IPMA = { URL, AREAS, AREA, LEVELS, TYPES, current, top, when, local, ms };
})(globalThis);
