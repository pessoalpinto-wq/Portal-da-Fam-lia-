/*
 * 🔌 Carro eléctrico (vista, só pais): ▶️ Começar a carregar (o local vem da localização do telemóvel e a leitura do
 * contador escreve-se à mão), ⏹️ Terminei (a leitura final; o portal faz as contas), locais guardados, resumo do mês
 * e lista de carregamentos. Cálculos em js/ve.js; dados na colecção `ve`.
 */
window.VEVista = function ({ render }) {
  const { esc } = U;
  const { openForm, toast } = UI;
  const { VS } = Views;
  const { card, empty } = Views.h;
  const S = () => Store.state;
  const all = () => S().ve || [];
  const places = () => VE.placesOf(all()).sort((a, b) => String(a.name).localeCompare(String(b.name), 'pt'));
  const place = (id) => all().find((x) => x.id === id && x.kind === 'local');
  const placeName = (id) => place(id)?.name || 'Local apagado';
  const kwhTxt = (n) => `${(Math.round(Number(n || 0) * 10) / 10).toLocaleString('pt-PT', { maximumFractionDigits: 1 })} kWh`;
  const eur = (n) => `${Number(n || 0).toFixed(2).replace('.', ',')} €`;
  const comma = (n) => (n == null || n === '' ? '' : String(n).replace('.', ','));
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const monthName = (m) => `${MESES[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
  /** Agora, na hora do telemóvel ("AAAA-MM-DDTHH:MM"). */
  const nowLocal = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  const hm = (iso) => String(iso || '').slice(11, 16);
  const dm = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '');
  const update = (fn) => Store.update((s) => { s.ve = s.ve || []; fn(s.ve, s); });

  /** Localização do telemóvel (ou null se não deixarem ou não houver GPS). */
  function locate() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve({ error: 'Este aparelho não dá a localização.' }); return; }
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
        (e) => resolve({ error: e.code === 1 ? 'Sem autorização para a localização (podem dá-la nas definições do browser).' : 'Não consegui saber a localização.' }),
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 } // sempre a posição de agora (não a de há pouco, noutro sítio),
      );
    });
  }

  /* ---------- ▶️ Começar ---------- */
  async function startForm() {
    if (VE.active(all())) { stopForm(); return; }
    toast('📍 A ver onde estás…');
    const pos = await locate();
    const here = pos.error ? null : VE.detect(places(), pos);
    const list = places();
    const opts = [...list.map((p) => [p.id, p.name]), ...(pos.error ? [] : [['_new', '＋ Novo local (aqui)']])];
    if (!opts.length) { toast(`${pos.error} Para começar, guardem um local estando lá.`); return; }
    const chosen = here?.place.id || (list.length ? list[0].id : '_new');
    const lastOf = (id) => place(id)?.meter;
    const note = here ? `📍 Estás em <b>${esc(here.place.name)}</b> (a ${here.meters} m).`
      : pos.error ? `📍 ${esc(pos.error)} Escolham o local.`
      : list.length ? '📍 Não reconheci este sítio: escolham o local, ou guardem este como novo (ex.: «Escritório Maia»).'
      : '📍 Primeiro carregamento aqui: dêem um nome a este local (ex.: «Escritório Maia»). Da próxima vez o portal reconhece-o sozinho.';
    openForm({
      title: '▶️ Começar a carregar',
      fields: [
        { name: 'info', type: 'note', html: `<p class="small">${note}</p>` },
        { name: 'place', label: 'Local', type: 'select', options: opts },
        { name: 'newName', label: 'Nome do local novo', placeholder: 'Ex.: Escritório Maia' },
        { name: 'meterStart', label: 'O que marca o contador agora (kWh)', inputmode: 'decimal', required: true, placeholder: lastOf(chosen) != null ? `última leitura: ${comma(lastOf(chosen))}` : 'Ex.: 12345,6' },
        { name: 'notes', label: 'Notas', placeholder: 'Opcional (ex.: lugar 12)' },
      ],
      values: { place: chosen },
      submitLabel: '🔌 Começar',
      onSubmit: (d) => {
        const meter = VE.num(d.meterStart);
        if (meter == null) return { formError: 'Escrevam o que marca o contador, só com números (ex.: 12345,6).' };
        let id = d.place;
        if (id === '_new') {
          const name = d.newName.trim();
          if (!name) return { formError: 'Dêem um nome ao local novo.' };
          id = Store.uid();
          update((ve) => ve.push({ id, kind: 'local', name, lat: pos.lat, lng: pos.lng, radius: VE.DEFAULT_RADIUS, price: '', meter: null }));
        }
        const last = place(id)?.meter;
        update((ve) => ve.push({ id: Store.uid(), kind: 'carga', place: id, start: nowLocal(), meterStart: meter, by: S().currentUser, notes: d.notes.trim() }));
        toast(`🔌 A carregar em ${placeName(id)}. Quando acabar, toquem em ⏹️ Terminei.${last != null && meter < last ? ' (A leitura é menor do que a última: confirmem o contador.)' : ''}`);
      },
    });
    // O nome só aparece para um local novo.
    const dlg = document.getElementById('dialog');
    const sel = dlg?.querySelector('[name=place]');
    const toggle = () => { const f = dlg.querySelector('[name=newName]')?.closest('.field'); if (f) f.hidden = sel.value !== '_new'; };
    if (sel) { sel.addEventListener('change', toggle); toggle(); }
  }

  /* ---------- ⏹️ Terminei ---------- */
  function stopForm() {
    const c = VE.active(all());
    if (!c) { startForm(); return; }
    const p = place(c.place) || {};
    let sure = null; // leitura muito alta que a pessoa já confirmou (segundo toque em Guardar)
    openForm({
      title: '⏹️ Terminei de carregar',
      fields: [
        { name: 'info', type: 'note', html: `<p class="small">Em <b>${esc(placeName(c.place))}</b> desde ${esc(dm(c.start))} às ${esc(hm(c.start))} · contador no início: <b>${esc(comma(c.meterStart))} kWh</b>.</p>` },
        { name: 'meterEnd', label: 'O que marca o contador agora (kWh)', inputmode: 'decimal', required: true },
        { name: 'km', label: 'Quilómetros do carro (opcional)', inputmode: 'numeric', placeholder: 'Para saber o consumo por 100 km' },
      ],
      submitLabel: '✅ Guardar',
      extra: [{ label: 'Cancelar este carregamento', onClick: () => {
        update((ve) => { const i = ve.findIndex((x) => x.id === c.id); if (i >= 0) ve.splice(i, 1); });
        toast('Carregamento cancelado.');
      } }],
      onSubmit: (d) => {
        const r = VE.finish(c, d.meterEnd, p, sure === d.meterEnd);
        if (r.error) { sure = r.confirm ? d.meterEnd : null; return { formError: r.error }; }
        const end = nowLocal();
        update((ve) => {
          const x = ve.find((y) => y.id === c.id);
          if (x) Object.assign(x, { end, meterEnd: r.meterEnd, kwh: r.kwh, cost: r.cost, km: VE.num(d.km) });
          const pl = ve.find((y) => y.id === c.place);
          if (pl) pl.meter = r.meterEnd;
        });
        toast(`✅ ${kwhTxt(r.kwh)} em ${VE.duration(c.start, end)}${r.cost ? ` (${eur(r.cost)})` : ''} · ${placeName(c.place)}`);
      },
    });
  }

  /* ---------- Editar um carregamento ---------- */
  function editCharge(id) {
    const c = all().find((x) => x.id === id);
    if (!c) return;
    let sure = null;
    openForm({
      title: '✎ Carregamento',
      fields: [
        { name: 'place', label: 'Local', type: 'select', options: places().map((p) => [p.id, p.name]) },
        { name: 'start', label: 'Início', type: 'datetime-local', required: true, half: true },
        { name: 'end', label: 'Fim', type: 'datetime-local', half: true },
        { name: 'meterStart', label: 'Contador no início (kWh)', inputmode: 'decimal', required: true, half: true },
        { name: 'meterEnd', label: 'Contador no fim (kWh)', inputmode: 'decimal', half: true },
        { name: 'km', label: 'Quilómetros do carro', inputmode: 'numeric', half: true },
        { name: 'notes', label: 'Notas', half: true },
      ],
      values: { ...c, meterStart: comma(c.meterStart), meterEnd: comma(c.meterEnd), km: c.km ?? '' },
      submitLabel: 'Guardar',
      onDelete: () => update((ve) => { const i = ve.findIndex((x) => x.id === id); if (i >= 0) ve.splice(i, 1); }),
      deleteConfirm: 'Apagar este carregamento?',
      deleteToast: 'Carregamento apagado.',
      onSubmit: (d) => {
        const base = { place: d.place, start: d.start, meterStart: VE.num(d.meterStart), notes: d.notes.trim(), km: VE.num(d.km) };
        if (base.meterStart == null) return { formError: 'Falta a leitura inicial.' };
        let extra = { end: null, meterEnd: null, kwh: null, cost: null };
        if (d.meterEnd !== '' || d.end) {
          const key = `${d.meterStart}|${d.meterEnd}`;
          const r = VE.finish(base, d.meterEnd, place(d.place) || {}, sure === key);
          if (r.error) { sure = r.confirm ? key : null; return { formError: r.error }; }
          extra = { end: d.end || c.end || nowLocal(), meterEnd: r.meterEnd, kwh: r.kwh, cost: r.cost };
        }
        update((ve) => { const x = ve.find((y) => y.id === id); if (x) Object.assign(x, base, extra); });
      },
    });
  }

  /* ---------- Locais ---------- */
  async function newPlaceHere() {
    toast('📍 A ver onde estás…');
    const pos = await locate();
    if (pos.error) { toast(pos.error); return; }
    const here = VE.detect(places(), pos);
    placeForm(null, pos, here ? `Já há um local guardado aqui: ${here.place.name} (a ${here.meters} m).` : '');
  }
  function placeForm(id, pos = null, warn = '') {
    const p = id ? place(id) : null;
    openForm({
      title: p ? `✎ ${p.name}` : '📍 Guardar este local',
      fields: [
        ...(warn ? [{ name: 'info', type: 'note', html: `<p class="small bud-note">⚠️ ${esc(warn)}</p>` }] : []),
        { name: 'name', label: 'Nome', required: true, placeholder: 'Ex.: Escritório Maia, Sede Lisboa, Casa' },
        { name: 'price', label: 'Preço por kWh (€, opcional)', inputmode: 'decimal', half: true, placeholder: 'Vazio = sem custo' },
        { name: 'radius', label: 'Raio para reconhecer (metros)', type: 'number', min: 50, step: 50, half: true },
      ],
      values: p ? { ...p, price: comma(p.price) } : { radius: VE.DEFAULT_RADIUS },
      submitLabel: 'Guardar',
      extra: p ? [{ label: '📍 Passar a ser onde estou', onClick: async () => {
        const here = await locate();
        if (here.error) { toast(here.error); return; }
        update((ve) => { const x = ve.find((y) => y.id === id); if (x) Object.assign(x, { lat: here.lat, lng: here.lng }); });
        toast(`📍 ${p.name}: localização actualizada.`);
      } }] : [],
      onDelete: p ? () => update((ve) => { const i = ve.findIndex((x) => x.id === id); if (i >= 0) ve.splice(i, 1); }) : null,
      deleteConfirm: 'Apagar este local? Os carregamentos feitos lá ficam.',
      deleteToast: 'Local apagado.',
      onSubmit: (d) => {
        const data = { name: d.name.trim(), price: VE.num(d.price) ?? '', radius: Math.max(50, Number(d.radius) || VE.DEFAULT_RADIUS) };
        if (p) update((ve) => { const x = ve.find((y) => y.id === id); if (x) Object.assign(x, data); });
        else update((ve) => ve.push({ id: Store.uid(), kind: 'local', lat: pos.lat, lng: pos.lng, meter: null, ...data }));
        toast(`📍 ${data.name} guardado.`);
      },
    });
  }

  /* ---------- Página ---------- */
  function view() {
    if (!Store.isParent()) return `<div class="page-head"><h1>Carro eléctrico</h1></div>${empty('Só os pais vêem esta página.')}`;
    const items = all();
    const c = VE.active(items);
    const m = VS.veMonth || nowLocal().slice(0, 7);
    const s = VE.month(items, m);
    const now = c ? card('🔌 A carregar', `<p><b>${esc(placeName(c.place))}</b> desde ${esc(dm(c.start))} às ${esc(hm(c.start))} · há ${esc(VE.duration(c.start, nowLocal()))}</p>
        <p class="small muted">Contador no início: ${esc(comma(c.meterStart))} kWh</p>
        <div class="btn-row"><button class="btn primary" data-action="ve-stop">⏹️ Terminei</button></div>`, { cls: 'attention' })
      : card('🔌 Carregar o carro', `<p class="small">Ao chegar, toquem em <b>▶️ Começar</b> e escrevam o que marca o contador; quando acabar, <b>⏹️ Terminei</b> e a leitura final. O portal faz as contas e reconhece o local pela localização.</p>
        <div class="btn-row"><button class="btn primary" data-action="ve-start">▶️ Começar a carregar</button></div>`);
    const prev = m.slice(0, 7);
    const shift = (n) => { const [y, mo] = prev.split('-').map(Number); const t = y * 12 + mo - 1 + n; return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`; };
    const nav = `<div class="bud-nav"><button class="icon-btn" data-action="ve-month" data-id="${shift(-1)}" aria-label="Mês anterior">‹</button><b>${esc(monthName(m))}</b>
      <button class="icon-btn" data-action="ve-month" data-id="${shift(1)}" aria-label="Mês seguinte" ${m >= nowLocal().slice(0, 7) ? 'disabled' : ''}>›</button>
      <span class="spacer"></span>${s.n ? '<button class="btn small" data-action="ve-copy">📋 Copiar o mês</button>' : ''}</div>`;
    const tiles = `<div class="fin-summary pat-stats">
      <div class="fin-tile"><small>Carregado</small><b>${esc(kwhTxt(s.kwh))}</b><small>${s.n} carregamento${s.n === 1 ? '' : 's'}</small></div>
      ${s.cost ? `<div class="fin-tile"><small>Custo</small><b>${esc(eur(s.cost))}</b></div>` : ''}
      ${s.per100 != null ? `<div class="fin-tile"><small>Consumo</small><b>${String(s.per100).replace('.', ',')} kWh/100 km</b><small>${s.km.toLocaleString('pt-PT')} km no mês</small></div>` : ''}
      ${Object.entries(s.byPlace).map(([id, o]) => `<div class="fin-tile"><small>${esc(placeName(id))}</small><b>${esc(kwhTxt(o.kwh))}</b><small>${o.n} carregamento${o.n === 1 ? '' : 's'}${o.cost ? ` · ${esc(eur(o.cost))}` : ''}</small></div>`).join('')}
    </div>`;
    const done = VE.charges(items).filter((x) => x.end && String(x.start).startsWith(m)).sort((a, b) => b.start.localeCompare(a.start));
    const list = card(`🧾 Carregamentos <small class="muted">(${done.length})</small>`, done.length ? `<ul class="tx-list">${done.map((x) => `<li class="tx">
        <button class="tx-main" data-action="ve-edit" data-id="${esc(x.id)}"><span class="tx-desc">${esc(dm(x.start))} · ${esc(placeName(x.place))}</span>
          <small class="muted">${esc(hm(x.start))}–${esc(hm(x.end))} (${esc(VE.duration(x.start, x.end))}) · contador ${esc(comma(x.meterStart))} → ${esc(comma(x.meterEnd))}${x.km ? ` · ${esc(String(x.km))} km` : ''}</small></button>
        <span class="luz-val"><b>${esc(kwhTxt(x.kwh))}</b>${x.cost ? `<small class="muted">${esc(eur(x.cost))}</small>` : ''}</span></li>`).join('')}</ul>` : empty('Sem carregamentos neste mês.'));
    const pl = places();
    const placesCard = card('📍 Locais', `${pl.length ? `<ul class="list">${pl.map((p) => `<li class="item"><button class="item-main" data-action="ve-place" data-id="${esc(p.id)}">
        <b>${esc(p.name)}</b><small class="muted">reconhece num raio de ${p.radius || VE.DEFAULT_RADIUS} m${p.price ? ` · ${esc(comma(p.price))} €/kWh` : ''}${p.meter != null ? ` · última leitura ${esc(comma(p.meter))} kWh` : ''}</small></button></li>`).join('')}</ul>`
        : '<p class="small">Ainda não há locais. Da primeira vez que carregarem num sítio, o portal guarda-o (por exemplo, «Escritório Maia» e «Sede Lisboa»).</p>'}
      <div class="btn-row"><button class="btn small" data-action="ve-place-new">📍 Guardar onde estou</button></div>
      <p class="small muted">A localização só é usada no momento, para escolher o local; não fica guardado o percurso.</p>`);
    return `<div class="page-head"><h1>Carro eléctrico</h1></div>${now}${nav}${tiles}<div class="grid two">${list}${placesCard}</div>`;
  }

  const actions = {
    've-start': startForm,
    've-stop': stopForm,
    've-edit': (el) => editCharge(el.dataset.id),
    've-place': (el) => placeForm(el.dataset.id),
    've-place-new': newPlaceHere,
    've-month': (el) => { VS.veMonth = el.dataset.id; render(); },
    've-copy': async () => {
      const m = VS.veMonth || nowLocal().slice(0, 7);
      try { await navigator.clipboard.writeText(VE.monthText(all(), m, placeName)); toast('📋 Resumo do mês copiado: colem-no num email ou mensagem.'); } catch { toast('Não consegui copiar.'); }
    },
  };

  // Painel: carregamento a decorrer, com o botão para terminar.
  const prevExtra = Views.painelExtra;
  Views.painelExtra = () => {
    const c = Store.isParent() && VE.active(all());
    const mine = c ? card('🔌 A carregar o carro', `<p><b>${esc(placeName(c.place))}</b> desde as ${esc(hm(c.start))} · há ${esc(VE.duration(c.start, nowLocal()))}</p>
      <div class="btn-row"><button class="btn primary small" data-action="ve-stop">⏹️ Terminei</button></div>`, { cls: 'attention' }) : '';
    return mine + (prevExtra ? prevExtra() : '');
  };

  // Secção nova (só pais), antes da Emergência.
  const i = Views.routes.findIndex((r) => r[0] === 'emergencia');
  Views.routes.splice(i < 0 ? Views.routes.length : i, 0, ['ve', '🔌', 'Carro eléctrico', view, 'parent']);

  return { actions };
};
