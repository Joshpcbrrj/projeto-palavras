# PROMPT E13 — Tela inicial organizada pelos Cadernos e subpágina de Idiomas

- [x] Feito

> **Em duas partes (Decisão 74g, 12/12/2026):** a 1/2 (3.41.0, branch `feat/tela-inicial-cadernos`) fez a tela inicial, a subpágina Idiomas, a página Apoie, o rodapé, os cartões, os painéis e os atalhos; "Editar Caderno", "Criar lição" e "Editar lição" levam ao card "Cadernos abertos". A 2/2 (3.42.0) concluiu a escolha do Caderno na tela inicial ("Escolha o Caderno", em `js/ui/`, com a lógica em `js/study/home-actions.js`) para essas três ações e para o atalho de um tipo que já tem Caderno aberto, e o link "Gerenciar páginas e lições" dentro do "Editar Caderno". Para abrir espaço no `js/ui/openNotebooks.js`, a 2/2 tirou o `notebookCalendarHtml` para `js/ui/notebookCalendar.js`, que a E14 também usa. Branch da 2/2: `feat/tela-inicial-escolha-do-caderno`; commit `feat: choose the notebook from the home screen`. O ciclo 05 aguarda o merge da 2/2.

```txt
Escopo: a tela inicial passa a ser organizada pelo Caderno, como na demo aprovada pelo dono do projeto (prompts/planejamento/saidas/E13-tela-inicial-demo.png, com o HTML ao lado): a faixa "Manual do app" no topo (o lugar; os botões chegam com o guia, Prompt 52), três ações principais (Criar Caderno, Abrir Caderno e Editar Caderno), o painel "Lições" (Criar lição, Editar lição e Abrir progresso salvo), o painel "Abrir arquivo" (PDF, EPUB, SRT e TXT) e os atalhos rápidos por tipo; os três modos de estudo de idiomas (Textos, Frases e Palavras) passam para uma subpágina "Idiomas"; o bloco "Apoie o projeto" vira uma linha no rodapé, com os QR codes numa página própria. Fica para depois: a faixa "Calendário de revisões" da demo, logo abaixo dos três cartões (E14: a E13 deixa só o lugar dela na ordem da tela, sem mostrar nada); o visualizador de arquivos, aberto pelo painel "Abrir arquivo" (E15: até lá, cada botão leva ao leitor que já existe); a reorganização das subtelas que a tela inicial abre (E16: a E13 só leva cada caminho ao destino que já existe); o manual do app (guia de uso, Prompts 51 e 52); o nome SkillHNotes, o logotipo e o lema (Prompt 46: até lá, a tela usa o nome atual); o visual definitivo, com a "Direção visual" do PLANO-EVOLUCAO.md (Prompt 43); tablatura e partitura (E08); os tipos criados pela pessoa (E09); qualquer formato novo de arquivo.

Contexto: Projeto SkillHNotes, etapa E13 da série E (Decisão 48). Decisão 74 (pedido do dono do projeto durante a E12, 12/12/2026). O foco do app é o Caderno (Decisões 50 e 71): a E11 pôs o "Criar Caderno" na tela inicial e a E12, o "Editar Caderno" no card; a tela inicial ainda abre com os três modos de idiomas e com seis links separados por formato (Prompt 25, Decisão 8), e o Prompt 43 tinha a tarefa de decidir a organização pelos Cadernos. A Decisão 74 toma essa decisão agora; o Prompt 43 fica com o visual. Decisões 8 (menu por formato), 22 (idioma-base), 50, 53, 69 (Misto e música), 70 (nome), 71, 73 e a regra "Dados do usuário" do CLAUDE.md. Ler o relatório do PR da E12 e o "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto, 12/12/2026: "Agora o foco do programa é nos cadernos. Esse menu reflete o estudo de idiomas com as 3 opções de texto, palavras e frases. Eu quero que isso vire uma subpágina de idiomas. A página inicial deve ter as opções: Crie caderno, abra caderno criado, edite caderno. Essas são as 3 opções principais. Abaixo, pode ter: Criar lições, editar lição, Abrir arquivos: PDF, Epub, SRT, TXT. Aí, embaixo podemos ter atalhos rápidos: Crie lição de música (Cifra, partitura, tablatura) / Crie lição de idiomas, e por aí vai." A demo foi aprovada ("A tela tá muito mais coerente") com o pedido de fazer exatamente essa mudança, com mais detalhes. Depende da E12. No mesmo dia, o dono do projeto pediu também o atalho para o calendário das revisões ("para que o usuário tenha uma visão do que precisa revisar no dia e nos dias seguintes") e o cuidado com as subtelas abertas pela tela inicial: viraram a E14 e a E16 (Decisão 74). Pediu ainda o manual do app no topo, com as três opções visíveis (Decisão 74e, Prompts 51 e 52), e o visualizador de arquivos (Decisão 74f, E15); a demo já mostra os dois.

Tarefa: Reorganizar a tela inicial pelo Caderno, igual à demo aprovada, sem perder nenhum caminho que existe hoje: todo destino da tela atual continua a um ou dois cliques.

## 1. Pré-condições
- A E12 e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Abrir a demo (PNG e HTML) e comparar com a tela atual antes do plano.
- Se o plano passar do tamanho de um PR revisável, parar e propor a divisão (sugestão: 1/2 tela inicial, subpágina Idiomas e rodapé; 2/2 as ações que precisam escolher um Caderno: Abrir, Editar, Criar lição e Editar lição).

## 2. Levantamento antes de editar
- js/screens/MenuScreen.js (`FORMAT_AREAS`, `openProgress`, `createNotebook`, as entradas `data-menu-entry`), js/core/nav.js (`ROUTES`, `REVIEW_AREAS`, `routeQuery`) e o roteador em js/main.js.
- js/screens/ReviewScreen.js: as áreas PDF (aceita .pdf, .txt, .md, .srt, .vtt e .json), EPUB e "Cadernos abertos" (`cadernos`, `cadernos-pdf`, `cadernos-epub`); como cada arquivo é reconhecido (Caderno ou material avulso) e para onde vai.
- js/screens/TextScreen.js e js/screens/StudyScreen.js (o "Abrir arquivo .txt", que aceita .txt, .md, .srt e .vtt), js/text/subtitles.js e js/pdf/importer.js: o SRT e o TXT já são lidos; a E13 não cria leitor novo.
- js/ui/writtenLesson.js (`openCreateWrittenNotebook`, `WRITTEN_LESSON_TEXTS`), js/ui/openNotebooks.js (`openCreatedNotebook`, o card, "Nova lição", "Editar lição"), js/ui/editNotebook.js e js/ui/restrictedType.js (E12, com a lógica em js/study/notebook-type-change.js; o "Editar Caderno" abre do card e do Gerenciar, e o "Desfazer" vale só na visita), js/ui/notebookEdit.js e js/ui/notebookActions.js (o seletor de arquivo do Caderno, que aceita .json, .pdf e .epub).
- js/screens/ManageNotebookScreen.js e as rotas `gerenciar-pdf` e `gerenciar-epub`.
- js/config.js (`NOTEBOOK_TYPE_CATALOG`, `LESSON_TYPE_CATALOG`): os atalhos saem do catálogo, sem lista própria.
- index.html (o bloco "Apoie o projeto", js/main.js com a cópia do endereço de Bitcoin, docs/img/donate-*.png) e css/screens.css (`.menu__*`, `.mode*`, `.support*`).
- Testes que usam a tela inicial: tests/menu-screen.test.js, tests/screens.test.js, tests/progress-screens.test.js, e2e/create-notebook.spec.js, e2e/edit-notebook.spec.js e qualquer outro arquivo de e2e/ que navegue pelo menu (procurar `data-menu-entry`, `#/texto`, `#/frases`, `#/palavras` e os ids `btnCreateNotebookHome` e `btnOpenProgress`).
- Regra 68(d): a lógica nova (lista das ações, atalhos a partir do catálogo, escolha do Caderno aberto) fica num módulo puro de js/study/ (por exemplo, js/study/home-actions.js), e o diálogo de escolher o Caderno num arquivo próprio de js/ui/, sem aumentar o js/ui/openNotebooks.js (795 linhas no ciclo 05 da E12) nem o js/screens/ManageNotebookScreen.js (1029), que a E07 vai dividir.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. O que muda (Decisão 74)
A ordem da tela, de cima para baixo, é a da demo. O texto exato de cada botão e de cada frase vai para o plano.

