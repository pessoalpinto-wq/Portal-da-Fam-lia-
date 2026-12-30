/*
 * 🆘 Emergência → 🛡️ Autoproteção e ❓ Teste: o que fazer antes, durante e depois de cada risco (segundo as
 * recomendações da Proteção Civil, ANEPC) e um teste de escolha múltipla para a família treinar.
 * Completa o kit e o plano (js/emergencia.js) com o que a app K72 da Proteção Civil do Montijo também tem.
 * Parte pura (sem DOM). Script "clássico": define globalThis.Autoprotecao. Testado em tests/autoprotecao.test.mjs.
 */
(function (root) {
  /** Números a ter à mão (iguais em todo o país). */
  const NUMBERS = [
    ['112', 'Emergência (bombeiros, INEM, polícia)', 'Funciona sem saldo e sem cartão; diz primeiro onde estás.'],
    ['808 24 24 24', 'SNS 24', 'Dúvidas de saúde, também em ondas de calor.'],
    ['800 250 250', 'Centro de Informação Antivenenos', 'Intoxicações com produtos, plantas ou medicamentos.'],
  ];

  /** Riscos: [antes, durante, depois]. `key` = a ideia a não esquecer. */
  const RISKS = [
    {
      id: 'sismo', emoji: '🌍', name: 'Sismo', key: 'Baixar, proteger, aguardar.',
      before: [
        'Fixem às paredes os móveis altos, as estantes, o esquentador e a televisão.',
        'Não ponham objetos pesados em prateleiras altas nem por cima das camas.',
        'Saibam onde e como se desligam a água, a luz e o gás.',
        'Escolham em cada divisão o sítio mais seguro: debaixo de uma mesa resistente ou junto a uma parede interior.',
        'Tenham o kit para 72 horas pronto e perto da saída.',
      ],
      during: [
        'Baixar, proteger, aguardar: baixem-se, protejam a cabeça e o pescoço debaixo de uma mesa resistente e esperem que pare.',
        'Afastem-se de janelas, espelhos, candeeiros e móveis que possam cair.',
        'Não corram para a rua nem pelas escadas, e nunca usem o elevador.',
        'Na rua: afastem-se de edifícios, muros, postes e árvores.',
        'No carro: parem longe de pontes, viadutos e edifícios e fiquem lá dentro.',
      ],
      after: [
        'Contem com réplicas: podem ser fortes.',
        'Vejam se há feridos e não mexam em quem esteja gravemente ferido, a não ser que corra perigo.',
        'Não acendam fósforos nem isqueiros: pode haver fugas de gás. Se cheirar a gás, fechem a torneira geral.',
        'Se a casa tiver estragos, saiam com calma, calçados, com o kit, e vão para o ponto de encontro.',
        'Liguem o rádio e sigam as indicações. Usem o telefone só para emergências.',
        'Perto da costa, afastem-se da praia: pode vir um tsunami.',
      ],
    },
    {
      id: 'tsunami', emoji: '🌊', name: 'Tsunami', key: 'Sinais no mar? Para cima ou para dentro, já.',
      before: [
        'Saibam se a casa, a escola ou o trabalho ficam em zona de risco de tsunami e qual é o caminho mais rápido para um sítio alto.',
        'Os sinais de aviso são: um sismo forte perto da costa, o mar a recuar de repente ou um ruído forte vindo do mar.',
      ],
      during: [
        'Ao primeiro sinal, saiam logo da praia e da beira-mar para uma zona alta ou para o interior, a pé se puderem.',
        'Não fiquem a ver o mar nem esperem por um aviso oficial: a onda pode chegar em poucos minutos.',
        'Se não houver tempo, subam aos andares mais altos de um edifício resistente.',
      ],
      after: [
        'Não voltem à zona baixa até as autoridades dizerem: costuma haver várias ondas, e a primeira nem sempre é a maior.',
        'Afastem-se de água parada e de destroços, e liguem o rádio.',
      ],
    },
    {
      id: 'incendio-casa', emoji: '🔥', name: 'Incêndio em casa', key: 'Sair, fechar a porta, ligar 112 já cá fora.',
      before: [
        'Tenham detetores de fumo (pelo menos no corredor dos quartos) e testem-nos uma vez por mês.',
        'Tenham um extintor e uma manta ignífuga na cozinha, e saibam usá-los.',
        'Não sobrecarreguem tomadas nem extensões, e não deixem o fogão ligado sozinho.',
        'Combinem por onde se sai de cada divisão e onde se encontram cá fora.',
      ],
      during: [
        'Saiam logo e fechem as portas atrás de vós: atrasam o fogo e o fumo.',
        'Com fumo, andem agachados, perto do chão, com um pano húmido no nariz e na boca.',
        'Antes de abrir uma porta, toquem-lhe com as costas da mão: se estiver quente, não a abram e procurem outra saída.',
        'Não usem o elevador e não voltem atrás para buscar nada.',
        'Se a roupa pegar fogo: parar, deitar e rolar no chão.',
        'Se não conseguirem sair: fechem-se numa divisão, tapem as frinchas da porta com panos molhados e mostrem-se à janela.',
      ],
      after: [
        'Liguem 112 quando estiverem cá fora e contem que todos saíram.',
        'Não voltem a entrar até os bombeiros dizerem.',
      ],
    },
    {
      id: 'incendio-rural', emoji: '🌲', name: 'Incêndio rural', key: 'Faixa limpa à volta da casa; se o fogo chegar, abrigar dentro de casa.',
      before: [
        'Limpem o mato numa faixa de 50 metros à volta da casa e afastem lenha e combustíveis das paredes.',
        'Não façam queimadas nem fogueiras em dias de risco de incêndio (vejam o aviso do IPMA).',
        'Tenham mangueiras que cheguem à volta da casa.',
      ],
      during: [
        'Ao ver um incêndio, liguem logo 112 e digam onde é.',
        'Se o fogo se aproximar e não houver ordem para sair: fiquem em casa, fechem portas e janelas, tirem as cortinas e molhem a casa por fora.',
        'Se as autoridades mandarem sair, saiam logo, pelo caminho que indicarem.',
        'Nunca fujam a pé encosta acima nem por caminhos com mato.',
        'No carro: janelas fechadas, ventilação desligada e luzes acesas.',
      ],
      after: [
        'Vejam se ficaram brasas à volta da casa e no telhado.',
        'Não voltem a uma zona ardida até as autoridades dizerem.',
      ],
    },
    {
      id: 'cheia', emoji: '💧', name: 'Cheias e inundações', key: 'Nunca atravessar água a correr, nem a pé nem de carro.',
      before: [
        'Saibam se a casa fica em zona que pode inundar.',
        'Não guardem coisas de valor em caves e garagens, e ponham os produtos tóxicos em sítios altos.',
        'Mantenham limpos os algerozes, as sarjetas e os escoamentos à volta da casa.',
      ],
      during: [
        'Desliguem a luz e o gás e subam para os andares de cima.',
        'Não entrem em caves nem em garagens subterrâneas.',
        'Nunca atravessem zonas inundadas a pé ou de carro: 15 cm de água a correr derrubam uma pessoa e 30 cm arrastam um carro.',
        'Afastem-se das margens de rios e ribeiras.',
      ],
      after: [
        'Não bebam água da torneira até as autoridades dizerem que é segura.',
        'Deitem fora os alimentos que estiveram em contacto com a água.',
        'Não liguem aparelhos elétricos que se molharam, e limpem e desinfetem a casa.',
      ],
    },
    {
      id: 'tempestade', emoji: '🌪️', name: 'Tempestade e vento forte', key: 'Prender o que voa; longe de árvores, andaimes e mar.',
      before: [
        'Acompanhem os avisos do IPMA (amarelo, laranja, vermelho).',
        'Prendam ou recolham o que possa voar: vasos, toldos, cadeiras de varanda, grelhadores.',
        'Vejam o telhado, as telhas e os algerozes.',
      ],
      during: [
        'Fiquem em casa e afastem-se das janelas.',
        'Não estacionem nem passem junto a árvores, andaimes, gruas e placas.',
        'Evitem a beira-mar, os paredões e as praias: as ondas podem arrastar pessoas.',
        'Com trovoada: não se abriguem debaixo de árvores e afastem-se de objetos metálicos e da água.',
      ],
      after: [
        'Não toquem em cabos elétricos caídos: liguem 112.',
        'Cuidado com árvores, muros e estruturas que possam estar a cair.',
      ],
    },
    {
      id: 'calor', emoji: '🌡️', name: 'Onda de calor', key: 'Água, sombra e ninguém fechado no carro.',
      before: [
        'Acompanhem os avisos do IPMA e da Direção-Geral da Saúde.',
        'Saibam quem, na família e na vizinhança, precisa de ajuda: idosos, bebés, doentes.',
      ],
      during: [
        'Bebam água muitas vezes, mesmo sem sede; evitem álcool e bebidas com açúcar.',
        'Evitem o sol entre as 11h e as 17h; usem roupa leve, chapéu e protetor solar.',
        'Mantenham a casa fresca: persianas fechadas de dia, janelas abertas à noite.',
        'Nunca deixem crianças, idosos ou animais dentro de um carro, nem por pouco tempo.',
        'Tonturas, dores de cabeça, náuseas ou pele quente e seca: lugar fresco, água, e liguem o SNS 24 (808 24 24 24) ou 112 se piorar.',
      ],
      after: [
        'Continuem a beber água e a ver como estão os mais frágeis nos dias seguintes.',
      ],
    },
    {
      id: 'quimico', emoji: '☣️', name: 'Acidente com produtos perigosos', key: 'Abrigar em casa, tudo fechado, rádio ligado.',
      before: [
        'Saibam se há fábricas, armazéns ou estradas com transporte de produtos perigosos perto de casa ou da escola.',
      ],
      during: [
        'Abriguem-se no sítio fechado mais próximo: fechem portas e janelas e desliguem a ventilação e o ar condicionado.',
        'Tapem as frinchas com panos molhados e fiquem numa divisão interior.',
        'Liguem o rádio e sigam as indicações das autoridades.',
        'Não vão buscar as crianças à escola: a escola tem um plano e protege-as.',
        'Se estiverem na rua, afastem-se para o lado contrário ao do vento e do fumo.',
      ],
      after: [
        'Só arejem a casa e saiam quando as autoridades disserem.',
        'Se tiverem sintomas (olhos a arder, tosse, enjoos), liguem 112 ou o Centro de Informação Antivenenos (800 250 250).',
      ],
    },
  ];

  /** Teste: { q, options, correct (índice), why, risk } */
  const QUIZ = [
    { risk: 'sismo', q: 'Durante um sismo, dentro de casa, o que deves fazer?', options: ['Correr para a rua pelas escadas', 'Baixar, proteger a cabeça debaixo de uma mesa resistente e aguardar', 'Ir para junto da janela para ver o que se passa', 'Apanhar o elevador para sair mais depressa'], correct: 1, why: 'Baixar, proteger, aguardar. A maior parte dos feridos é atingida por coisas que caem ou ao tentar sair durante o abalo.' },
    { risk: 'sismo', q: 'O sismo acabou e cheira a gás. O que fazes?', options: ['Acendes um isqueiro para ver melhor', 'Ligas a luz para procurar a fuga', 'Fechas a torneira geral do gás, abres as janelas e sais', 'Esperas que o cheiro passe'], correct: 2, why: 'Qualquer chama ou faísca (incluindo um interruptor) pode provocar uma explosão.' },
    { risk: 'sismo', q: 'Vais a conduzir e começa um sismo. O que fazes?', options: ['Paras longe de pontes, viadutos e edifícios e ficas dentro do carro', 'Paras debaixo de uma ponte para te abrigares', 'Aceleras para chegar depressa a casa', 'Sais do carro e corres para um prédio'], correct: 0, why: 'Pontes, viadutos e fachadas podem cair; o carro protege-te de objetos pequenos.' },
    { risk: 'tsunami', q: 'Estás na praia e o mar recua de repente muitos metros. O que fazes?', options: ['Vais apanhar conchas na areia que ficou a descoberto', 'Ficas a ver o que acontece', 'Sais logo da praia para um sítio alto ou para o interior', 'Esperas por um aviso na rádio'], correct: 2, why: 'O mar a recuar é um sinal de tsunami: a onda pode chegar em poucos minutos e não há tempo para esperar avisos.' },
    { risk: 'incendio-casa', q: 'Há fumo em casa. Como te deslocas até à saída?', options: ['De pé, a correr', 'Agachado, perto do chão, com um pano húmido na cara', 'Paras para ir buscar o telemóvel e os documentos', 'Escondes-te no armário'], correct: 1, why: 'O fumo e os gases quentes sobem: junto ao chão o ar é mais respirável.' },
    { risk: 'incendio-casa', q: 'Antes de abrir uma porta durante um incêndio, deves:', options: ['Abri-la de repente', 'Tocar-lhe com as costas da mão para ver se está quente', 'Molhar a maçaneta', 'Gritar por ajuda primeiro'], correct: 1, why: 'Se a porta estiver quente, o fogo está do outro lado: não a abras e procura outra saída.' },
    { risk: 'incendio-casa', q: 'A tua roupa pegou fogo. O que fazes?', options: ['Corres para procurar água', 'Paras, deitas-te e rolas no chão', 'Tentas tirar a roupa a correr', 'Abanas os braços para apagar'], correct: 1, why: 'Correr aviva as chamas; rolar no chão abafa-as.' },
    { risk: 'cheia', q: 'A estrada está inundada e a água corre. Atravessas de carro?', options: ['Sim, se a água não passar das rodas', 'Sim, devagar', 'Não: 30 cm de água a correr podem arrastar um carro', 'Sim, se for um jipe'], correct: 2, why: 'Muitas mortes nas cheias acontecem dentro de carros arrastados pela água.' },
    { risk: 'cheia', q: 'Depois de uma inundação, a água da torneira:', options: ['Pode beber-se logo', 'Só se deve beber quando as autoridades disserem que é segura', 'Fica boa se ficar uns minutos a correr', 'Só serve para cozinhar'], correct: 1, why: 'A rede pode ter ficado contaminada; até lá, usem a água do kit.' },
    { risk: 'tempestade', q: 'Há trovoada e estás no campo. Onde te abrigas?', options: ['Debaixo da árvore mais alta', 'Junto a uma vedação metálica', 'Num edifício ou dentro de um carro fechado', 'Na água, se estiveres a nadar'], correct: 2, why: 'Os raios procuram pontos altos e metálicos; um carro fechado protege porque a corrente passa por fora.' },
    { risk: 'calor', q: 'Num dia de muito calor, deixar o cão no carro "só 5 minutos" com a janela aberta:', options: ['Não faz mal', 'Nunca: o carro aquece muito depressa e pode matar', 'Só se estiver à sombra', 'Só se lhe deixares água'], correct: 1, why: 'Em poucos minutos o interior de um carro passa dos 40 °C, mesmo com a janela entreaberta.' },
    { risk: 'quimico', q: 'Há uma nuvem tóxica de uma fábrica perto. A escola dos teus filhos fica ao lado. O que fazes?', options: ['Vais logo buscá-los', 'Ficas abrigado em casa, tudo fechado, e confias no plano da escola', 'Abres as janelas para arejar', 'Vais ver o que se passa'], correct: 1, why: 'Ir à escola expõe-te a ti e atrasa o abrigo de todos; as escolas têm planos para proteger os alunos.' },
    { risk: 'geral', q: 'Que número ligas numa emergência em Portugal (e em toda a Europa)?', options: ['115', '112', '911', '808 24 24 24'], correct: 1, why: 'O 112 é o número europeu de emergência: funciona sem saldo e até sem cartão.' },
    { risk: 'geral', q: 'Para quantas horas deve dar o kit de emergência da família?', options: ['12 horas', '24 horas', '72 horas', '1 mês'], correct: 2, why: 'A recomendação é aguentar sozinho as primeiras 72 horas (3 dias), enquanto a ajuda chega a todos.' },
  ];

  /** Ordem das perguntas: baralhada com uma semente (repetir o teste dá outra ordem, mas a mesma enquanto se responde). */
  function order(seed = 1, n = QUIZ.length) {
    const ids = Array.from({ length: n }, (_, i) => i);
    let x = (Number(seed) >>> 0) || 1;
    for (let i = ids.length - 1; i > 0; i--) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      const j = x % (i + 1);
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids;
  }

  /** Resultado: certas, total, % e os riscos a rever (das respostas erradas). */
  function score(answers = {}) {
    const done = Object.entries(answers).filter(([q]) => QUIZ[q]);
    const right = done.filter(([q, a]) => QUIZ[q].correct === Number(a)).length;
    const review = [...new Set(done.filter(([q, a]) => QUIZ[q].correct !== Number(a)).map(([q]) => QUIZ[q].risk))]
      .filter((r) => RISKS.some((x) => x.id === r));
    return { right, total: done.length, pct: done.length ? Math.round((right / done.length) * 100) : 0, review };
  }

  root.Autoprotecao = { NUMBERS, RISKS, QUIZ, order, score };
})(globalThis);
