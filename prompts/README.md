# Prompts do SkillHNotes

Fonte única dos prompts desde a Decisão 34 ([DECISOES.md](../DECISOES.md)). Um arquivo por prompt; vale a posição na lista "Ordem". Os prompts que ainda vão ser executados ficam em [abertos/](abertos/), com o número da posição na fila (`abertos/01-nome.md`; no texto, "Prompt 1"), desde a renumeração da Decisão 81 (m). As antigas etapas da série E (Decisão 48) são os Prompts 1 a 13c do Bloco B: cada uma é uma etapa pequena da nova visão e termina pedindo o ciclo 05, que valida a etapa e detalha as seguintes. Os prompts já executados ficam em [feitos/](feitos/), com o nome e o número de quando foram executados (numerados e da série E): o PR de cada prompt marca a caixa "Feito" e move o arquivo de `abertos/` para `feitos/` (contrato, item 8). Como os números novos repetem números antigos, um prompt feito é citado com "(feito)" (por exemplo, "o Prompt 16 (feito)"); os ids E (E13) não se repetem. A tabela "número antigo → número novo" está no fim deste arquivo.

## Como executar, passo a passo

Para uma revisão sem implementar a fila, use o [roteiro de auditoria de continuidade](planejamento/auditoria/README.md). O roteiro tem critérios próprios de leitura e encerramento. Os passos de implementação abaixo se aplicam à fila de entregas.

1. Atualizar a `main` local (`git checkout main` e `git pull`) e conferir que `npm run check` passa.
2. Abrir o Claude Code na raiz do repositório e pedir: `Execute o prompt prompts/abertos/NN-nome.md`.
3. A IA lê este README (contrato abaixo), o `CLAUDE.md` e o prompt, faz o levantamento e apresenta um plano. Aprovar ou ajustar.
4. A IA implementa, roda `npm run check`, marca `- [x] Feito` no próprio arquivo do prompt, move o arquivo de [abertos/](abertos/) para [feitos/](feitos/) (com o link da lista "Ordem" e as outras referências atualizadas) e abre o PR (com sua autorização para o push).
5. Revisar o PR, esperar a CI e mesclar. Depois, marcar a caixa do prompt na lista de conferência do Notion.
6. Seguir a ordem da lista, incluindo partes e ciclos. Não pular prompts.

## Contrato de execução (vale para todos os prompts)

A [Decisão 96](../prompts/planejamento/otimizacao-desenvolvimento-ia.md) prevê consolidar o procedimento comum em `prompts/CONTRATO.md` na Estabilização 13. Até essa entrega, vale o contrato abaixo. A adoção do modelo será progressiva nos ciclos previstos, mantendo IDs, ordem, dependências e partes.

A [matriz da auditoria](planejamento/contexto/auditoria-tecnica-2026-12-18.md) fundamenta os critérios individuais da Decisão 94. Incorporá-los ao corpo ao reescrever cada prompt. Descrever objetivo, estado, dependências, escopo e exclusões, contratos, fluxos e cancelamento, privacidade, acessibilidade, testes, documentação, questões abertas e encerramento. Referências flexíveis em palavras — até 400 para correções, 400–900 para trabalho comum e 900–1.500 para vários contratos. Acima de 1.500 avaliar divisão, acima de 2.000 revisar escopo. Priorizar entregas independentes e evitar repetir o contrato comum.

Antes de cada prompt e de cada parte, apresentar um único quadro de decisões. Para cada questão, indicar estado (confirmada, aberta ou adiada), evidência, alternativas incluindo manter como está, consequências, recomendação, bloqueio e critério de aceite. Preservar as respostas e observações do dono. Só reabrir uma confirmação diante de conflito real ou evidência nova, identificando a divergência. Indicar o marco de retomada das adiadas e pedir decisão apenas sobre as abertas que bloqueiam o trabalho.

| Questão e estado      | Evidência    | Alternativas e consequências | Recomendação | Bloqueio ou retomada | Aceite      |
| --------------------- | ------------ | ---------------------------- | ------------ | -------------------- | ----------- |
| Uma linha por decisão | Fonte e data | Incluir manter como está     | Motivo       | Condição             | Verificação |

Se o prompt e este contrato divergirem, vale o mais restritivo; se o prompt divergir do código ou de uma decisão de DECISOES.md, parar e perguntar.