### 3.1 Cabeçalho e abertura
- **Decidido:** o cabeçalho continua como está (nome atual, idioma da interface e tema). O nome SkillHNotes, o lema "Seus cadernos. Seu ritmo." e o ícone de caderno ficam para o Prompt 46.
- **Decidido:** a abertura fala do Caderno, e não mais só de idiomas. Proposta da demo: sobretítulo "Seu conteúdo. Seu ritmo. Seus Cadernos.", título "O que você quer fazer hoje?" e frase "Guarde, organize e revise o que você aprende, em Cadernos que são seus." (princípios Liberdade e Estilo, Decisão 50).

### 3.1.1 Faixa "Manual do app" (o lugar)
- **Decidido (Decisão 74e):** logo abaixo do cabeçalho, uma faixa "📘 Manual do app · Tutorial com imagens, passo a passo" com três botões visíveis lado a lado, sem menu: "Ver na tela" (em destaque), "⬇ PDF" e "⬇ EPUB", no idioma da interface. No celular, os três continuam visíveis (a frase de apoio some antes deles).
- **Decidido:** o guia ainda não existe (Prompts 51 e 52). A E13 cria a faixa como um componente que só aparece quando o guia do idioma existe (por exemplo, uma lista em js/config.js que o Prompt 52 preenche), com os testes dos dois lados; sem guia, a faixa não aparece e não há link vazio. O Prompt 52 liga os botões.

