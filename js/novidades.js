/*
 * 🆕 Novidades: depois de uma actualização do portal, quem o abre vê uma vez o que há de novo, com um botão para
 * começar (ex.: escolher o distrito dos avisos do IPMA). Fica guardado neste aparelho o que cada pessoa já viu.
 * Em Definições, "🆕 Novidades" volta a mostrar as recentes. Parte pura (NEWS, toShow) testada em tests/novidades.test.mjs.
 */
(function (root) {
  /** Mais recentes primeiro. `who`: 'all' | 'parent' | 'remote' (só com conta). `act`: botão para começar. */
  const NEWS = [
    { id: '2026-12-ve', date: '2026-12-30', who: 'parent', title: '🔌 Carro eléctrico',
      text: 'Novo menu para registar os carregamentos do carro: ao chegar escrevem o que marca o contador, quando acaba outra vez, e o portal faz as contas. Reconhece o local (ex.: escritório) pela localização do telemóvel.' },
    { id: '2026-12-ipma', date: '2026-12-30', who: 'all', title: '⚠️ Avisos do IPMA',
      text: 'Em 🆘 Emergência aparecem os avisos meteorológicos do vosso distrito (vento, chuva, agitação marítima, calor…), com o que fazer. Os laranja e vermelhos chegam também por notificação a quem tiver os lembretes ligados.',
      act: 'ipma' },
    { id: '2026-12-autoprotecao', date: '2026-12-30', who: 'all', title: '🛡️ O que fazer em cada emergência',
      text: 'Em 🆘 Emergência → Autoproteção: o que fazer antes, durante e depois de um sismo, incêndio, cheia, tempestade ou onda de calor. E um ❓ Teste de 14 perguntas para fazerem em família.',
      act: 'teste' },
    { id: '2026-12-conta', date: '2026-12-30', who: 'remote', title: '🔑 Mudar a palavra-passe',
      text: 'Em Definições → Conta e partilha podem mudar a palavra-passe e copiar ou partilhar o endereço do portal (para o abrirem também no computador).' },
    { id: '2026-12-pessoas', date: '2026-12-30', who: 'parent', title: '👪 Juntar pessoas à família',
      text: 'Em Definições → A família há agora ＋ Pessoa (por exemplo, uma avó) e, para quem ainda não tem conta, Tirar da família.' },
  ];
  const MAX_AGE = 45; // dias: quem chega mais tarde ao portal não vê novidades antigas

  const dayNum = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000;
  /** Novidades a mostrar: recentes, para esta pessoa e ainda não vistas (`all` = todas as recentes, mesmo já vistas). */
  function toShow(news, seen = [], today, { parent = true, remote = true, all = false } = {}) {
    return news.filter((n) => dayNum(today) - dayNum(n.date) <= MAX_AGE
      && (n.who === 'all' || (n.who === 'parent' && parent) || (n.who === 'remote' && remote))
      && (all || !seen.includes(n.id)));
  }

  root.Novidades = { NEWS, toShow, MAX_AGE };

  if (typeof window === 'undefined') return;

  /* ---------- No browser: a janela ---------- */
  window.NovidadesVista = function ({ render }) {
    const { esc, today } = U;
    const key = () => `portal-novidades-vistas:${(window.Cloud?.info?.().email) || 'local'}`;
    const seen = () => { try { return JSON.parse(localStorage.getItem(key()) || '[]'); } catch (e) { return []; } };
    const markSeen = (ids) => { try { localStorage.setItem(key(), JSON.stringify([...new Set([...seen(), ...ids])].slice(-100))); } catch (e) { /* sem espaço */ } };
    const opts = (all = false) => ({ parent: Store.isParent(), remote: Store.isRemote, all });
    let shown = false;

    // Botões para começar: vão para o sítio certo do portal.
    const ACTS = {
      ipma: () => (Store.state.emergencia || []).some((x) => x.id === 'ipma' && x.area) ? null
        : { label: '📍 Escolher o distrito', go: () => { Views.VS.emgTab = Views.VS.emgTab || 'kit'; location.hash = '#/emergencia'; setTimeout(() => document.querySelector('[data-action=emg-ipma-area]')?.click(), 300); } },
      teste: () => ({ label: '❓ Fazer o teste', go: () => { Views.VS.emgTab = 'teste'; location.hash = '#/emergencia'; render(); } }),
    };

    function open(list) {
      if (!list.length) return;
      markSeen(list.map((n) => n.id));
      const acts = list.map((n) => n.act && ACTS[n.act]?.()).filter(Boolean);
      UI.openForm({
        title: '🆕 Novidades no portal',
        fields: [{ name: 'info', type: 'note', html: `<ul class="news-list">${list.map((n) => `<li><b>${esc(n.title)}</b><p class="small">${esc(n.text)}</p></li>`).join('')}</ul>` }],
        submitLabel: 'Percebido',
        onSubmit: () => {},
        extra: acts.slice(0, 2).map((a) => ({ label: a.label, onClick: () => { setTimeout(a.go, 0); } })),
      });
    }

    function afterRender() {
      if (shown || document.body.classList.contains('gate') || document.getElementById('dialog')?.open) return;
      if (Store.isRemote && Store.syncStatus !== 'ok' && !(Store.state.members || []).length) return; // espera pelos dados
      shown = true;
      // Um pouco depois de abrir, para não tapar o portal enquanto aparece.
      setTimeout(() => { if (!document.getElementById('dialog')?.open) open(root.Novidades.toShow(NEWS, seen(), today(), opts())); }, 800);
    }

    return { afterRender, actions: { 'news-open': () => { const l = root.Novidades.toShow(NEWS, [], today(), opts(true)); if (l.length) open(l); else UI.toast('Sem novidades recentes.'); } } };
  };
})(globalThis);
