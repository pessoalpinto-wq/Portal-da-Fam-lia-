/* Contas, criação/entrada na família e ligação ao Supabase. */
(function () {
  const { esc, $ } = U;
  const cfg = window.PORTAL_CONFIG || {};
  const configured = !!(cfg.supabaseUrl && cfg.supabaseKey && window.supabase?.createClient);
  const MODE_KEY = 'portal-familia-mode';
  const PROFILE_KEY = 'portal-familia-profile';

  let client = null;
  let session = null;
  let profile = null;
  let accounts = [];
  let onReady = () => {};

  const getLS = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const setLS = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignorar */ } };

  const ERRORS = [
    [/Invalid login credentials/i, 'Email ou palavra-passe errados.'],
    [/Email not confirmed/i, 'Falta confirmar o email: abre a mensagem que recebeste e carrega no link.'],
    [/User already registered/i, 'Já existe uma conta com este email. Usa "Entrar".'],
    [/Password should be at least/i, 'A palavra-passe tem de ter pelo menos 6 caracteres.'],
    [/rate limit/i, 'Demasiadas tentativas. Espera uns minutos e tenta outra vez.'],
    [/not authorized|Error sending/i, 'Não foi possível enviar o email de confirmação. Os pais têm de desligar "Confirm email" no Supabase (ver README).'],
    [/Failed to fetch|NetworkError|Load failed/i, 'Sem ligação à internet.'],
  ];
  const friendly = (e) => {
    const msg = e?.message || String(e);
    return (ERRORS.find(([re]) => re.test(msg)) || [null, msg])[1];
  };

  /* ---------- Ecrãs de entrada ---------- */
  function gate(html) {
    document.body.classList.add('gate');
    $('#view').innerHTML = `<div class="gate-wrap"><section class="card gate-card">
      <div class="gate-logo"><img src="icon.svg" alt="" width="56" height="56"><h1>Portal da Família</h1></div>
      ${html}</section></div>`;
  }
  const showError = (msg) => {
    const el = $('#gate-error');
    if (el) { el.textContent = msg; el.hidden = !msg; }
  };
  const busy = (form, on) => form.querySelectorAll('button, input, select').forEach((b) => { b.disabled = on; });

  function loginScreen(mode = 'login', info = '') {
    const signup = mode === 'signup';
    gate(`<p class="muted">${signup ? 'Cria a tua conta. Cada pessoa da família tem a sua.' : 'Entra com a tua conta para ver o portal da família.'}</p>
      ${info ? `<p class="notice">${esc(info)}</p>` : ''}
      <form id="auth-form" class="gate-form">
        <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
        <label class="field"><span>Palavra-passe</span><input name="password" type="password" minlength="6"
          autocomplete="${signup ? 'new-password' : 'current-password'}" required></label>
        <p id="gate-error" class="error" hidden></p>
        <button class="btn primary block">${signup ? 'Criar conta' : 'Entrar'}</button>
      </form>
      <p class="gate-switch">${signup ? 'Já tens conta?' : 'Ainda não tens conta?'}
        <button class="linkish" id="auth-switch">${signup ? 'Entrar' : 'Criar conta'}</button></p>
      <hr><button class="linkish muted" id="use-local">Continuar sem conta (dados só neste dispositivo)</button>`);
    $('#auth-switch').addEventListener('click', () => loginScreen(signup ? 'login' : 'signup'));
    $('#use-local').addEventListener('click', () => { setLS(MODE_KEY, 'local'); startLocal(); });
    const form = $('#auth-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      showError('');
      const email = form.email.value.trim();
      const password = form.password.value;
      busy(form, true);
      try {
        // Contas novas são criadas já confirmadas pela função "register" (sem email de confirmação).
        if (signup) await register(email, password);
        const res = await client.auth.signInWithPassword({ email, password });
        if (res.error) throw res.error;
        session = res.data.session;
        setLS(MODE_KEY, null);
        await afterLogin();
      } catch (err) {
        showError(friendly(err));
        busy(form, false);
      }
    });
  }

  async function register(email, password) {
    const { error } = await client.functions.invoke('register', { body: { email, password } });
    if (!error) return;
    let msg = error.message;
    try { msg = (await error.context.json()).error || msg; } catch (e) { /* resposta sem JSON */ }
    throw new Error(msg);
  }

  // Família nova: as pessoas escrevem-se aqui (não se leva a família de exemplo deste aparelho).
  const ROLES = [['pai', 'Pai'], ['mae', 'Mãe'], ['filha', 'Filha'], ['filho', 'Filho'], ['outro', 'Outro']];
  const ROLE_EMOJI = { pai: '👨', mae: '👩', filha: '👧', filho: '👦', outro: '🙂' };
  const COLORS = ['#3b82f6', '#ec4899', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#0ea5e9', '#84cc16'];
  const famRow = (i, role = 'filha') => `<div class="fam-row">
      <input name="fn" placeholder="${i ? 'Nome' : 'O teu nome'}" autocomplete="off" aria-label="Nome">
      <select name="fr" aria-label="Papel">${ROLES.map(([v, l]) => `<option value="${v}" ${v === role ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label class="fam-me"><input type="radio" name="me" ${i ? '' : 'checked'}> sou eu</label></div>`;

  function onboardingScreen() {
    const local = Store.localSnapshot();
    // Neste aparelho só há a família de exemplo: começam do zero, com as pessoas que escreverem.
    const fresh = !!local.example;
    const parents = local.members.filter((m) => ['pai', 'mae'].includes(m.role));
    const candidates = parents.length ? parents : local.members;
    gate(`<p>Olá! Falta ligar esta conta à vossa família.</p>
      <div class="gate-options">
        <details class="gate-opt" open><summary><b>👋 Tenho um código de convite</b></summary>
          <form id="join-form" class="gate-form">
            <label class="field"><span>Código (pede-o ao pai ou à mãe)</span>
              <input name="code" required autocomplete="off" placeholder="Ex.: 3F9A2C1B" class="code-input"></label>
            <div id="join-members"></div>
            <button class="btn primary block" id="join-next">Continuar</button>
          </form></details>
        <details class="gate-opt"><summary><b>🏠 Sou pai/mãe e quero criar a família</b></summary>
          <form id="create-form" class="gate-form">
            <label class="field"><span>Nome da família</span><input name="name" value="Família" required></label>
            ${fresh ? `<fieldset class="field fam-people"><legend>Quem é a família?</legend>
              <div id="fam-rows">${famRow(0, 'pai')}${famRow(1, 'mae')}${famRow(2)}${famRow(3)}</div>
              <button type="button" class="btn small" id="fam-add">＋ Mais uma pessoa</button>
              <p class="small muted">Linhas sem nome não contam. Datas de nascimento, cores e mais pessoas: depois, em Definições.
                Cada pessoa entra com o seu telemóvel e um código de convite: o dos <b>pais</b> dá acesso a tudo (também a um filho maior de idade, se quiserem); o dos <b>filhos</b> pede aprovação para pontos e não mostra as finanças.</p></fieldset>`
            : `<label class="field"><span>Quem és tu?</span><select name="member">
              ${candidates.map((m) => `<option value="${esc(m.id)}">${esc(m.emoji)} ${esc(m.name)}</option>`).join('')}</select></label>
            <label class="check-line"><input type="checkbox" name="bring" checked>
              <span>Levar os dados que já estão neste dispositivo (${local.tasks.length} tarefas, ${local.events.length} compromissos, horários…)</span></label>
            <p class="small muted">Se desmarcares, começam só com os membros da família e as recompensas.
              Depois podes mudar nomes e aniversários em Definições.</p>`}
            <button class="btn primary block">Criar a família</button>
          </form></details>
      </div>
      <p id="gate-error" class="error" hidden></p>
      <hr><button class="linkish muted" id="sign-out">Terminar sessão (${esc(session.user.email)})</button>`);
    $('#sign-out').addEventListener('click', signOut);

    const join = $('#join-form');
    let preview = null;
    join.addEventListener('submit', async (e) => {
      e.preventDefault();
      showError('');
      const code = join.code.value.trim();
      const chosen = join.querySelector('input[name=member]:checked');
      busy(join, true);
      try {
        if (!preview || !chosen) {
          const { data, error } = await client.rpc('preview_family', { p_code: code });
          if (error) throw error;
          if (!data) throw new Error('Código não encontrado. Confirma se está bem escrito.');
          preview = data;
          $('#join-members').innerHTML = `<p>Família <b>${esc(data.family)}</b>. Quem és tu?</p>
            <div class="chip-checks">${data.members.map((m) => `<label class="chip-check">
              <input type="radio" name="member" value="${esc(m.id)}" ${m.taken ? 'disabled' : ''}>
              <span>${esc(m.emoji || '🙂')} ${esc(m.name)}${m.taken ? ' (já tem conta)' : ''}</span></label>`).join('')}</div>`;
          $('#join-next').textContent = 'Entrar na família';
          busy(join, false);
          return;
        }
        const { error } = await client.rpc('join_family', { p_code: code, p_member_id: chosen.value });
        if (error) throw error;
        await afterLogin();
      } catch (err) {
        showError(friendly(err));
        busy(join, false);
      }
    });
    join.code.addEventListener('input', () => { preview = null; $('#join-members').innerHTML = ''; $('#join-next').textContent = 'Continuar'; });

    const create = $('#create-form');
    $('#fam-add')?.addEventListener('click', () => {
      const rows = $('#fam-rows');
      rows.insertAdjacentHTML('beforeend', famRow(rows.children.length));
      rows.lastElementChild.querySelector('input').focus();
    });
    /** Família nova: as pessoas escritas no formulário (e quem está a criar). */
    function people() {
      const rows = [...create.querySelectorAll('.fam-row')].map((r) => ({
        name: r.querySelector('[name=fn]').value.trim(), role: r.querySelector('[name=fr]').value, me: r.querySelector('[name=me]').checked,
      })).filter((r) => r.name);
      if (!rows.length) throw new Error('Escreve pelo menos o teu nome.');
      const meAt = rows.findIndex((r) => r.me);
      if (meAt < 0) throw new Error('Marca "sou eu" ao lado do teu nome.');
      const members = rows.map((r, i) => ({ id: Store.uid(), name: r.name.slice(0, 40), role: r.role, emoji: ROLE_EMOJI[r.role], color: COLORS[i % COLORS.length], birthday: '', points: 0 }));
      return { members, me: members[meAt].id };
    }
    create.addEventListener('submit', async (e) => {
      e.preventDefault();
      showError('');
      let src;
      let me;
      try {
        if (fresh) { const p = people(); src = { members: p.members, rewards: local.rewards }; me = p.me; } else {
          src = create.bring.checked ? local : { members: local.members.map((m) => ({ ...m, points: 0 })), rewards: local.rewards, contacts: local.contacts };
          me = create.member.value;
        }
      } catch (err) { showError(err.message); return; }
      busy(create, true);
      try {
        const { error } = await client.rpc('create_family', {
          p_name: create.name.value.trim(), p_member_id: me, p_items: Store.toItems(src),
        });
        if (error) throw error;
        await afterLogin();
      } catch (err) {
        showError(friendly(err));
        busy(create, false);
      }
    });
  }

  /* ---------- Fluxo ---------- */
  function startLocal() {
    document.body.classList.remove('gate');
    onReady();
  }

  async function afterLogin() {
    let data = null;
    try {
      const res = await client.from('profiles').select('family_id, member_id, role').eq('user_id', session.user.id).maybeSingle();
      if (res.error) throw res.error;
      data = res.data;
      setLS(PROFILE_KEY, data ? JSON.stringify({ ...data, user_id: session.user.id }) : null);
    } catch (err) {
      // Sem internet: usa o perfil guardado para abrir com os dados em cache.
      const cached = JSON.parse(getLS(PROFILE_KEY) || 'null');
      if (cached && cached.user_id === session.user.id) data = cached;
      else { gate(`<p class="error">${esc(friendly(err))}</p><button class="btn primary" onclick="location.reload()">Tentar outra vez</button>`); return; }
    }
    if (!data) { onboardingScreen(); return; }
    profile = data;
    document.body.classList.remove('gate');
    await Store.connect({ client, familyId: data.family_id, memberId: data.member_id, role: data.role });
    onReady();
    loadAccounts();
  }

  async function loadAccounts() {
    const { data } = await client.from('profiles').select('member_id, role').eq('family_id', profile.family_id);
    accounts = data || [];
  }

  /**
   * Mudar a palavra-passe: primeiro confirma a actual (quem pega num telemóvel com a sessão aberta não a muda),
   * depois grava a nova. A sessão continua aberta neste aparelho.
   */
  async function changePassword(current, next) {
    const email = session?.user?.email;
    if (!client || !email) throw new Error('Entra com a tua conta primeiro.');
    if (String(next).length < 6) throw new Error('A palavra-passe nova tem de ter pelo menos 6 caracteres.');
    const { error: wrong } = await client.auth.signInWithPassword({ email, password: current });
    if (wrong) throw new Error(/Invalid login credentials/i.test(wrong.message) ? 'A palavra-passe actual não está certa.' : friendly(wrong));
    const { error } = await client.auth.updateUser({ password: next });
    if (error) throw new Error(/different from the old/i.test(error.message) ? 'A palavra-passe nova tem de ser diferente da actual.' : friendly(error));
  }

  async function signOut() {
    // Deixa de enviar lembretes para este aparelho (pode passar a ser usado por outra pessoa).
    try { await window.Notify?.disable(); } catch (e) { /* ignorar */ }
    try { await client?.auth.signOut(); } catch (e) { /* ignorar */ }
    setLS(PROFILE_KEY, null);
    location.reload();
  }

  async function boot(ready) {
    onReady = ready;
    if (!configured) { startLocal(); return; }
    client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
    const { data } = await client.auth.getSession();
    session = data.session;
    if (session) { await afterLogin(); return; }
    if (getLS(MODE_KEY) === 'local') { startLocal(); return; }
    loginScreen();
  }

  async function inviteCodes() {
    if (!client || !profile) return null;
    const { data } = await client.from('family_invites').select('parent_code, child_code').eq('family_id', profile.family_id).maybeSingle();
    return data;
  }

  /** Que pessoas da família já têm conta (ids). Null sem nuvem ou sem ligação. */
  async function membersWithAccount() {
    const codes = await inviteCodes();
    if (!codes?.parent_code) return null;
    const { data, error } = await client.rpc('preview_family', { p_code: codes.parent_code });
    if (error || !data) return null;
    return new Set((data.members || []).filter((m) => m.taken).map((m) => m.id));
  }

  window.Cloud = {
    configured,
    boot,
    signOut,
    changePassword,
    inviteCodes,
    membersWithAccount,
    /** Sai do modo "só neste dispositivo" e mostra o ecrã de entrada. */
    goToLogin() { setLS(MODE_KEY, null); loginScreen(); },
    info: () => ({ email: session?.user?.email, accounts, role: profile?.role }),
    /** Cliente Supabase e perfil actual (null em modo local). */
    ctx: () => (client && profile ? { client, profile, user: session?.user } : null),
  };
})();