### 3.2 Ações principais: três cartões grandes
- **Criar Caderno:** abre o diálogo da E11 (`openCreateWrittenNotebook`), como o botão de hoje. Descrição: "Comece um Caderno novo: idiomas, música, culinária, misto…".
- **Abrir Caderno:** abre um Caderno (JSON, PDF ou EPUB) para estudar ou revisar e leva ao card "Cadernos abertos" (`#/revisar?area=cadernos`). Substitui "Revisar Caderno (PDF)" e "Revisar Caderno (EPUB)": o app reconhece o formato pelo arquivo, sem a pessoa escolher antes.
- **Editar Caderno:** escolhe o Caderno (entre os abertos na visita, ou abrindo um arquivo) e abre o "Editar Caderno" da E12 (título, tipo e o que a E12 reuniu).
- **Analisar e propor no plano:**
  - Onde fica o "Gerenciar Caderno" (PDF e EPUB): proposta, dentro do "Editar Caderno" (um link "Gerenciar páginas e lições") e no card do Caderno aberto; as rotas `gerenciar-pdf` e `gerenciar-epub` continuam valendo.
  - A escolha do Caderno, quando há mais de um aberto: uma lista com o título, o tipo e o formato, mais "Abrir outro arquivo"; sem nenhum aberto, o seletor de arquivo abre direto.
  - Os Cadernos abertos na visita (o card da tela Revisar) aparecem também na tela inicial, como "Continuar" (só o título e um botão), ou não. Nada é guardado no navegador além do que já existe na visita.

### 3.3 Painel "Lições"
- **Criar lição:** escolhe o Caderno (mesma escolha do 3.2) e abre o "Nova lição" da E11, com o aviso de tipo restrito e o "Tornar Misto" da E12.
- **Editar lição:** escolhe o Caderno e depois a lição (lista com o número, o título e o tipo) e abre o "Editar lição" de hoje (js/ui/notebookEdit.js).
- **Abrir progresso salvo (JSON):** o mesmo botão de hoje, que sai do rodapé solto e entra neste painel. Como o progresso é dos materiais de idiomas, o mesmo botão aparece também na subpágina Idiomas.

### 3.4 Painel "Abrir arquivo": PDF, EPUB, SRT e TXT
- **Decidido:** quatro botões visíveis, um por formato, cada um com uma linha de ajuda (PDF "Caderno ou texto", EPUB "Caderno ou livro", SRT "Legendas", TXT "Texto puro"), e embaixo a frase "Abre no visualizador: escolha o trecho para estudar ou para uma lição (cifra, receita, poema…). Também MD e VTT." Os formatos já lidos pelo app continuam aceitos em cada botão (SRT também aceita VTT; TXT também aceita MD). A frase sobre o visualizador entra com a E15; até lá, a ajuda diz só o que o botão faz hoje.
- **Decidido:** um Caderno aberto por aqui vai para o card "Cadernos abertos"; um material avulso vai para onde vai hoje. Nenhum leitor novo: os botões usam o que a tela Revisar, a tela Textos e o importador já fazem. A E15 troca esse destino pelo visualizador; a E13 deixa a escolha do destino num lugar só (no módulo puro), para a E15 mudar uma linha.
- **Analisar e propor no plano:** para onde vão o SRT e o TXT (a área PDF da tela Revisar, como hoje, ou a tela Textos com o arquivo já carregado), escolhendo o caminho que leva ao estudo com menos passos.