1. **Ler antes:** `CLAUDE.md`, a fase do plano citada e os arquivos do "Levantamento". O DECISOES.md é lido em duas fases: primeiro o índice "Decisões em vigor, por tema"; depois, por inteiro, só as decisões que o prompt cita e as que o índice aponta para o assunto dele (Decisão 78).
2. **Pré-condições:** o prompt anterior está com "Feito" marcado e mesclado na `main`, e `npm run check` passa. Se algo falhar, parar e relatar.
3. **Nomes que mudaram:** desde o Prompt 16, os identificadores estão em inglês ([nomes.md](nomes.md)); depois do Prompt 32, os campos dos formatos também. Os prompts escritos antes disso continuam com os nomes antigos até serem revisados: o prompt que for escrito ou ajustado (num ciclo 05 ou na revisão antes de executar) passa a usar os nomes atuais, sem PR só para isso. Se o prompt citar um nome que não existe mais, usar o equivalente atual e registrar no relatório; sem equivalente claro, perguntar. **Ajustes:** um prompt com blocos "Ajuste…" no topo é reescrito antes de executar, no ciclo 05 que o prepara ou no plano do próprio prompt, com aprovação: os ajustes entram no corpo e os blocos saem, para o prompt não dizer duas coisas diferentes (Decisão 78).
4. **Plano antes de editar:** plano curto (arquivos, riscos, testes, versão) e aguardar aprovação. "Aguardar aprovação" e "decidir com o dono do projeto" são paradas obrigatórias.
5. **Escopo:** fazer só o que o prompt pede. Nada de uma rodada antes de a anterior fechar (extensões a partir do 42, aprendizagem a partir do 50; exceção: o Prompt 31, no Bloco D). Melhorias fora do escopo vão para o relatório.
6. **Regras de todo PR** (`CLAUDE.md`): branch nova a partir da `main` (exceção: 32 e 33, contra `release/4.0.0`); versão nova em `package.json`, `package-lock.json`, `js/config.js` e `sw.js`, com entrada no CHANGELOG, quando o PR muda um arquivo publicado do app (PR só de documentação escreve na seção "Não lançado", Decisão 62); arquivos novos de `js/` e `css/` em `APP_FILES`; textos novos nos 8 idiomas, com teste; PDF e EPUB juntos; CSP atualizada quando mudar CDN, API ou script; documentação técnica e formato atualizados; nada de telemetria nem de dados guardados no site; a promessa de uso sem rede só a partir do Prompt 40 (Decisão 54).
7. **Testes:** os dois lados de cada condição; a cobertura não cai; fluxo novo de tela ganha teste de ponta a ponta a partir do Prompt 18 (feito). Defeito antigo encontrado vira PR `fix/...` próprio, salvo se bloquear o prompt.
8. **Pronto quando:** `npm run check` passa; a validação manual foi feita ou ficou registrada como pendente; o plano marca `[x]` só o que foi comprovado; a caixa "Feito" do arquivo do prompt está marcada e o arquivo foi movido de `prompts/abertos/` para `prompts/feitos/` no mesmo PR, com os links que apontavam para ele (lista "Ordem", `DECISOES.md`, planejamento e outros prompts) atualizados; o PR foi aberto com o template. Não fazer push nem criar tag sem autorização.
9. **Relatório final:** o que foi feito, arquivos, testes (com números), pendências, decisões, riscos e o que o próximo prompt precisa saber.
10. **Continuidade:** siga a regra de encerramento em `CLAUDE.md` e `AGENTS.md`. Indique o próximo prompt e termine com o comando pronto para copiar, respeitando as pré-condições e a ordem da fila. Quando o prompt abre um PR, o comando só vem depois de o dono do projeto mesclar e de a IA conferir o merge; antes, só o que falta.

## Padrão das etapas E (Decisão 78)

Vale para os Prompts 1 a 13c do Bloco B (as antigas etapas E, escritas ou revistas a partir da E14) e para as etapas que os ciclos 05 escreverem. Cada um diz "Segue o padrão das etapas E" e escreve só o que for diferente ou a mais. Se o prompt e o padrão divergirem, vale o prompt, e a divergência vai para o relatório.

1. **Pré-condições:** a etapa anterior da fila e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Entre partes de uma mesma etapa, exigir o merge da parte anterior e reservar o ciclo 05 para depois do merge da última parte. Mudança de tela começa por uma demo em imagem aprovada pelo dono do projeto (Decisão 74). Se o plano passar do tamanho de um PR revisável, parar e propor a divisão; quando o prompt já traz a divisão, cada parte é um PR com a própria versão.
2. **Levantamento:** ler a descrição do PR da etapa anterior (`gh pr list --state merged` para achar o número, `gh pr view <número>`) e o "Diário de aprendizado" do PLANO-EVOLUCAO.md. Regra 68(d): a lógica num módulo puro de `js/study/`, a tela em `js/screens/` e as partes em `js/ui/`, preservando os contratos dos arquivos que o Prompt 2 (a antiga E07) divide (`js/ui/openNotebooks.js`, `js/screens/ManageNotebookScreen.js`). Usar superpowers:test-driven-development. Nada de /cartographer:audit.
3. **Estilo e acessibilidade:** tokens de `css/settings/tokens.css` (claro e escuro), nada que dependa só da cor, teclado em tudo, foco visível e de volta para quem abriu, diálogos por `openDialog`. O visual definitivo é do Prompt 28.
4. **Textos:** nos 8 idiomas, com o teste de paridade; os que saem e não são usados em outro lugar saem também dos catálogos de `js/i18n/`.
5. **Testes:** os dois lados de cada condição; ponta a ponta com o axe, no computador e no celular, para cada fluxo de tela novo ou mudado; a cobertura não cai.
6. **Parar e perguntar:** os itens "Analisar e propor no plano"; qualquer campo novo no Caderno, no progresso ou nos arquivos exportados (regra dos formatos do `CLAUDE.md`); qualquer coisa guardada no navegador. Ideias novas vão para o relatório.
7. **Validação:** `npm run check` e `npm run test:e2e`; antes do PR, os arquivos de ponta a ponta que a etapa mexe com `--project=webkit --repeat-each=5`, **um arquivo por vez** (na E12, quatro arquivos juntos estouraram os 60 s só pela carga; uma falha que repete com um arquivo só é corrida real no app); `npm run epubcheck` quando a etapa mexe no Caderno, no PDF ou no EPUB; superpowers:verification-before-completion antes de declarar pronto; no navegador, claro, escuro e celular (inclusive 320 px), com o roteiro manual do prompt.
8. **Git:** a branch e o commit que o prompt indica. Funcionalidade sobe o segundo número, com a entrada do CHANGELOG; só documentação vai para "Não lançado", sem subir a versão (Decisão 62). PR contra a `main` com o template. Não fazer push sem autorização.
9. **Relatório final:** o do item 9 do contrato, com capturas da tela, testes e cobertura com números e o que muda para os prompts que o próprio prompt cita.
10. **Depois do merge** (da última parte, se houver divisão): executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.

