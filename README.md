# 🏠 Portal da Família

Um portal para uma família de 4 (pai, mãe e duas filhas de 16 e 12 anos) organizar
o dia-a-dia num só sítio: agenda, horários da escola, tarefas, projectos, viagens,
compras, refeições e recados.

## Como usar

1. Abre o `index.html` no navegador (ou o endereço do GitHub Pages, ver abaixo).
2. **Pai ou mãe:** carrega em "Criar conta", depois em **"Sou pai/mãe e quero criar a família"** e escreve
   quem é a família (nome e papel de cada pessoa; marca "sou eu" ao teu lado). Uma família nova começa vazia,
   sem os dados de exemplo. Se já usavas o portal neste dispositivo sem conta, podes levar esses dados.
   Mais tarde, em **Definições → A família**, juntam-se pessoas (＋ Pessoa) ou tira-se quem ainda não tem conta.
3. Em **Definições** aparecem dois **códigos de convite**:
   - código dos **pais** → para o outro pai/mãe (acesso total);
   - código das **filhas** → para as filhas (acesso com aprovação).
4. Cada pessoa cria a sua conta no seu telemóvel, escreve o código e escolhe quem é.
5. Pronto: tudo o que alguém muda aparece nos outros aparelhos **em tempo real**. 🎉

Também dá para usar sem conta ("Continuar sem conta"), com os dados só nesse dispositivo.

### ✉️ Contas sem email de confirmação

As contas são criadas já confirmadas pela função `register` do servidor, por isso não é preciso
mexer nas definições de email do Supabase (o servidor de email gratuito só envia para a equipa do projecto).

### 📱 Usar no telemóvel como uma app

**Android:** com o portal instalado, num site de receitas façam **Partilhar → Família** e a receita é importada logo.
Na app do banco, ao exportar os movimentos (Excel, CSV ou PDF), **Partilhar → Família** importa o extrato no 🎯 Orçamento.

No GitHub: **Settings → Pages → Branch: `main` (ou este ramo) → `/ (root)` → Save**.
Uns minutos depois o portal fica em `https://pessoalpinto-wq.github.io/Portal-da-Fam-lia-/`.
No telemóvel, abrir esse endereço e escolher **"Adicionar ao ecrã principal"**.

## 🔔 Lembretes no telemóvel

Em **Definições → Lembretes no telemóvel → Ligar lembretes** (em cada aparelho). Chegam mesmo com o portal fechado:

| Lembrete | Quando | Para quem |
|---|---|---|
| ⏰ Compromisso | 1 hora antes (às 8h se não tiver hora) | quem vai e quem leva ("🚗 És tu quem leva") |
| 📝 Teste / trabalho | na véspera às 19h | a aluna ("Bom estudo! 💪") e os pais |
| ✅ Tarefas por fazer | às 18h | o responsável |
| ☀️ Resumo do dia | às 7h30 | cada um: aulas, testes e compromissos do dia |
| 🗓️ Resumo da semana | domingo às 20h | cada um |
| 🙋 Aprovações | na hora | pais (pedidos) e filhas (resposta) |
| ✈️ Viagem | 7 dias e 1 dia antes | quem vai |
| 🎂 Aniversário / 🎉 data especial | na véspera às 20h (datas: também 1 semana antes) | todos menos o aniversariante 😉 |
| 💰 Mesada recebida | no dia, a partir das 9h | a filha |
| 🔐 Documento a expirar | 60, 30, 7 dias antes e no dia | pais e o dono |
| 💶 Conta da casa | 3 dias antes e no dia | pais |
| 📥 Extratos por importar | dia 3 de cada mês às 19h (só se faltar alguma conta) | pais |
| 🏥 Consulta / vacina | na véspera às 19h | a pessoa e os pais |
| ⚠️ Aviso do IPMA laranja / vermelho | logo que sai, se estiver em vigor ou começar nas 24 horas seguintes (de noite só os vermelhos) | toda a família |
| 🗳️ Nova votação | na hora | quem ainda não votou |