### 3.5 Atalhos rápidos
- **Decidido:** uma linha de atalhos com rótulo e uma linha curta de ajuda, gerada a partir do `NOTEBOOK_TYPE_CATALOG` (um tipo novo do catálogo ganha atalho sem mudar a tela).
- **Lição de idiomas** ("Textos · Frases · Palavras"): abre a subpágina Idiomas (3.6).
- **Lição de música:** abre o "Criar Caderno" (ou o "Criar lição", se houver um Caderno de Música aberto) já com o tipo Música e a lição Letra. A ajuda mostra o que existe: "Letra e cifra" (a cifra em Markdown, como hoje). "Partitura" e "Tablatura" entram na ajuda só quando a E08 estiver feita; a E13 deixa o texto num lugar só, para a E08 trocar.
- **Os outros tipos** (Poesia, Roteiro, Livro, Frases, Anotações, Culinária e Misto): o mesmo comportamento, com o tipo já escolhido. A demo mostra quatro atalhos e "+ mais tipos…".
- **Analisar e propor no plano:** quais atalhos ficam visíveis e quais entram em "+ mais tipos…" (proposta: Idiomas, Música, Culinária e Anotações visíveis; o resto, inclusive o Misto, no "+ mais tipos…", que abre a lista na própria tela, sem diálogo); se o atalho de um tipo que já tem Caderno aberto pergunta "Acrescentar ao Caderno aberto ou criar outro".

### 3.6 Subpágina "Idiomas"
- **Decidido:** rota nova `#/idiomas` (nome em `ROUTES`), com título, um link "Voltar ao início" e os três cartões de hoje (Textos, Frases e Palavras), com os mesmos textos e as mesmas rotas (`#/texto`, `#/frases`, `#/palavras`, que continuam funcionando direto).
- **Decidido:** a subpágina tem também "Criar Caderno de Idiomas" (o "Criar Caderno" com o tipo Idiomas já escolhido) e "Abrir progresso salvo (JSON)".
- A tela de cada modo ganha o caminho de volta para a subpágina Idiomas (ou para o início, se a pessoa entrou pelo endereço direto); propor no plano qual dos dois.

### 3.7 Rodapé e "Apoie o projeto"
- **Decidido:** o bloco com os três QR codes sai do fim de todas as telas. No lugar, uma linha no rodapé ("💜 Apoie o projeto (Pix · Bitcoin · outras)") leva a uma página própria (rota nova, por exemplo `#/apoie`), com os QR codes, os links e a cópia do endereço de Bitcoin que existem hoje, sem mudar os textos nem as imagens.
- "Sobre" e "Ajuda", na demo, ficam como lugar reservado: entram só quando existir o guia (Prompts 51 e 52). Não criar links vazios.

### 3.8 Celular e acessibilidade
- No celular, uma coluna: os três cartões em pilha, os dois painéis em pilha e os atalhos com quebra de linha; nenhum texto cortado em 320 px de largura.
- Estrutura: um `h1`, um `h2` por seção ("Lições e arquivos", "Atalhos rápidos"), `nav` com rótulo para cada grupo; botões para ações e links para rotas; ícones com `aria-hidden`; nada que dependa só da cor (cada cartão tem nome e descrição); foco visível e ordem do teclado igual à ordem visual; o foco volta para o botão que abriu cada diálogo.
- Estilos com os tokens de css/base.css (tema claro e escuro). Sem mexer na "Direção visual" (Prompt 43). A E06 vai dividir o css/screens.css: as regras novas ficam juntas, na seção da tela inicial.

## 4. Sem perder caminhos
Tabela no plano e no relatório, com cada entrada da tela atual e onde ela fica:
- Textos, Frases e Palavras → subpágina Idiomas (e o atalho "Lição de idiomas").
- Criar Caderno → cartão "Criar Caderno".
- Abrir PDF ou arquivo para estudar/revisar → "Abrir arquivo" (PDF, SRT, TXT).
- Abrir EPUB para estudar/revisar → "Abrir arquivo" (EPUB).
- Revisar Caderno (PDF) e (EPUB) → cartão "Abrir Caderno".
- Gerenciar Caderno (PDF) e (EPUB) → o lugar escolhido no 3.2.
- Abrir progresso salvo (JSON) → painel "Lições" e subpágina Idiomas.
- Apoie o projeto → linha do rodapé e página própria.
Os endereços antigos (`#/revisar?area=…`, `#/gerenciar-pdf`, `#/gerenciar-epub`, `#/texto`, `#/frases`, `#/palavras`) continuam abrindo a mesma tela, para quem tem favoritos.