## Ordem

**Prioridade vigente (Decisão 86).** Concluir a [Estabilização 00–14](estabilizacao/README.md) antes da parte 2b do Prompt 3. A rodada usa identificadores e pastas próprios, sem alterar os 74 números ativos da base auditada. O complemento de comparação por linhas entra apenas depois do Editor Markdown. O ciclo 05 ocorre depois de cada etapa principal completa do Bloco B.

**Histórico das questões da Decisão 80**, em [decisoes/](decisoes/README.md), um arquivo por questão, com a [análise da fila](planejamento/saidas/80-analise-da-fila.md). As nove foram respondidas em 17/12/2026 e viraram a Decisão 81: o Bloco B foi reescrito sob o layout da Decisão 80, os Blocos C a G ganharam um ajuste curto no topo dos prompts afetados (a reescrita completa vem no ciclo 05 antes de cada bloco), e os Prompts 32, 33, 87 e a E20 foram encerrados (em [feitos/](feitos/)). A renumeração em sequência direta (1, 2, 3…), com a pasta `prompts/abertos/`, foi feita no PR seguinte (Decisão 81m), com a tabela "número antigo → número novo" no fim deste arquivo. Nos prompts ainda não reescritos, "lição" na parte que a pessoa vê se lê "conteúdo" depois da etapa base (Decisão 81j).

- [x] [01 — Formato do conteúdo avulso para todos os tipos](decisoes/01-formato-do-conteudo-avulso.md)
- [x] [02 — Cartões de tipos que ainda não existem por inteiro](decisoes/02-cartoes-de-tipos-ainda-incompletos.md)
- [x] [03 — Posição e divisão da etapa da Decisão 80 na fila (telas antes ou depois)](decisoes/03-posicao-da-etapa-na-fila.md)
- [x] [04 — "Lição" → "Conteúdo" no PDF, no EPUB e na recuperação](decisoes/04-licao-conteudo-nos-arquivos.md)
- [x] [05 — A Nota de cada conteúdo e as "Notas" do Destaque](decisoes/05-nota-de-cada-conteudo.md)
- [x] [06 — A E04 (notas como páginas) depois da Nota de cada conteúdo](decisoes/06-e04-notas-como-paginas.md)
- [x] [07 — Tipos novos Documentação e Diário: catálogo, corpo em Markdown e data](decisoes/07-tipos-documentacao-e-diario.md)
- [x] [08 — O Prompt 76 e o conteúdo avulso](decisoes/08-prompt-76-e-o-conteudo-avulso.md)
- [x] [09 — Quando reescrever os Prompts 34 a 36](decisoes/09-reescrita-dos-prompts-34-a-36.md)

**Também antes:** a rodada de planejamento da nova visão, em [planejamento/](planejamento/README.md) (01 a 04 feitos; o ciclo 05 vem depois de cada etapa do Bloco B e antes de cada bloco seguinte). As próximas etapas e o horizonte estão no [PLANO-EVOLUCAO.md](../PLANO-EVOLUCAO.md).

A ordem é a posição na lista, em blocos (Decisão 49). O número de cada prompt aberto é a posição dele na fila; os feitos mantêm o número de quando foram executados. O lançamento 4.0.0 se apresenta como "SkillHNotes 1.0" (Decisão 52). Extensões: [PLANO-EXTENSOES.md](../PLANO-EXTENSOES.md). Aprendizagem: [PLANO-APRENDIZAGEM.md](../PLANO-APRENDIZAGEM.md).

### Bloco A: base técnica

O Prompt 15 foi dividido em duas partes no planejamento 04. O Prompt 51 (o antigo 66) pode subir para depois do 16 (feito), se o dono do projeto decidir; até lá, fica no Bloco G.

- [x] [15 — Base de qualidade (1/2): i18n, diálogos e aviso dos arquivos da versão 3](feitos/15-base-de-qualidade-1-2-i18n-dialogos-e-aviso.md)
- [x] [15 — Base de qualidade (2/2): lógica fora das telas, cobertura e Husky](feitos/15-base-de-qualidade-2-2-logica-cobertura-e-husky.md)
- [x] [17 — CI: segurança e cobertura de cada PR](feitos/17-ci-seguranca-e-cobertura-de-cada-pr.md)
- [x] [18 — CI: testes em navegador real e validação dos arquivos](feitos/18-ci-testes-em-navegador-real-e-validacao.md)
- [x] [16 — Identificadores do código em inglês (sem mudar os formatos)](feitos/16-identificadores-do-codigo-em-ingles.md)

### Bloco B: Caderno e nova visão

