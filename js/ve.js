/*
 * 🔌 Carro eléctrico: carregamentos registados pela leitura do contador (ex.: no escritório da Maia ou na sede em
 * Lisboa). Ao chegar regista-se o que o contador marca, ao acabar outra vez, e o portal faz as contas.
 * O local descobre-se pela localização do telemóvel (o local guardado mais perto, dentro do raio).
 * Colecção (só pais): ve — locais { id, kind: 'local', name, lat, lng, radius, price, meter } e
 * carregamentos { id, kind: 'carga', place, start, meterStart, end, meterEnd, kwh, cost, km, notes, by }.
 * Script "clássico": define globalThis.VE. Testado em tests/ve.test.mjs.
 */
(function (root) {
  const r1 = (n) => Math.round(n * 10) / 10;
  const r2 = (n) => Math.round(n * 100) / 100;
  /** "12.345,6" / "12345.6" / "12 345,6" → número (leituras do contador e preços). */
  function num(v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    let s = String(v ?? '').replace(/\s/g, '').replace(/kwh|€/gi, '');
    if (!s) return null;
    if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  /** Distância em metros entre dois pontos (fórmula de haversine). */
  function distance(a, b) {
    const R = 6371000;
    const rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  const DEFAULT_RADIUS = 300; // metros: um parque de estacionamento grande cabe
  /**
   * O local guardado onde se está: o mais perto dentro do raio (contando com a imprecisão do GPS), ou null.
   * @returns {{ place, meters } | null}
   */
  function detect(places = [], pos) {
    if (!pos || !Number.isFinite(pos.lat) || !Number.isFinite(pos.lng)) return null;
    const near = places.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng))
      .map((p) => ({ place: p, meters: Math.round(distance(pos, p)) }))
      .filter((x) => x.meters <= (Number(x.place.radius) || DEFAULT_RADIUS) + Math.min(Number(pos.accuracy) || 0, 500))
      .sort((a, b) => a.meters - b.meters);
    return near[0] || null;
  }

  const BIG = 200; // kWh: mais do que a bateria de um carro; pode ser engano, ou carregamentos por registar
  /**
   * Fecha um carregamento: kWh = leitura final − inicial; custo = kWh × preço do local (se houver).
   * Uma diferença enorme não se recusa: vem com `confirm` até a pessoa confirmar (`sure`).
   */
  function finish(session, meterEnd, place = {}, sure = false) {
    const a = num(session.meterStart);
    const b = num(meterEnd);
    if (a == null || b == null) return { error: 'Falta a leitura do contador.' };
    const pt = (n) => String(n).replace('.', ',');
    if (b < a) return { error: `A leitura final (${pt(b)}) é menor do que a inicial (${pt(a)}). Confirmem o contador.` };
    const kwh = r2(b - a);
    if (kwh > BIG && !sure) return { confirm: true, error: `São ${pt(kwh)} kWh (de ${pt(a)} para ${pt(b)}), muito para um só carregamento. Se estiver certo, toquem outra vez em Guardar.` };
    const price = num(place.price);
    return { meterEnd: b, kwh, cost: price ? r2(kwh * price) : null };
  }

  const charges = (items = []) => items.filter((x) => x.kind === 'carga');
  const placesOf = (items = []) => items.filter((x) => x.kind === 'local');
  /** O carregamento a decorrer (começado e sem fim), se houver. */
  const active = (items = []) => charges(items).filter((c) => !c.end).sort((a, b) => String(b.start).localeCompare(String(a.start)))[0] || null;

  /** Resumo de um mês (AAAA-MM): total e por local (kWh, custo, carregamentos, km se registados). */
  function month(items = [], m) {
    const done = charges(items).filter((c) => c.end && c.kwh != null && String(c.start).startsWith(m));
    const byPlace = {};
    done.forEach((c) => {
      const o = (byPlace[c.place] ||= { kwh: 0, cost: 0, n: 0 });
      o.kwh += Number(c.kwh) || 0; o.cost += Number(c.cost) || 0; o.n += 1;
    });
    Object.values(byPlace).forEach((o) => { o.kwh = r1(o.kwh); o.cost = r2(o.cost); });
    const kwh = r1(done.reduce((n, c) => n + (Number(c.kwh) || 0), 0));
    const cost = r2(done.reduce((n, c) => n + (Number(c.cost) || 0), 0));
    // Consumo: entre a primeira e a última leitura de km do mês (se houver pelo menos duas).
    const kms = done.map((c) => num(c.km)).filter((x) => x != null).sort((a, b) => a - b);
    const km = kms.length >= 2 ? kms.at(-1) - kms[0] : null;
    return { month: m, kwh, cost, n: done.length, byPlace, km, per100: km ? r1((kwh / km) * 100) : null };
  }

  /** Duração "2 h 15 min" entre dois instantes ISO. */
  function duration(a, b) {
    const min = Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 60000));
    const h = Math.floor(min / 60);
    return h ? `${h} h${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`;
  }

  /** Texto do mês para enviar (ex.: à empresa): uma linha por carregamento e os totais por local. */
  function monthText(items = [], m, nameOf = (id) => id) {
    const s = month(items, m);
    const lines = charges(items).filter((c) => c.end && String(c.start).startsWith(m)).sort((a, b) => a.start.localeCompare(b.start))
      .map((c) => `${c.start.slice(8, 10)}/${c.start.slice(5, 7)} · ${nameOf(c.place)} · ${String(c.meterStart).replace('.', ',')} → ${String(c.meterEnd).replace('.', ',')} = ${String(c.kwh).replace('.', ',')} kWh${c.cost ? ` · ${c.cost.toFixed(2).replace('.', ',')} €` : ''}`);
    const totals = Object.entries(s.byPlace).map(([id, o]) => `${nameOf(id)}: ${String(o.kwh).replace('.', ',')} kWh em ${o.n} carregamento${o.n === 1 ? '' : 's'}${o.cost ? ` (${o.cost.toFixed(2).replace('.', ',')} €)` : ''}`);
    return [`Carregamentos do carro eléctrico — ${m.slice(5, 7)}/${m.slice(0, 4)}`, ...lines, '', ...totals, `Total: ${String(s.kwh).replace('.', ',')} kWh`].join('\n');
  }

  root.VE = { num, distance, detect, finish, charges, placesOf, active, month, duration, monthText, DEFAULT_RADIUS };
})(globalThis);