## 5. Textos nos 8 idiomas
Todos os textos novos (abertura, cartões, painéis, ajuda de cada formato, atalhos, subpágina Idiomas, escolha do Caderno, rodapé e página "Apoie"), com o teste de paridade. Os textos que saem da tela e não são usados em outro lugar saem também dos catálogos de js/i18n/.

## 6. Testes (os dois lados de cada condição)
- Módulo puro: a lista das ações; os atalhos gerados do catálogo (um tipo a mais no catálogo dá um atalho a mais; os visíveis e os do "+ mais tipos…"); a escolha do Caderno com zero, um e vários Cadernos abertos.
- Tela inicial: cada cartão, botão e atalho leva ao destino certo; o atalho de música abre o "Criar Caderno" com Música e Letra; sem Caderno aberto, "Editar Caderno", "Criar lição" e "Editar lição" abrem o seletor de arquivo; com Caderno aberto, abrem a escolha.
- Subpágina Idiomas: os três cartões, "Criar Caderno de Idiomas", o progresso salvo e o "Voltar".
- "Abrir arquivo": um Caderno em PDF e em EPUB vai para "Cadernos abertos"; um PDF avulso, um EPUB avulso, um SRT e um TXT vão para o estudo, como hoje.
- Página "Apoie": os três QR codes e a cópia do endereço de Bitcoin.
- Endereços antigos continuam abrindo as mesmas telas.
- Ponta a ponta com o axe, no computador e no celular: abrir a tela inicial; criar um Caderno pelo cartão; criar uma lição pelo painel "Lições"; editar o Caderno; ir a Idiomas → Palavras e voltar; abrir um SRT pelo "Abrir arquivo"; abrir a página "Apoie". Atualizar os arquivos de e2e/ que navegavam pelo menu antigo. A cobertura não cai.

## 7. Critérios de aceitação
- A tela inicial segue a demo aprovada: as três ações do Caderno no alto, "Lições" e "Abrir arquivo" no meio, os atalhos embaixo e o "Apoie" numa linha do rodapé.
- Os três modos de idiomas ficam na subpágina Idiomas, sem mudar o que fazem.
- Nenhum caminho da tela atual se perde (tabela do item 4), e os endereços antigos continuam valendo.
- Os atalhos saem do catálogo dos tipos, e a mesma regra do que cada tipo aceita (E11 e E12) vale em toda parte.

## 8. Parar e perguntar
- Os itens "Analisar e propor no plano" do item 3.
- O texto final da abertura e dos cartões, antes de traduzir para os 8 idiomas.
- Qualquer mudança no Caderno, no progresso ou nos arquivos exportados (a E13 não muda formato).
- Qualquer coisa guardada no navegador (não é permitido: os Cadernos abertos existem só na visita).
- Ideias novas vão para o relatório.

## 9. Documentação
README.md (como começar: o Caderno primeiro e os idiomas na subpágina), docs/ARQUITETURA.md (rotas novas, módulo da tela inicial, página "Apoie"), o "Ajuste" no prompts/abertos/28-redesign-de-layout-ui-ux.md (a organização já foi feita; o 43 cuida do visual) e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e` e, antes do PR, os arquivos de ponta a ponta que a etapa mexe com `--project=webkit --repeat-each=5`, um arquivo por vez (na E12, quatro arquivos juntos fizeram o teste do Gerenciar estourar os 60 s só pela carga; sozinho, passou 5 vezes em 5). Uma falha que repete com um arquivo só é corrida real no app. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular, inclusive 320 px): comparar com a demo; percorrer todos os caminhos da tabela do item 4; navegar só com o teclado; abrir um Caderno de cada formato e um SRT.

## Git
- Branch: `feat/tela-inicial-cadernos`.
- Commit: `feat: organize the home screen around notebooks and move language modes to a subpage`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
A tela inicial (antes e depois, com capturas), a tabela do item 4, as escolhas do item 3, testes (com números), cobertura e o que muda para o Prompt 52 (como ligar a faixa do manual), a E14 (onde entra a faixa do calendário), a E15 (o destino do "Abrir arquivo"), a E16 (a lista das subtelas que a tela inicial abre), o Prompt 43, a E08 (ajuda do atalho de música), a E09 (atalhos dos tipos da pessoa) e o Prompt 46 (nome e lema).

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