**Histórico até a Decisão 78.** O ciclo 05 da E01 (11/12/2026) reviu o Prompt 20: nomes atuais, a próxima data pelo módulo da E01 e o módulo novo `js/study/lesson-review.js`. O ciclo 05 da E02 (11/12/2026) dividiu a E03 em duas partes (modelo e arquivos; telas), com os nomes atuais, e o ciclo seguinte vem depois da 2/2. Durante a E03 (1/2), o dono do projeto pôs a E10 (nome do Caderno e dos arquivos, Decisão 70) entre as duas partes, e a E08 (blocos de música) e a E09 (campos personalizados), da Decisão 69, depois da E05. Durante a E03 (2/2), o dono do projeto pediu a E11 (criar Caderno na tela inicial, escrever as lições no app e o que cada tipo aceita, Decisão 71), logo depois do ciclo 05 da E03 e antes da E04, porque o foco do app agora é o Caderno. O ciclo 05 da E03 (12/12/2026) manteve a ordem, conferiu a E11 com o código e registrou a revisão dos Prompts 34 a 36, cuja reorganização fica para o ciclo antes do Bloco C (Decisão 72). Durante a E11, o dono do projeto pediu a E12 ("Editar Caderno", com o aviso de tipo restrito, "Tornar Misto" e "Desfazer", Decisão 73), logo depois da E11 e antes da E04. O ciclo 05 da E11 (12/12/2026) manteve a ordem e conferiu a E12 com o código. Durante a E12, o dono do projeto aprovou a demo da tela inicial organizada pelo Caderno e pediu o manual no topo, o visualizador de arquivos, o calendário das revisões e o cuidado com as subtelas (Decisão 74): E13, E14, E15 e E16, logo depois da E12 e antes da E04. A E15 substitui os Prompts 32 e 33. Ainda durante a E12, o dono do projeto pediu o modo de revisão por lição e o limite de lições do Caderno (Decisão 75): E17, depois da E16 e antes da E04. O ciclo 05 da E12 (12/12/2026) manteve a ordem e conferiu a E13 com o código. Durante a E13, o dono do projeto dividiu a etapa em duas partes (a 2/2 traz a escolha do Caderno) e pediu a leitura de livros com narração, ferramentas e destaques, com o tipo inicialmente chamado Leitura (agora Destaque, Decisão 79, E18), os quadrinhos e mangás em CBZ, com menu de páginas e destaques de imagem (E19, o CBR só com a biblioteca aprovada) e o nome "Marcador" para o progresso salvo (E20): Decisões 76 e 77, depois da E17 e antes da E04.

- [x] [14 — Palavras repetidas entre lições do Caderno](feitos/14-palavras-repetidas-entre-licoes-do-caderno.md)
- [x] [19 — Verificar se há voz instalada para o idioma do material](feitos/19-verificar-se-ha-voz-instalada.md)
- [x] [E01 — Modo de revisão do Caderno e "Estudar esta lição"](feitos/E01-modo-de-revisao-do-caderno-e-estudar-esta-licao.md)
- [x] [20 — Revisão do Caderno: regras e funções puras](feitos/20-revisao-do-caderno-regras-e-funcoes-puras.md)
- [x] [21 — "Salvar meu Caderno": download simplificado](feitos/21-salvar-meu-caderno-download-simplificado.md)
- [x] [22 — Revisão do Caderno: estudar a lição e baixar a versão nova](feitos/22-revisao-do-caderno-estudar-a-licao-e.md)
- [x] [23 — Bibliotecas de PDF e piso de navegadores (Fase S)](feitos/23-bibliotecas-de-pdf-e-piso-de-navegadores.md)
- [x] [24 — Operações do Gerenciar Caderno e mapa de páginas](feitos/24-operacoes-do-gerenciar-caderno-e-mapa-de.md)
- [x] [25 — Gerenciar Caderno em PDF e menu dividido por formato](feitos/25-gerenciar-caderno-em-pdf-e-menu-dividido.md)
- [x] [26 — Gerenciar Caderno em EPUB](feitos/26-gerenciar-caderno-em-epub.md)
- [x] [E02 — Notas pessoais, Markdown simples e links internos](feitos/E02-notas-pessoais-markdown-e-links-internos.md)
- [x] [E03 — Tipos de Caderno e de lição (1/2): catálogo, modelo, PDF, EPUB e recuperação](feitos/E03-tipos-de-caderno-e-de-licao-1-2-modelo-e-arquivos.md)
- [x] [E10 — Nome do Caderno e dos arquivos: o nome do arquivo aberto e o "Renomear"](feitos/E10-nome-do-caderno-e-dos-arquivos.md) (Decisão 70)
- [x] [E03 — Tipos de Caderno e de lição (2/2): escolher o tipo, os campos e as etiquetas nas telas](feitos/E03-tipos-de-caderno-e-de-licao-2-2-telas.md)
- [x] [E11 — Criar Caderno na tela inicial, escrever as lições no app e o que cada tipo aceita](feitos/E11-criar-caderno-na-tela-inicial.md) (Decisão 71)
- [x] [E12 — "Editar Caderno": tipo restrito, "Tornar Misto" e "Desfazer"](feitos/E12-editar-caderno-tipo-restrito-e-misto.md) (Decisão 73)
- [x] [E13 — Tela inicial organizada pelos Cadernos e subpágina de Idiomas](feitos/E13-tela-inicial-organizada-pelos-cadernos.md) (Decisão 74a)
- [x] [1 — CSS dividido por área](feitos/01-css-dividido-por-area.md) (Decisões 67 e 82; 3.42.1)
- [x] [2 — Telas em JS divididas por responsabilidade](feitos/02-telas-em-js-divididas-por-responsabilidade.md) (Decisão 68; 3.42.2 e 3.42.3)
- [x] [2a — Correções do estudo achadas na revisão do Prompt 2](feitos/02a-correcoes-do-estudo.md) (ciclo 05 do Prompt 2; correção, sem ciclo 05 depois; 3.42.4)
- [ ] [3 — Fluxo por conteúdo (etapa base): tela inicial, editor geral, conteúdo avulso, Nota e "Conteúdo"](abertos/03-fluxo-por-conteudo-etapa-base.md) (Decisões 80 e 81; E20 incorporada, falta apenas 2b após a Estabilização 14)
- [ ] [4 — Calendário de revisões: o que revisar hoje e nos próximos dias](abertos/04-calendario-de-revisoes.md) (Decisão 74b)
- [ ] [5 — Visualizador de arquivos: abrir, ver e usar o trecho](abertos/05-visualizador-de-arquivos.md) (Decisões 74f e 94, em duas partes. Substitui os antigos Prompts 32 e 33)
- [ ] [6 — Subtelas da tela inicial: cada caminho com a mesma organização](abertos/06-subtelas-da-tela-inicial.md) (Decisão 74c)
- [ ] [7 — Etiquetas de funcionalidade por conteúdo, revisão por conteúdo, limite e "Editar caderno" em dois níveis](abertos/07-etiquetas-revisao-e-limite-por-conteudo.md) (Decisões 75 e 81g; em duas partes)
- [ ] [8 — Leitura de livros com narração, destaques e o conteúdo Destaque](abertos/08-leitura-de-livros-com-narracao-e-destaques.md) (Decisão 76; em duas partes, Decisão 78)
- [ ] [9 — Quadrinhos e mangás: ler CBZ (e CBR, se aprovado), com menu de páginas e destaques](abertos/09-quadrinhos-e-mangas-cbz.md) (Decisão 76d; em duas partes, Decisão 78)
- [ ] [10 — Editor Markdown completo, no estilo do Joplin: notas, Nota, Documentação e Diário](abertos/10-editor-markdown-completo.md) (Decisões 66, 81f e 94, em três partes)
- [ ] [Complemento obrigatório após o merge do 10 e seu ciclo 05 — comparar linhas e trechos](estabilizacao/abertos/comparacao-por-linhas.md) (Decisão 88)
- [ ] [11 — Blocos de música no editor: tablaturas e partituras](abertos/11-blocos-de-musica-no-editor.md) (Decisão 69c)
- [ ] [12 — Campos personalizados do Caderno](abertos/12-campos-personalizados-do-caderno.md) (Decisão 69d)
- [ ] [13 — Conteúdo livre: editor de texto e regras customizáveis](abertos/13-conteudo-livre.md) (Decisões 65 e 81e)
- [ ] [13a — Tipos de conteúdo criados pela pessoa (modelos)](abertos/13a-tipos-de-conteudo-criados-pela-pessoa.md) (questão [10](decisoes/10-tipos-criados-pela-pessoa.md); antes dos Prompts 31 e 32)
- [ ] [13b — Diagrama XML: editor de diagramas no estilo do draw.io, simples e acessível](abertos/13b-diagrama-xml.md) (Decisão 84; questão [11](decisoes/11-diagrama-xml-e-mapas-mentais.md))
- [ ] [13c — Mapa mental: documento com texto em Markdown e mapas mentais, no fluxo do AFFiNE](abertos/13c-mapas-mentais.md) (Decisão 84; fecha o Bloco B, antes dos Prompts 31 e 32)