Cada pessoa escolhe o que quer receber. **No iPhone** (iOS 16.4 ou mais recente) é preciso primeiro
instalar o portal: Safari → Partilhar → **Adicionar ao ecrã principal**, e abrir pelo ícone.
As notificações precisam do endereço https (GitHub Pages); não funcionam abrindo o `index.html` directamente.

## 📅 Agenda no Google Calendar / iPhone

Em **Definições → Calendário no telemóvel** há um link de subscrição (os pais escolhem a família toda ou só
uma pessoa, com ou sem horário escolar; cada filha tem um **link pessoal** que só mostra o que é dela). Actualiza-se sozinho: o iPhone em cerca de 1 hora, o Google em algumas horas.
Na **Agenda** há também "⬇️ .ics" para descarregar a agenda num ficheiro (funciona mesmo sem conta).

## Pais e filhas: quem pode fazer o quê

| | Pais | Filhas |
|---|---|---|
| Agenda, escola, projectos, viagens, compras, refeições, mural | ✅ | ✅ |
| Marcar tarefa como feita | ✅ dá logo os pontos | ⏳ fica **à espera de aprovação** |
| Trocar pontos por recompensas | ✅ | ⏳ faz um **pedido** que os pais aprovam |
| Alterar pontos, membros da família e recompensas | ✅ | ❌ (bloqueado no servidor) |
| Ver códigos de convite | ✅ | ❌ |
| Mesadas e contas da casa | ✅ | ❌ (as contas nem são visíveis) |
| Dinheiro na carteira | ✅ dar e registar | só registar gastos / pôr no mealheiro da própria carteira |
| Votar | só o próprio voto | só o próprio voto |
| Apagar fotos | todas | só as que enviou |

As regras estão na própria base de dados (Row Level Security), por isso não dá para as contornar
mexendo na página. Cada família só vê os seus dados.

## O que está incluído

| Secção | Para quê |
|---|---|
| 🏠 **Painel** | **🚀 Pôr a família a funcionar**: guia com os passos que faltam (contas, notificações, datas de nascimento, mesadas, horários, fichas de saúde, produtos do costume, contas da casa), que se riscam sozinhos e levam ao sítio certo com "Ir ›"; as filhas vêem só os seus passos. O dia de hoje num relance: atalhos (🛒 por comprar · ✈️ dias até à viagem · ⭐ os meus pontos), aprovações, 🔔 avisos, compromissos, quem está na escola e a que horas sai, as minhas tarefas, próximos 7 dias, testes, pontos e recados — sem repetir o mesmo em dois cartões. As filhas só vêem os avisos dos seus documentos. |
| 💾 **Cópia de segurança** | Em Definições (só os pais, com conta): descarregar um ficheiro com todos os dados da família e **repor** uma cópia — antes de repor mostra o que tem e o que muda, e guarda uma cópia do estado actual. O Painel lembra quando a última cópia tem mais de 30 dias. As fotos ficam no álbum (não vão na cópia). |
| 📅 **Agenda** | Calendário mensal partilhado com cor por pessoa. Compromissos com repetição (semanal/mensal/anual), local, participantes e **quem leva / vai buscar**. Mostra também testes, tarefas, viagens e aniversários. **❌ Cancelar só um dia** de um compromisso que se repete ("esta semana não há natação"): sai da agenda, das boleias, dos lembretes e do calendário do telemóvel; dá para voltar a pôr. **🕐 Mudar só um dia** ("esta terça a natação é às 19h"): hora, local e quem leva só desse dia — aparece com 🕐 na agenda, nas boleias, nos lembretes e no calendário do telemóvel; "Voltar ao habitual" desfaz. |
| 🎒 **Escola** | Horário semanal de cada filha (abre no dia de hoje), testes/trabalhos/reuniões de pais com tópicos para estudar, histórico com as notas e **📊 média por disciplina** (0–20, 1–5 ou %, com ↑/↓ da última nota); os testes já feitos sem nota mostram "＋ nota". As disciplinas já usadas são sugeridas ao escrever. **🔁 Aulas que não são todas as semanas**: semanas alternadas (ex.: reforço de Matemática numa semana e de Português na outra), de 3 em 3 semanas, ou só parte do ano (um semestre) — no horário, a que não há nesta semana aparece esbatida; o Painel, a Agenda e o calendário do telemóvel só a mostram nas semanas certas. **🔒 Privada**: cada filha vê e altera só os seus testes, notas e horário (a regra está no servidor — os das irmãs nem chegam ao telemóvel dela); os pais vêem tudo. |
| ✅ **Tarefas** | Tarefas domésticas atribuídas a cada pessoa, com data, repetição (diária/semanal/mensal) e **pontos ⭐**. Tarefas repetidas avançam sozinhas para a próxima data. **💡 Ideias**: mais de 70 tarefas domésticas por zona da casa e idade, com dicas, que se juntam com um toque, e "Montar a semana" para os pais. **🏆 Conquistas**: níveis com XP (que não desce ao trocar pontos), dias seguidos com bónus, 16 medalhas, estrela da semana, desafio da família com prémio comum e festejos quando se sobe de nível. |
| 🎁 **Recompensas** | Os pontos trocam-se por recompensas combinadas em família (escolher o filme, mais tempo de ecrã, escolher o jantar…). Ideal para motivar a mais nova — e a mais velha. |
| 🛠️ **Projectos** | Obras, festas, trabalhos de grupo… divididos em passos, com prazo, participantes e barra de progresso. |
| ✈️ **Viagens** | Datas, contagem decrescente, alojamento, lista de mala por pessoa **com quantidades** ("3 t-shirts", botões − / ＋), **📋 copiar a lista de outra viagem** ou de um modelo (essenciais, praia, neve, avião, cidade, campismo — a roupa ajusta-se às noites), desmarcar tudo, link para o **álbum partilhado no Google Fotos** (também nas Memórias), preparativos (documentos, seguros) e orçamento com despesas. **Mala por pessoa** em secções que abrem e fecham (cada um vê logo a sua, com "3/13" ou "✔ tudo pronto"). **⚠️ Documentos**: avisa se o CC ou o passaporte de quem vai expira antes do regresso, ou se o passaporte fica com menos de 6 meses. |
| 🛒 **Compras** | Lista partilhada por categorias (pela ordem do supermercado); qualquer pessoa acrescenta o que falta. **🧺 Produtos habituais**: catálogo de mais de 400 produtos em 18 secções (fruta, talho, limpeza, higiene, escola…) com pesquisa — um toque junta, outro tira. Sugestões ao escrever, categoria automática e aviso de repetidos. **⭐ Os nossos produtos**: o que se escreve e não está no catálogo fica guardado; ＋ Novo produto; ✎ Editar produtos (nome, secção, categoria, esconder). **✎ em cada item** para a quantidade ("2", "1 kg", "6 latas"), o nome ou a categoria. **🛒 Modo supermercado**: ecrã só para a loja, letras grandes, por secção, um toque risca (vai para "No carrinho"), "Esqueci-me de…", ecrã sempre ligado e "Compras feitas!" no fim — o que a família juntar em casa aparece logo. **⭐ Os do costume**: lista base com quantidades, **🔄 Repor** junta num toque o que falta (sem repetir), guardar a lista atual como base, e **💡 sugestões** do que compram muitas vezes (o portal conta cada compra). **📣 Vou às compras**: avisa a família por notificação ("O Luís vai às compras às 18:30 (Lidl)") e deixa um aviso na lista até "Já fui"; enquanto está às compras, **quem vai recebe na hora o que os outros juntarem** ("Já que estás às compras: Cátia juntou Leite, Ovos"). Quem quiser pode também ligar **🛒 Novos produtos na lista** nas Definições (vem desligado): os produtos juntados seguidos chegam numa só notificação. **📤 Partilhar** a lista por WhatsApp, SMS ou copiar, arrumada por secções. **💶 Preços**: preço por unidade/kg no ✎ ou no botão € do modo supermercado, memorizado por produto (com ↑ se subiu), total estimado da lista e "no carrinho" enquanto se risca; no fim, **registar o talão**. **🏪 Lojas**: escolher onde se compra cada produto (memorizado para a próxima vez), filtrar a lista por loja (mostra também o que se compra em qualquer loja), o modo supermercado abre na loja do "Vou às compras", e a lista de lojas é editável. **🏷️ Marca preferida e 📝 notas** ("sem lactose", "o de pacote azul") no ✎ de cada produto: aparecem por baixo do nome na lista, no modo supermercado e na mensagem partilhada, e ficam memorizadas para a próxima vez. **🙋 Pedidos das filhas**: pedem o que querem (com quantidade e detalhes); os pais recebem notificação e aviso no Painel, e com "✔ Pôr na lista" entra na lista com o nome dela — ou "✕ Não" com o porquê. Elas vêem a resposta (e recebem notificação). **📷 Código de barras**: ler com a câmara (ou escrever o número) procura o produto nas bases abertas [Open Food Facts](https://world.openfoodfacts.org) / Open Beauty Facts — nome, marca, categoria e **foto**; a foto passa a aparecer na lista e no modo supermercado, e o código fica memorizado (da próxima vez reconhece-o sem internet). No modo supermercado, **📷 ler o código põe o produto no carrinho** (ou junta-o, se não estava na lista). No Android usa o leitor do telemóvel; no iPhone, a biblioteca ZXing (`js/vendor/zxing.min.js`, Apache 2.0), carregada só quando é precisa. **🎤 Ditar**: dizer tudo de seguida ("leite, ovos, dois quilos de batatas e detergente") — o portal separa os produtos (mesmo sem pausas, quando os conhece), percebe quantidades ditas ("meia dúzia", "duas latas", "meio quilo"), escolhe a categoria, mostra a lista para confirmar (dá para desmarcar ou corrigir o texto) e avisa o que já lá estava. Sem microfone no browser (ex.: iPhone com a app no ecrã inicial), usa-se o 🎤 do teclado na mesma caixa. |
| 🍽️ **Refeições** | **Semana:** escolham uma receita para cada almoço/jantar (📖) ou peçam "✨ Sugerir ementa"; o portal junta os ingredientes da semana (em listas recolhidas: o que falta e o que já há), marca o que já há em casa e manda o que falta para as compras com um toque. A ementa sugerida dá prioridade às receitas que **aproveitam o que está a acabar o prazo** na despensa e às que precisam de menos compras, evita o que comeram nas últimas 2 semanas e só sugere pratos principais (sem petiscos). **🕘 Semanas anteriores**: o que se comeu fica guardado semana a semana (cada dia regista-se no próprio dia, por isso planear a semana seguinte não estraga o histórico), com os pratos mais repetidos e **📋 Repetir esta ementa**. **Receitas:** 78 receitas caseiras portuguesas incluídas (45 para **air fryer 🌀**, com temperatura e tempo; filtro próprio), **🌐 pesquisa na internet** (milhares de receitas testadas da Teleculinária, importadas com um toque), receitas da família, e **importação a partir do link** de sites de receitas (Pingo Doce, Continente, Teleculinária, blogs…) — as receitas de air fryer ficam marcadas sozinhas. **Despensa:** o que há em casa — o que se compra entra sozinho. **📅 Validades** (toquem no nome): cores para o que passou, acaba hoje ou nos próximos 3 dias, no topo e no Painel, e notificação às 19h na véspera; **🍳 Receitas para aproveitar** o que está a acabar o prazo. **📉 Está a acabar**: marca-se num toque e vai tudo para as compras de uma vez (também há o botão "📉 A acabar em casa" nas Compras); quando se volta a comprar, deixa de estar a acabar. |
| 📌 **Mural** | Recados para a família ("hoje chego tarde"), com possibilidade de afixar. |
| 📞 **Contactos** | Escola, centro de saúde, explicadores, treinadores, emergência — com botão para ligar. |
| 🔌 **Carro eléctrico** (só os pais) | Carregamentos pela leitura do contador: **▶️ Começar** (escrevem o que marca o contador; o local — ex.: escritório da Maia, sede em Lisboa — é reconhecido pela localização do telemóvel, ou guardado da primeira vez) e **⏹️ Terminei** (a leitura final; o portal calcula os kWh, a duração e o custo, se o local tiver preço por kWh). Resumo do mês por local, consumo em kWh/100 km se registarem os km, lista para corrigir, **📋 Copiar o mês** para enviar, e o carregamento a decorrer no Painel. |
| 🆘 **Emergência** | Kit para 72 horas (quantidades por pessoa e animal, validades), plano da família com pontos de encontro, powerbanks e rádios (com a tabela de frequências de emergência), animais, **🛡️ Autoproteção** (o que fazer antes, durante e depois de um sismo, tsunami, incêndio em casa ou rural, cheia, tempestade, onda de calor e acidente com produtos perigosos, segundo a Proteção Civil, com os números de emergência e a app K72 da Proteção Civil do Montijo) e **❓ Teste** de 14 perguntas com explicação e o que rever. **⚠️ Avisos do IPMA** do distrito da família (dados abertos do IPMA, lidos no aparelho): em vigor e próximos 3 dias, com atalho para o que fazer, alerta no Painel nas 24 horas seguintes e notificação dos avisos laranja e vermelho (de noite só os vermelhos). |
| 💰 **Finanças** | Vários separadores. **⚡ Electricidade** (só os pais): **📄 juntar as faturas da luz em PDF** (lidas no próprio telemóvel) ou à mão — o portal encontra o período, os kWh (também por horário: vazio, fora de vazio, cheias, ponta), o valor, a potência, o fornecedor e os **preços sem IVA** (€/kWh de cada horário e termo de potência em €/dia, para comparar tarifários), e pede para confirmar antes de guardar (numa fatura de luz e gás fica só a electricidade); **muitas faturas de uma vez**: guarda logo as que lê por inteiro e mostra um resumo (importadas, substituídas por terem as mesmas datas, repetidas, para rever e erros), com um botão para rever à mão as que faltam; resumo com a última fatura, kWh por dia, preço médio por kWh, últimos 12 meses contra os 12 anteriores, custo por ano ao ritmo actual e % em vazio; **gráfico mês a mês** em kWh ou euros com o mesmo mês do ano anterior (cada fatura repartida pelos dias de cada mês), tabela, **📅 por ano** (kWh, kWh por dia, custo, €/kWh e % por horário, com o ano anterior), lista de faturas com o €/kWh de cada uma e aviso quando falta uma fatura entre duas. Saldo usado a pagar (ex.: My Repsol): conta o **custo real da luz**, e o desconto e o valor pago ficam registados à parte (no gráfico em euros, na tabela e no resumo). Faturas com palavra-passe (ex.: Repsol): o portal pede-a e, se quiserem, lembra-a só nesse aparelho. O PDF não é guardado: só os números. **🎯 Orçamento** (só os pais): **📥 importar extratos** do homebanking em CSV, Excel .xlsx ou os ".xls" que são páginas HTML (lidos no próprio telemóvel, sem bibliotecas; acentos em UTF-8 ou Windows-1252; encontra sozinho as colunas de data, descrição e valor — débito/crédito, coluna D/C, Revolut…); **vários extratos de uma vez** (de contas diferentes) e **a conta descoberta sozinha** pelo nº da conta / cartão no extrato (o portal aprende-o na 1.ª importação; também se pode escrever na conta) ou pelo banco; no Android, **Partilhar → Família** na app do banco envia o extrato directamente para o portal, e no computador basta arrastar os ficheiros para a página; aviso no Painel e notificação no dia 3 quando falta importar o extrato de alguma conta; os movimentos repetidos nunca entram duas vezes; **categorias automáticas** para lojas e serviços portugueses (Continente, Pingo Doce, Galp, EDP, MEO, Netflix, farmácias…) e **regras da família** ("Fazer sempre assim para «loja do zé»?"); **transferências entre as vossas contas** reconhecidas e fora das despesas; resumo do mês (entrou, saiu, sobrou, % poupança); **orçamento por categoria** com barras, "habitual" (média dos 3 meses anteriores), avisos no Painel e notificação às 20h aos 80 % e aos 100 %; lista de movimentos com procura, filtro "por classificar" e movimentos em dinheiro à mão. **📌 Despesas fixas**: num movimento, "📌 Despesa fixa" cria-a nas Contas da casa (mensal, de 2 em 2 meses, trimestral, semestral ou anual, e como aparece no extrato); o portal mostra quanto custam **por mês e por ano** (por frequência, com o equivalente mensal) e a percentagem do que entrou, separa cada mês em **fixas vs. variáveis**, marca 📌 nos movimentos e, ao importar um extrato, **dá como paga sozinha** a despesa fixa (próxima data e valor actualizados, com aviso se o valor mudou). **📈 Património** (só os pais — regra no servidor): contas à ordem, poupança, depósitos, PPR, investimentos e dinheiro; **📅 fecho do mês** no último dia (aviso no Painel e notificação às 19h; vem preenchido com o mês anterior, valores à portuguesa "1.234,56"; dá para juntar meses antigos e corrigir fechos); **património líquido** (contas − dívidas) com variação face ao mês anterior e ao ano anterior, média por mês, melhor e pior mês, gráfico mês a mês (com valores ao tocar e tabela) e valor por conta e por tipo; **🚗 Dívidas** (ex.: crédito do carro): % pago, **pago até agora** (prestações, capital e juros), quanto falta, prestações em falta e quando acaba — com o capital em dívida do extrato no fecho, ou uma estimativa pela prestação. **👛 Dinheiro das filhas**: "na carteira" (pode gastar) e "nos mealheiros" (guardado) lado a lado, **mesada paga automaticamente** com a data da próxima, botões "Gastei" e "Poupar", resumo do mês e movimentos. **🏠 Contas da casa** (só os pais vêem): atrasadas, próximos 30 dias, pagas este mês e custo fixo médio por mês. **Poupança divertida**: porquinho que enche (festa aos 25/50/75/100 %), previsão de quando se chega ao objectivo, **🏦 Banco dos Pais** (juros mensais nos mealheiros, com máximo), arredondar o troco dos gastos para o mealheiro, semanas seguidas a poupar e 8 medalhas. **🛒 Supermercado** (em Contas da casa, só pais): orçamento mensal com barra (verde, laranja perto do limite, vermelho se passar), talões do mês e gastos dos últimos 6 meses. As filhas podem registar o talão, mas não vêem os gastos. |
| 🏥 **Saúde & Docs** | Ficha de saúde de cada um (alergias, medicação, grupo sanguíneo, médico), consultas e vacinas com a próxima data, e **validade dos documentos** (CC, passaporte, carta, seguros, inspecção, IUC) com aviso antes de expirar. Quando a data de uma "próxima vez" passa (ex.: 2.ª dose de uma vacina), aparece **"já foi?"** para registar ou dizer que já não é preciso. **🆘 Urgência**: grupo sanguíneo, alergias (a vermelho), medicação e n.º de utente de todos num só ecrã, e os números úteis a um toque (112, SNS 24, Centro Antivenenos). |
| 🗳️ **Votações** | Decisões em família — um voto por pessoa (garantido pelo servidor), resultados em tempo real. |
| 📸 **Memórias** | Álbum privado da família, com fotos por viagem e **separadas por mês**. As fotos são reduzidas no telemóvel antes de enviar. Ao abrir uma foto, passa-se à **seguinte / anterior** com ‹ ›, a deslizar o dedo ou com ← →. **📅 Neste dia**: as fotos tiradas neste dia noutros anos. **🔁 Sem fotos repetidas**: ao adicionar fotos a uma viagem (ou às sem viagem), o portal vê se já lá estão — a mesma foto ou a mesma recebida pelo WhatsApp (mais pequena) — e também se a mesma foi escolhida duas vezes; mostra-as lado a lado e envia só as novas (dá para enviar alguma mesmo assim). As fotos antigas ganham a sua impressão digital na primeira vez que se compara. **☁️ Guardar no Google Drive**: ao escolher uma viagem (ou "Sem viagem"), um botão prepara todas as fotos com nomes arrumados ("Algarve 2026-08-03 01.jpg") e abre o Partilhar do telemóvel para escolher **Drive** (em grupos de 10); no computador descarrega um .zip para arrastar para o Drive. São as fotos como estão no portal (até 1600 px). **☑️ Selecionar várias**: botão "Selecionar" (ou carregar e manter o dedo numa foto) — tocar escolhe, "Todas" escolhe as da vista; depois **🗑️ Apagar** (cada pessoa apaga as que enviou, os pais apagam todas — também verificado no servidor), **✈️ Mudar de viagem** ou **☁️ Drive**. |
| 🚗 **Boleias** | Na Agenda: compromissos das filhas dos próximos 7 dias, quem leva e botão "Eu levo"; aviso no Painel quando ninguém leva. |
| 🎉 **Datas especiais** | Aniversários de avós, tios, amigos, casamento… com idade e ideias de presentes. |
| 📚 **Estudo** | Em cada teste, a lista de tópicos a estudar com progresso — o lembrete da véspera diz quanto falta. |

## Proposta de evolução

### ✅ Fase 2 — Partilha em tempo real (feito)
- Supabase (base de dados + contas + tempo real), com login para cada um, convites e aprovações dos pais.
- Funciona sem internet: as alterações ficam guardadas e são enviadas quando a ligação voltar
  (bolinha no topo: 🟢 sincronizado, 🟠 a guardar, 🔴 sem ligação).

### ✅ Fase 3 — Lembretes e calendário (feito)
- Notificações no telemóvel (Web Push), enviadas pelo servidor de 10 em 10 minutos, sem nunca repetir.
- Link de calendário para Google Calendar / iPhone e exportação .ics.
- Resumo da semana ao domingo (por notificação; por email exigiria contratar um serviço de envio de emails).
- Sincronização nos dois sentidos com o Google Calendar ficou de fora: exige registar uma app na Google e passar
  pela verificação deles. O link de subscrição cobre o essencial.

### ✅ Fase 4 — Finanças, saúde, votações, memórias (feito)
Mesadas e mealheiros, contas da casa, saúde e documentos, votações, álbum de fotos, boleias,
datas especiais e tópicos de estudo.

### Ideias para depois
- 🐶 Animais: vacinas, veterinário, turnos de passeio.
- 🎓 Candidaturas ao ensino superior (para a mais velha): prazos, médias, exames nacionais.
- 💬 Converter pontos das tarefas em euros para a carteira (com taxa definida pelos pais).
- 📊 Relatório mensal das despesas da casa por categoria.

## Estrutura técnica

HTML + CSS + JavaScript simples, sem compilação. Backend: Supabase (projecto `portal-da-familia`).

```
index.html                 página principal
css/styles.css             estilos (claro/escuro automático, adaptado a telemóvel)
js/config.js               endereço e chave pública do Supabase
js/utils.js                datas e utilitários
js/store.js                dados: cache local + sincronização em tempo real com o Supabase
js/poupanca.js             juros do Banco dos Pais, previsões e medalhas de poupança
js/motivacao.js            níveis, dias seguidos, medalhas e desafios (calculados do histórico)
js/ideias-tarefas.js       catálogo de ideias de tarefas domésticas
js/tarefas-extra.js        separadores Ideias e Conquistas das Tarefas
js/ui.js                   componentes (formulários, avisos) e regras (tarefas, aprovações, agenda)
js/views.js                as secções do portal
js/cloud.js                contas, criar família, entrar com código
js/app.js                  navegação e acções
js/notify.js               lembretes (Web Push) e link do calendário
js/voz.js                  juntar compras por voz (perceber a frase ditada)
js/fotos-repetidas.js      impressão digital das fotos (não repetir fotos na mesma viagem)
js/pasta-fotos.js          fotos de uma viagem para o Drive (nomes, grupos, .zip)
js/patrimonio.js           fecho do mês, evolução e dívidas (cálculos)
js/financas-patrimonio.js  Finanças → 📈 Património (vista, gráfico e formulários)
js/folhas.js               ler extratos: CSV, .xlsx (zip + XML) e ".xls" HTML, sem bibliotecas
js/orcamento.js            categorias, regras, importar sem repetir, transferências, orçamento do mês
js/financas-orcamento.js   Finanças → 🎯 Orçamento (importar, classificar, orçamentos)
js/electricidade.js        faturas da luz: ler o PDF, repartir pelos meses, resumo (kWh, €/kWh, ano anterior)
js/financas-electricidade.js  Finanças → ⚡ Electricidade (juntar faturas, gráfico, lista)
js/fixas.js                despesas fixas: por mês/ano, fixas vs. variáveis, pagas sozinhas pelo extrato
js/views-fase4.js          finanças, saúde & documentos, votações, memórias, boleias, datas
js/actions-fase4.js        acções dessas secções
js/photos.js               fotos: redução no telemóvel, envio e links temporários
js/refeicoes.js            refeições: plano da semana, receitas, despensa, em falta → compras
js/despensa.js             despensa: validades, "a acabar", receitas para aproveitar (testado)
js/ementas.js              histórico das ementas, semana a semana (testado)
js/codigo-barras.js        código de barras (câmara) e produtos do Open Food Facts (testado)
js/guia.js                 guia "Pôr a família a funcionar" no Painel (testado)
js/copia.js                cópia de segurança: criar, ler, resumo e reposição (testado)
js/receitas.js             livro de receitas portuguesas incluído
js/ingredients.js          percebe linhas de ingredientes ("400 g de bacalhau") e soma quantidades
js/vendor/supabase.js      biblioteca supabase-js (MIT)
sw.js                      service worker: mostra as notificações
icons/                     ícones da app (Android / iPhone)
supabase/migrations/       esquema da base de dados e regras de segurança
supabase/functions/
  send-reminders/          envia os lembretes e paga as mesadas (pg_cron, de 10 em 10 min)
  calendar/                calendário iCal para subscrever
  register/                criar conta já confirmada (sem email de confirmação)
  recipe-import/           importar receita de um site (dados schema.org/Recipe da página)
  recipe-search/           procurar receitas na internet (pesquisa pública da Teleculinária)
  _shared/                 Web Push (RFC 8291/8292), regras dos lembretes, gerador .ics
tests/                     testes (npm test)
```

Segredos (chave privada VAPID e segredo do cron) estão no **Vault** do Supabase, nunca no repositório.

Cada item (tarefa, compromisso, aula…) é uma linha na tabela `items` (`coll` = tipo, `data` = conteúdo).
Os itens apagados ficam marcados com `deleted = true`, o que permite sincronizar bem entre aparelhos.