A Decisão 79 antecipa os Prompts 1 e 2 (as antigas E06 e E07) antes do calendário (Prompt 4), e a Decisão 81 (k) põe a etapa base da Decisão 80 (Prompt 3) logo depois do 2 e o Conteúdo livre (Prompt 13, a antiga E04) antes de 13a. Executar o ciclo 05 após o merge de cada etapa completa, inclusive a E13 e os Prompts 1 e 2. Nos Prompts 3, 5, 7, 8, 9, 10, 13b e 13c, concluir todas as partes antes do ciclo correspondente. Depois do 13a (tipos criados pela pessoa, pedido do dono em 17/12/2026), os Prompts 13b (Diagrama XML) e 13c (Mapa mental), pedidos do dono em 18/12/2026 (Decisão 84), encerram o Bloco B. A [E20](feitos/E20-marcador-o-progresso-salvo.md) foi incorporada ao Prompt 3 (Decisão 81l).

### Bloco C: idiomas e materiais

Os Prompts 19 a 21 (os antigos 34 a 36) foram revistos no ciclo 05 da E03 ([análise](planejamento/saidas/05-ciclo-e03-materiais-com-origem.md)) e são reorganizados no ciclo 05 antes deste bloco (Decisões 72 e 81j); até lá, valem com o ajuste da Decisão 81 no topo. Os antigos Prompts [32](feitos/32-escolher-o-trecho-de-arquivos-externos-txt.md) e [33](feitos/33-escolher-o-trecho-de-arquivos-externos-epub.md) foram encerrados, substituídos pelo Prompt 5, a antiga E15 (Decisão 81l).

- [ ] [14 — Dicionários de fonética (IPA) e consulta no navegador](abertos/14-dicionarios-de-fonetica-ipa-e-consulta-no.md)
- [ ] [15 — Fonética no modo Palavras: opção, tela e formato](abertos/15-fonetica-no-modo-palavras-opcao-tela-e.md)
- [ ] [16 — Fonética no PDF, no EPUB e no Caderno](abertos/16-fonetica-no-pdf-no-epub-e-no.md)
- [ ] [17 — Escrita da interface em japonês: 漢字かな, ひらがな ou カタカナ](abertos/17-escrita-da-interface-em-japones-ou.md)
- [ ] [18 — Rōmaji como entrada: ler com a voz japonesa e responder digitando](abertos/18-romaji-como-entrada-ler-e-digitar.md)
- [ ] [19 — Materiais com origem (1/3): base comum, letras de música, poema e meu texto](abertos/19-materiais-com-origem-1-3-base-e-letras-de-musica.md)
- [ ] [20 — Materiais com origem (2/3): livro, filme, série, vídeo e discurso](abertos/20-materiais-com-origem-2-3-livro-filme-serie-e-video.md)
- [ ] [21 — Materiais com origem (3/3): tradução embaixo de cada linha, completar o texto, estrofes e anotações](abertos/21-materiais-com-origem-3-3-traducao-completar-e-estrofes.md)
- [ ] [22 — Coreano: romanização na leitura, nas letras e na entrada](abertos/22-coreano-romanizacao-na-leitura-nas-letras-e-na-entrada.md)
- [ ] [23 — Idiomas novos: grego, latim, turco, indonésio e malaio](abertos/23-idiomas-novos-grego-latim-turco-indonesio-e-malaio.md)
- [ ] [24 — Camadas do texto: forma latina em cima, original e tradução embaixo](abertos/24-camadas-do-texto-forma-latina-original-e-traducao.md)
- [ ] [25 — Textos sagrados com referências: Bíblia, Alcorão e outros livros](abertos/25-textos-sagrados-com-referencias.md)
- [ ] [26 — Prova de conceito das vozes em outros idiomas (TTS)](abertos/26-prova-de-conceito-das-vozes-em-outros.md)
- [ ] [27 — Vozes em outros idiomas: integrar o que foi aprovado ou encerrar](abertos/27-vozes-em-outros-idiomas-integrar-o-que.md)

### Bloco D: lançamento 4.0.0 ("SkillHNotes 1.0")

O Prompt 31 (o antigo 65) vem antes do 32 (o antigo 46) (Decisões 49 e 51).

- [ ] [28 — Redesign de layout (UI/UX)](abertos/28-redesign-de-layout-ui-ux.md)
- [ ] [29 — Revisão final de arquitetura e qualidade do código](abertos/29-revisao-final-de-arquitetura-e-qualidade-do.md)
- [ ] [30 — Validação manual em aparelhos e leitores reais](abertos/30-validacao-manual-em-aparelhos-e-leitores-reais.md)
- [ ] [31 — Contrato dos formatos: JSON Schema e arquivos de referência congelados](abertos/31-contrato-dos-formatos-json-schema-e-arquivos.md)
- [ ] [32 — Rebrand para SkillHNotes e formato final (1/2 do lançamento 4.0.0)](abertos/32-rebrand-para-skillhnotes-e-formato-final.md)
- [ ] [33 — Remover a leitura de formatos antigos (2/2 do lançamento 4.0.0)](abertos/33-remover-a-leitura-de-formatos-antigos.md)

### Bloco E: documentação, guia e instalação

- [ ] [34 — Documentação técnica (1/2): estrutura, inglês e migração de docs/](abertos/34-documentacao-tecnica-1-2-estrutura-ingles-e.md)
- [ ] [35 — Documentação técnica (2/2): português, espanhol e teste das três pastas](abertos/35-documentacao-tecnica-2-2-portugues-espanhol-e.md)
- [ ] [36 — READMEs em três idiomas e histórico do projeto](abertos/36-readmes-em-tres-idiomas-e-historico-do.md)
- [ ] [37 — Guia de uso (1/2): conteúdo-fonte e geração do PDF e do EPUB](abertos/37-guia-de-uso-1-2-conteudo-fonte.md)
- [ ] [38 — Guia de uso (2/2): 8 idiomas e botão no topo](abertos/38-guia-de-uso-2-2-8-idiomas.md)
- [ ] [39 — Dois vídeos demonstrativos (desktop e celular)](abertos/39-dois-videos-demonstrativos-desktop-e-celular.md)
- [ ] [40 — App instalado pelo navegador: instalação, arquivos e aviso de versão nova](abertos/40-app-instalado-pelo-navegador-instalacao-arquivos-e.md)
- [ ] [41 — Revisão final da documentação, arquivos do guia e fechamento do plano](abertos/41-revisao-final-da-documentacao-arquivos-do-guia.md)

### Bloco F: extensões

- [ ] [42 — Abertura da rodada de extensões: conferir o plano e as regras das lojas](abertos/42-abertura-da-rodada-de-extensoes-conferir-o.md)
- [ ] [43 — Base comum (1/2): porta de plataforma, empacotamento e script de tema fora do HTML](abertos/43-base-comum-porta-de-plataforma-e-empacotamento.md)
- [ ] [44 — Base comum (2/2): lembretes por calendário (.ics) e página de privacidade](abertos/44-base-comum-calendario-ics-e-privacidade.md)
- [ ] [45 — Extensão (1/4): pacote MV3 para Chrome, Edge e Firefox com o app completo e lançamento por tag](abertos/45-extensao-pacote-mv3-e-lancamento-por-tag.md)
- [ ] [46 — Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"](abertos/46-extensao-janela-rapida-painel-lateral-e-selecao.md)
- [ ] [47 — Extensão (3/4): agenda opcional, alarmes e notificações](abertos/47-extensao-agenda-alarmes-e-notificacoes.md)
- [ ] [48 — Extensão (4/4): avisos, lojas e lançamento](abertos/48-extensao-avisos-lojas-e-lancamento.md)
- [ ] [49 — Validação cruzada (site e extensões) e fechamento da rodada](abertos/49-validacao-cruzada-e-fechamento-da-rodada-de-extensoes.md)

### Bloco G: aprendizagem

O antigo [87](feitos/87-ouvir-e-lembrar-revisao-por-audio-em.md) foi encerrado (Decisões 49 e 81l).

- [ ] [50 — Abertura da rodada de aprendizagem: conferir o plano e confirmar as decisões](abertos/50-abertura-da-rodada-de-aprendizagem-conferir-o.md)
- [ ] [51 — Tipos em JSDoc conferidos pelo TypeScript, sem build](abertos/51-tipos-em-jsdoc-conferidos-pelo-typescript-sem.md)
- [ ] [52 — Histórico de revisões por lição: campo opcional e funções puras](abertos/52-historico-de-revisoes-por-licao-campo-opcional.md)
- [ ] [53 — Estatísticas de estudo no app, no PDF e no EPUB](abertos/53-estatisticas-de-estudo-no-app-no-pdf.md)
- [ ] [54 — Prova de conceito do FSRS (isolada)](abertos/54-prova-de-conceito-do-fsrs-isolada.md)
- [ ] [55 — Revisão adaptativa: integrar o FSRS como opção ou encerrar](abertos/55-revisao-adaptativa-integrar-o-fsrs-como-opcao.md)
- [ ] [56 — Glossário do Caderno (1/2): função pura e tela](abertos/56-glossario-do-caderno-1-2-funcao-pura.md)
- [ ] [57 — Glossário do Caderno (2/2): PDF, EPUB e TSV](abertos/57-glossario-do-caderno-2-2-pdf-epub.md)
- [ ] [58 — Materiais com origem: coleções, índice na ordem e por tema, referência e palavras do material](abertos/58-materiais-com-origem-colecoes-indice-por-tema-e-referencia.md)
- [ ] [59 — Jardim de lições no painel do Caderno](abertos/59-jardim-de-licoes-no-painel-do-caderno.md)
- [ ] [60 — Estilo do Caderno e "Por que estou estudando"](abertos/60-estilo-do-caderno-e-por-que-estou-estudando.md)
- [ ] [61 — Lição para mandar a alguém](abertos/61-licao-para-mandar-a-alguem.md)
- [ ] [62 — Escrever com as palavras novas](abertos/62-escrever-com-as-palavras-novas.md)
- [ ] [63 — Karaokê com letras sincronizadas e diálogo com duas vozes](abertos/63-karaoke-e-dialogo-com-duas-vozes.md)
- [ ] [64 — Memorizar pela primeira letra](abertos/64-memorizar-pela-primeira-letra.md)
- [ ] [65 — Cartões para imprimir e frase do dia do Caderno](abertos/65-cartoes-para-imprimir-e-frase-do-dia.md)
- [ ] [66 — Fila do dia nos Cadernos abertos e meta escolhida pela pessoa](abertos/66-fila-do-dia-e-meta-escolhida-pela-pessoa.md)
- [ ] [67 — Mover e copiar lições entre Cadernos](abertos/67-mover-e-copiar-licoes-entre-cadernos.md)
- [ ] [68 — Adiar lições e modo férias](abertos/68-adiar-licoes-e-modo-ferias.md)
- [ ] [69 — Busca nos Cadernos abertos](abertos/69-busca-nos-cadernos-abertos.md)
- [ ] [70 — Estudo rápido de 5 minutos e continuar de onde parei](abertos/70-estudo-rapido-e-continuar-de-onde-parei.md)
- [ ] [71 — Gravar a própria voz e comparar no shadowing](abertos/71-gravar-a-propria-voz-e-comparar-no.md)
- [ ] [72 — Capturar expressões no leitor sem interromper a leitura](abertos/72-capturar-expressoes-no-leitor-sem-interromper-a.md)
- [ ] [73 — Validação em aparelhos reais e fechamento da rodada](abertos/73-validacao-em-aparelhos-reais-e-fechamento-da.md)

## Número antigo → número novo (Decisão 81m, 17/12/2026)

A fila foi renumerada em sequência direta, na ordem da lista acima. Os prompts feitos continuam em `feitos/` com o número de quando foram executados. Textos históricos (o diário do PLANO-EVOLUCAO.md, as decisões, os prompts feitos, os relatórios em `planejamento/saidas/`) e os comentários do código continuam com os números antigos: use esta tabela para lê-los.

| Número antigo | Número novo | Prompt                                                                                                   |
| ------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| E06           | 1           | CSS dividido por área                                                                                    |
| E07           | 2           | Telas em JS divididas por responsabilidade                                                               |
| E21           | 3           | Fluxo por conteúdo (etapa base): tela inicial, editor geral, conteúdo avulso, Nota e "Conteúdo"          |
| E14           | 4           | Calendário de revisões: o que revisar hoje e nos próximos dias                                           |
| E15           | 5           | Visualizador de arquivos: abrir, ver e usar o trecho                                                     |
| E16           | 6           | Subtelas da tela inicial: cada caminho com a mesma organização                                           |
| E17           | 7           | Etiquetas de funcionalidade por conteúdo, revisão por conteúdo, limite e "Editar caderno" em dois níveis |
| E18           | 8           | Leitura de livros com narração, destaques e o conteúdo Destaque                                          |
| E19           | 9           | Quadrinhos e mangás: ler CBZ (e CBR, se aprovado), com menu de páginas e destaques                       |
| E05           | 10          | Editor Markdown completo, no estilo do Joplin: notas, Nota, Documentação e Diário                        |
| E08           | 11          | Blocos de música no editor: tablaturas e partituras                                                      |
| E09           | 12          | Campos personalizados do Caderno                                                                         |
| E04           | 13          | Conteúdo livre: editor de texto e regras customizáveis                                                   |
| 27            | 14          | Dicionários de fonética (IPA) e consulta no navegador                                                    |
| 28            | 15          | Fonética no modo Palavras: opção, tela e formato                                                         |
| 29            | 16          | Fonética no PDF, no EPUB e no Caderno                                                                    |
| 30            | 17          | Escrita da interface em japonês: 漢字かな, ひらがな ou カタカナ                                          |
| 31            | 18          | Rōmaji como entrada: ler com a voz japonesa e responder digitando                                        |
| 34            | 19          | Materiais com origem (1/3): base comum, letras de música, poema e meu texto                              |
| 35            | 20          | Materiais com origem (2/3): livro, filme, série, vídeo e discurso                                        |
| 36            | 21          | Materiais com origem (3/3): tradução embaixo de cada linha, completar o texto, estrofes e anotações      |
| 37            | 22          | Coreano: romanização na leitura, nas letras e na entrada                                                 |
| 38            | 23          | Idiomas novos: grego, latim, turco, indonésio e malaio                                                   |
| 39            | 24          | Camadas do texto: forma latina em cima, original e tradução embaixo                                      |
| 40            | 25          | Textos sagrados com referências: Bíblia, Alcorão e outros livros                                         |
| 41            | 26          | Prova de conceito das vozes em outros idiomas (TTS)                                                      |
| 42            | 27          | Vozes em outros idiomas: integrar o que foi aprovado ou encerrar                                         |
| 43            | 28          | Redesign de layout (UI/UX)                                                                               |
| 44            | 29          | Revisão final de arquitetura e qualidade do código                                                       |
| 45            | 30          | Validação manual em aparelhos e leitores reais                                                           |
| 65            | 31          | Contrato dos formatos: JSON Schema e arquivos de referência congelados                                   |
| 46            | 32          | Rebrand para SkillHNotes e formato final (1/2 do lançamento 4.0.0)                                       |
| 47            | 33          | Remover a leitura de formatos antigos (2/2 do lançamento 4.0.0)                                          |
| 48            | 34          | Documentação técnica (1/2): estrutura, inglês e migração de docs/                                        |
| 49            | 35          | Documentação técnica (2/2): português, espanhol e teste das três pastas                                  |
| 50            | 36          | READMEs em três idiomas e histórico do projeto                                                           |
| 51            | 37          | Guia de uso (1/2): conteúdo-fonte e geração do PDF e do EPUB                                             |
| 52            | 38          | Guia de uso (2/2): 8 idiomas e botão no topo                                                             |
| 53            | 39          | Dois vídeos demonstrativos (desktop e celular)                                                           |
| 54            | 40          | App instalado pelo navegador: instalação, arquivos e aviso de versão nova                                |
| 55            | 41          | Revisão final da documentação, arquivos do guia e fechamento do plano                                    |
| 56            | 42          | Abertura da rodada de extensões: conferir o plano e as regras das lojas                                  |
| 57            | 43          | Base comum (1/2): porta de plataforma, empacotamento e script de tema fora do HTML                       |
| 58            | 44          | Base comum (2/2): lembretes por calendário (.ics) e página de privacidade                                |
| 59            | 45          | Extensão (1/4): pacote MV3 para Chrome, Edge e Firefox com o app completo e lançamento por tag           |
| 60            | 46          | Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"                                      |
| 61            | 47          | Extensão (3/4): agenda opcional, alarmes e notificações                                                  |
| 62            | 48          | Extensão (4/4): avisos, lojas e lançamento                                                               |
| 63            | 49          | Validação cruzada (site e extensões) e fechamento da rodada                                              |
| 64            | 50          | Abertura da rodada de aprendizagem: conferir o plano e confirmar as decisões                             |
| 66            | 51          | Tipos em JSDoc conferidos pelo TypeScript, sem build                                                     |
| 67            | 52          | Histórico de revisões por lição: campo opcional e funções puras                                          |
| 68            | 53          | Estatísticas de estudo no app, no PDF e no EPUB                                                          |
| 69            | 54          | Prova de conceito do FSRS (isolada)                                                                      |
| 70            | 55          | Revisão adaptativa: integrar o FSRS como opção ou encerrar                                               |
| 71            | 56          | Glossário do Caderno (1/2): função pura e tela                                                           |
| 72            | 57          | Glossário do Caderno (2/2): PDF, EPUB e TSV                                                              |
| 73            | 58          | Materiais com origem: coleções, índice na ordem e por tema, referência e palavras do material            |
| 74            | 59          | Jardim de lições no painel do Caderno                                                                    |
| 75            | 60          | Estilo do Caderno e "Por que estou estudando"                                                            |
| 76            | 61          | Lição para mandar a alguém                                                                               |
| 77            | 62          | Escrever com as palavras novas                                                                           |
| 78            | 63          | Karaokê com letras sincronizadas e diálogo com duas vozes                                                |
| 79            | 64          | Memorizar pela primeira letra                                                                            |
| 80            | 65          | Cartões para imprimir e frase do dia do Caderno                                                          |
| 81            | 66          | Fila do dia nos Cadernos abertos e meta escolhida pela pessoa                                            |
| 82            | 67          | Mover e copiar lições entre Cadernos                                                                     |
| 83            | 68          | Adiar lições e modo férias                                                                               |
| 84            | 69          | Busca nos Cadernos abertos                                                                               |
| 85            | 70          | Estudo rápido de 5 minutos e continuar de onde parei                                                     |
| 86            | 71          | Gravar a própria voz e comparar no shadowing                                                             |
| 88            | 72          | Capturar expressões no leitor sem interromper a leitura                                                  |
| 89            | 73          | Validação em aparelhos reais e fechamento da rodada                                                      |
| 32            | —           | encerrado (feitos/), substituído pelo Prompt 5                                                           |
| 33            | —           | encerrado (feitos/), substituído pelo Prompt 5                                                           |
| 87            | —           | encerrado (feitos/)                                                                                      |
| E20           | —           | encerrado (feitos/), incorporado ao Prompt 3                                                             |
