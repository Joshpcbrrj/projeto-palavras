# Prompts do SkillHNotes

Fonte única dos prompts desde a Decisão 34 ([DECISOES.md](../DECISOES.md)). Um arquivo por prompt; vale a posição na lista "Ordem". Os prompts que ainda vão ser executados ficam em [abertos/](abertos/), com o número da posição na fila (`abertos/01-nome.md`; no texto, "Prompt 1"), desde a renumeração da Decisão 81 (m). As antigas etapas da série E (Decisão 48) são os Prompts 1 a 13a do Bloco B: cada uma é uma etapa pequena da nova visão e termina pedindo o ciclo 05, que valida a etapa e detalha as seguintes. Todo prompt, depois de executado, é apagado no PR que o conclui, e a lista "Ordem" passa a apontar para a versão dele num commit da `main` ([contrato](CONTRATO.md#prompt-executado-é-apagado-decisão-103), Decisão 103). Como os números novos repetem números antigos, um prompt feito é citado com "(feito)" (por exemplo, "o Prompt 16 (feito)"); os ids E (E13) não se repetem. A tabela "número antigo → número novo" está no fim deste arquivo.

## Como executar, passo a passo

Para uma revisão sem implementar a fila, use o [roteiro de auditoria de continuidade](planejamento/auditoria/README.md). O roteiro tem critérios próprios de leitura e encerramento. Os passos de implementação abaixo se aplicam à fila de entregas.

1. Atualizar a `main` local (`git checkout main` e `git pull`) e conferir que `npm run check` passa.
2. Abrir o Claude Code na raiz do repositório e pedir: `Execute o prompt prompts/abertos/NN-nome.md`.
3. A IA lê o [contrato](CONTRATO.md), este README (ordem da fila), o `CLAUDE.md` e o prompt, faz o levantamento e apresenta um plano. Aprovar ou ajustar.
4. A IA implementa, roda `npm run check`, apaga o arquivo do prompt de [abertos/](abertos/), marca `[x]` na lista "Ordem" e troca os links dele pelos do commit ([como fazer](CONTRATO.md#prompt-executado-é-apagado-decisão-103)), e abre o PR (com sua autorização para o push).
5. Revisar o PR, esperar a CI e mesclar. Depois, marcar a caixa do prompt na lista de conferência do Notion.
6. Seguir a ordem da lista, incluindo partes e ciclos. Não pular prompts.

## Contrato de execução

O procedimento comum de todos os prompts (quadro de decisões, leitura, pré-condições, plano, escopo, testes, pronto, relatório e continuidade) e o padrão das etapas E ficam no [CONTRATO.md](CONTRATO.md). O esqueleto de um prompt reescrito fica no [MODELO.md](MODELO.md), e a ligação de cada ID à matriz da auditoria e ao seu ciclo 05, na [rastreabilidade dos 74 IDs](planejamento/saidas/estabilizacao-13c-rastreabilidade.md). Este README guarda a ordem da fila.

## Ordem

**Prioridade vigente (Decisão 86).** A [Estabilização 00–14](estabilizacao/README.md) veio antes da parte 2b do Prompt 3, e as duas estão feitas. A rodada usa identificadores e pastas próprios, sem alterar os 74 números ativos da base auditada. O complemento de comparação por linhas entra apenas depois do Editor Markdown. O ciclo 05 ocorre depois de cada etapa principal completa do Bloco B.

**Histórico das questões da Decisão 80**, em [decisoes/](decisoes/README.md), um arquivo por questão, com a [análise da fila](planejamento/saidas/80-analise-da-fila.md). As nove foram respondidas em 17/12/2026 e viraram a Decisão 81: o Bloco B foi reescrito sob o layout da Decisão 80, os Blocos C a G ganharam um ajuste curto no topo dos prompts afetados (a reescrita completa vem no ciclo 05 antes de cada bloco), e os Prompts 32, 33, 87 e a E20 foram encerrados. A renumeração em sequência direta (1, 2, 3…), com a pasta `prompts/abertos/`, foi feita no PR seguinte (Decisão 81m), com a tabela "número antigo → número novo" no fim deste arquivo. Nos prompts ainda não reescritos, "lição" na parte que a pessoa vê se lê "conteúdo" depois da etapa base (Decisão 81j).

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

A ordem é a posição na lista, em blocos (Decisão 49). O número de cada prompt aberto é a posição dele na fila; os que entram depois ganham o número do anterior e uma letra (Decisão 102a); os feitos mantêm o número de quando foram executados. O lançamento 4.0.0 se apresenta como "SkillHNotes 1.0" (Decisão 52). Extensões: [PLANO-EXTENSOES.md](../PLANO-EXTENSOES.md). Aprendizagem: [PLANO-APRENDIZAGEM.md](../PLANO-APRENDIZAGEM.md).

### Bloco A: base técnica

O Prompt 15 foi dividido em duas partes no planejamento 04. O Prompt 51 (o antigo 66) pode subir para depois do 16 (feito), se o dono do projeto decidir; até lá, fica no Bloco G.

- [x] [15 — Base de qualidade (1/2): i18n, diálogos e aviso dos arquivos da versão 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/15-base-de-qualidade-1-2-i18n-dialogos-e-aviso.md)
- [x] [15 — Base de qualidade (2/2): lógica fora das telas, cobertura e Husky](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/15-base-de-qualidade-2-2-logica-cobertura-e-husky.md)
- [x] [17 — CI: segurança e cobertura de cada PR](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/17-ci-seguranca-e-cobertura-de-cada-pr.md)
- [x] [18 — CI: testes em navegador real e validação dos arquivos](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/18-ci-testes-em-navegador-real-e-validacao.md)
- [x] [16 — Identificadores do código em inglês (sem mudar os formatos)](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/16-identificadores-do-codigo-em-ingles.md)

### Bloco B: Caderno e nova visão

**Histórico até a Decisão 78.** O ciclo 05 da E01 (11/12/2026) reviu o Prompt 20: nomes atuais, a próxima data pelo módulo da E01 e o módulo novo `js/study/lesson-review.js`. O ciclo 05 da E02 (11/12/2026) dividiu a E03 em duas partes (modelo e arquivos; telas), com os nomes atuais, e o ciclo seguinte vem depois da 2/2. Durante a E03 (1/2), o dono do projeto pôs a E10 (nome do Caderno e dos arquivos, Decisão 70) entre as duas partes, e a E08 (blocos de música) e a E09 (campos personalizados), da Decisão 69, depois da E05. Durante a E03 (2/2), o dono do projeto pediu a E11 (criar Caderno na tela inicial, escrever as lições no app e o que cada tipo aceita, Decisão 71), logo depois do ciclo 05 da E03 e antes da E04, porque o foco do app agora é o Caderno. O ciclo 05 da E03 (12/12/2026) manteve a ordem, conferiu a E11 com o código e registrou a revisão dos Prompts 34 a 36, cuja reorganização fica para o ciclo antes do Bloco C (Decisão 72). Durante a E11, o dono do projeto pediu a E12 ("Editar Caderno", com o aviso de tipo restrito, "Tornar Misto" e "Desfazer", Decisão 73), logo depois da E11 e antes da E04. O ciclo 05 da E11 (12/12/2026) manteve a ordem e conferiu a E12 com o código. Durante a E12, o dono do projeto aprovou a demo da tela inicial organizada pelo Caderno e pediu o manual no topo, o visualizador de arquivos, o calendário das revisões e o cuidado com as subtelas (Decisão 74): E13, E14, E15 e E16, logo depois da E12 e antes da E04. A E15 substitui os Prompts 32 e 33. Ainda durante a E12, o dono do projeto pediu o modo de revisão por lição e o limite de lições do Caderno (Decisão 75): E17, depois da E16 e antes da E04. O ciclo 05 da E12 (12/12/2026) manteve a ordem e conferiu a E13 com o código. Durante a E13, o dono do projeto dividiu a etapa em duas partes (a 2/2 traz a escolha do Caderno) e pediu a leitura de livros com narração, ferramentas e destaques, com o tipo inicialmente chamado Leitura (agora Destaque, Decisão 79, E18), os quadrinhos e mangás em CBZ, com menu de páginas e destaques de imagem (E19, o CBR só com a biblioteca aprovada) e o nome "Marcador" para o progresso salvo (E20): Decisões 76 e 77, depois da E17 e antes da E04.

- [x] [14 — Palavras repetidas entre lições do Caderno](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/14-palavras-repetidas-entre-licoes-do-caderno.md)
- [x] [19 — Verificar se há voz instalada para o idioma do material](https://github.com/Joshpcbrrj/projeto-palavras/blob/55b0af5d63800777bc423db27a01a125bcddb268/prompts/feitos/19-verificar-se-ha-voz-instalada.md)
- [x] [E01 — Modo de revisão do Caderno e "Estudar esta lição"](https://github.com/Joshpcbrrj/projeto-palavras/blob/efbb1a1378f58657989ffc5f687d550cba21a016/prompts/feitos/E01-modo-de-revisao-do-caderno-e-estudar-esta-licao.md)
- [x] [20 — Revisão do Caderno: regras e funções puras](https://github.com/Joshpcbrrj/projeto-palavras/blob/beaea8119085baea3a10d38c75d22380c711a1c9/prompts/feitos/20-revisao-do-caderno-regras-e-funcoes-puras.md)
- [x] [21 — "Salvar meu Caderno": download simplificado](https://github.com/Joshpcbrrj/projeto-palavras/blob/228dbd383d81c3d8b78ec89a823c52bd27e61f43/prompts/feitos/21-salvar-meu-caderno-download-simplificado.md)
- [x] [22 — Revisão do Caderno: estudar a lição e baixar a versão nova](https://github.com/Joshpcbrrj/projeto-palavras/blob/da47e6cad1a267218562b6950c7ce6e7f50b282b/prompts/feitos/22-revisao-do-caderno-estudar-a-licao-e.md)
- [x] [23 — Bibliotecas de PDF e piso de navegadores (Fase S)](https://github.com/Joshpcbrrj/projeto-palavras/blob/beb7c14178a89dee081ce4e34e8225db41fadb2e/prompts/feitos/23-bibliotecas-de-pdf-e-piso-de-navegadores.md)
- [x] [24 — Operações do Gerenciar Caderno e mapa de páginas](https://github.com/Joshpcbrrj/projeto-palavras/blob/0cdc73635275b3c8018f78c0babb3be55c80a34b/prompts/feitos/24-operacoes-do-gerenciar-caderno-e-mapa-de.md)
- [x] [25 — Gerenciar Caderno em PDF e menu dividido por formato](https://github.com/Joshpcbrrj/projeto-palavras/blob/bd2ed3efe0d6cea944d91e12bbadbe10c5e5adb0/prompts/feitos/25-gerenciar-caderno-em-pdf-e-menu-dividido.md)
- [x] [26 — Gerenciar Caderno em EPUB](https://github.com/Joshpcbrrj/projeto-palavras/blob/098f805f029acd2bcdb72223746df73d1d53f68a/prompts/feitos/26-gerenciar-caderno-em-epub.md)
- [x] [E02 — Notas pessoais, Markdown simples e links internos](https://github.com/Joshpcbrrj/projeto-palavras/blob/5ae2da418f421036525de73e48091509ba808fa3/prompts/feitos/E02-notas-pessoais-markdown-e-links-internos.md)
- [x] [E03 — Tipos de Caderno e de lição (1/2): catálogo, modelo, PDF, EPUB e recuperação](https://github.com/Joshpcbrrj/projeto-palavras/blob/25c2e02295218b67985374860e82cd1b20b66a05/prompts/feitos/E03-tipos-de-caderno-e-de-licao-1-2-modelo-e-arquivos.md)
- [x] [E10 — Nome do Caderno e dos arquivos: o nome do arquivo aberto e o "Renomear"](https://github.com/Joshpcbrrj/projeto-palavras/blob/4d5a3ae81b1346be2ac942c77da57bf1438472ab/prompts/feitos/E10-nome-do-caderno-e-dos-arquivos.md) (Decisão 70)
- [x] [E03 — Tipos de Caderno e de lição (2/2): escolher o tipo, os campos e as etiquetas nas telas](https://github.com/Joshpcbrrj/projeto-palavras/blob/4d5a3ae81b1346be2ac942c77da57bf1438472ab/prompts/feitos/E03-tipos-de-caderno-e-de-licao-2-2-telas.md)
- [x] [E11 — Criar Caderno na tela inicial, escrever as lições no app e o que cada tipo aceita](https://github.com/Joshpcbrrj/projeto-palavras/blob/3b15fc7f9e2430b7ee3dd9983415eecb73aaf720/prompts/feitos/E11-criar-caderno-na-tela-inicial.md) (Decisão 71)
- [x] [E12 — "Editar Caderno": tipo restrito, "Tornar Misto" e "Desfazer"](https://github.com/Joshpcbrrj/projeto-palavras/blob/7cd9fc36dac0acfdc88ba200b67a355b753be545/prompts/feitos/E12-editar-caderno-tipo-restrito-e-misto.md) (Decisão 73)
- [x] [E13 — Tela inicial organizada pelos Cadernos e subpágina de Idiomas](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/E13-tela-inicial-organizada-pelos-cadernos.md) (Decisão 74a)
- [x] [1 — CSS dividido por área](https://github.com/Joshpcbrrj/projeto-palavras/blob/0ed2dbd6a98df9f9afcb0c5cb109e16564e7016a/prompts/feitos/01-css-dividido-por-area.md) (Decisões 67 e 82; 3.42.1)
- [x] [2 — Telas em JS divididas por responsabilidade](https://github.com/Joshpcbrrj/projeto-palavras/blob/68abb18afe5b8434fe7e5099c93e49a4058b0569/prompts/feitos/02-telas-em-js-divididas-por-responsabilidade.md) (Decisão 68; 3.42.2 e 3.42.3)
- [x] [2a — Correções do estudo achadas na revisão do Prompt 2](https://github.com/Joshpcbrrj/projeto-palavras/blob/d6044e6ebbd34e59736b6e1ed7e5e8bf3e560983/prompts/feitos/02a-correcoes-do-estudo.md) (ciclo 05 do Prompt 2; correção, sem ciclo 05 depois; 3.42.4)
- [x] [3 — Fluxo por conteúdo (etapa base): tela inicial, editor geral, conteúdo avulso, Nota e "Conteúdo"](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md) (Decisões 80 e 81; E20 incorporada; 3.43.0 a 3.46.0 e, a Nota, 3.50.0; Decisão 101)
- [x] [3a — Corrigir a faixa vazia dos avisos no editor e nos diálogos](https://github.com/Joshpcbrrj/projeto-palavras/blob/552790efcfb02afabb1ff065a02b97e9108df71b/prompts/abertos/03a-aviso-vazio-no-editor.md) (Decisão 102b; correção, sem ciclo 05 depois; 3.50.1)
- [x] [OT-00 (feito) — Auditoria e plano da rodada](planejamento/saidas/ot-00-auditoria.md) ([índice e critérios](planejamento/otimizacao-ambiente-desenvolvimento.md), Decisão 104)
- [x] [OT-01 (feito) — Diagnóstico do ambiente e versão do Node](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-01-diagnostico-ambiente-node.md)
- [x] [OT-02 (feito) — Medição e otimização do Vitest](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-02-vitest.md)
- [x] [OT-03 (feito) — Medição e otimização do Playwright](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-03-playwright.md)
- [x] [OT-04 (feito) — Verificações locais e acompanhamento dos tempos](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-04-verificacoes-locais.md)
- [x] [OT-05 (feito) — Continuidade entre Claude e Codex](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-05-continuidade-claude-codex.md)
- [x] [OT-06 (feito) — Credenciais do GitHub e revisão da CI](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-06-credenciais-github-ci.md)
- [x] [OT-07 (feito) — Validação integrada e encerramento](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-07-validacao-encerramento.md) ([relatório](planejamento/saidas/ot-07-encerramento.md))
- [x] [3b — Verificações automáticas: HTML só pela tag `html` e nada guardado nem enviado](https://github.com/Joshpcbrrj/projeto-palavras/blob/552790efcfb02afabb1ff065a02b97e9108df71b/prompts/abertos/03b-verificacoes-de-html-e-privacidade.md) (feito) (Decisão 102b; I-23, I-42 e D-33, sem ciclo 05 depois, 3.50.3)
- [x] [4 — Calendário de revisões: o que revisar hoje e nos próximos dias (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/552790efcfb02afabb1ff065a02b97e9108df71b/prompts/abertos/04-calendario-de-revisoes.md) (Decisão 74b)
- [x] [4a — Piloto do agente de documentação (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/9f4cdebddd18be00f8cc083a7a38022d3734f158/prompts/abertos/04a-agente-de-documentacao.md) (Decisões 100n e 102i; ferramenta, sem ciclo 05 depois; medido no 4b e no 4c e retirado pela Decisão 111, com o registro no [protocolo](planejamento/saidas/04a-agente-de-documentacao.md))
- [x] [4b — Fila do dia básica: o que revisar agora, em todos os Cadernos abertos (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/1c424ee953e3e63f438e4977cab1feb4d63e2429/prompts/abertos/04b-fila-do-dia-basica.md) (Decisões 100k, 107 e 108; em duas partes, 3.52.0 e 3.53.0)
- [x] [4c — O arquivo `.shn`: Caderno, imagens e progresso num arquivo só (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md) (Decisões 97, 100l, 102c/d, 109, 110 e 112; em três partes, 3.54.0 a 3.57.0)
- [x] [4d — Piloto do Chrome DevTools MCP (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/9572ff9a1d27186decc33161ec7e759c81da3649/prompts/abertos/04d-piloto-chrome-devtools.md) (Decisões 100g e 102i; ferramenta, sem ciclo 05 depois; não adotada pela Decisão 116, com o registro no [relatório](planejamento/saidas/04d-piloto-chrome-devtools.md); a correção das letras no PDF e no EPUB, Decisão 113, foi feita antes dele na 3.57.1)
- [x] [4e — Correções de foco, fala, telas estreitas e tradução (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/b85cceb776efe8c35571fb6d1d21c9e805ea9869/prompts/abertos/04e-correcoes-do-piloto.md) (Decisão 117; defeitos achados no 4d; em cinco partes, 3.57.3 a 3.57.5, 3.57.7 e 3.57.8, sem ciclo 05 depois)
- [x] [5 — Visualizador de arquivos: abrir, ver e usar o trecho (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/69a0d009f62588052ee04bb12428b488ea3ac681/prompts/abertos/05-visualizador-de-arquivos.md) (Decisões 74f e 94; em três PRs, 3.58.0 a 3.60.0. Substitui os antigos Prompts 32 e 33. Revisão em contexto limpo, para o ciclo 05 rever a Decisão 122: 7 achados reais na 1a, 11 na 1b e 8 na 2, sem nenhum falso nem fora do escopo)
- [x] Antes do Prompt 6: as skills `preparar-pr` e `conferir-merge` (feito) (Decisão 123)
- [x] [6 — Subtelas da tela inicial: cada caminho com a mesma organização (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3c9e110d86b357d1ab6d957c663b2fdf65bc3603/prompts/abertos/06-subtelas-da-tela-inicial.md) (Decisões 74c e 124; inventário, demos e cinco PRs de código, 3.61.0 a 3.65.0)
- [x] Antes do Prompt 7: o foco que se perdia ao voltar à tela inicial e em "Limpar cadernos" (feito) (3.65.1; achado no ciclo 05 do Prompt 6, no [diário](../PLANO-EVOLUCAO.md#diário-de-aprendizado); sem ciclo 05 depois)
- [x] Rodada de Idiomas, 1: Texto com tradução e os tipos que o Caderno recebe (feito) (Decisão 125a a c; 3.66.0)
- [ ] Rodada de Idiomas, 2: revisão configurável por conteúdo, que é o PR 1a do Prompt 7, logo abaixo (Decisão 125d)
- [ ] Rodada de Idiomas, 3: sumário "Por tipo" no app, no PDF e no EPUB (Decisão 125e)
- [ ] Rodada de Idiomas, 4: mapa de gramática (Decisão 125f; [demo](planejamento/saidas/telas/idiomas-mapa-de-gramatica-demo.png); em partes, a definir no plano)
- [ ] Rodada de Idiomas, 5: tradução ao contrário, tocar para ver a tradução e dica por trecho (Decisão 125g)
- [ ] [7 — Etiquetas de funcionalidade por conteúdo, revisão por conteúdo, limite e "Editar caderno" em dois níveis](abertos/07-etiquetas-revisao-e-limite-por-conteudo.md) (Decisões 75, 81g e 124; em duas partes, a 1/2 em três PRs; o 1a sai na rodada de Idiomas, e o resto, depois dela)
- [ ] [8 — Leitura de livros com narração, destaques e o conteúdo Destaque](abertos/08-leitura-de-livros-com-narracao-e-destaques.md) (Decisão 76; em duas partes, Decisão 78)
- [ ] [9 — Quadrinhos e mangás: ler CBZ (e CBR, se aprovado), com menu de páginas e destaques](abertos/09-quadrinhos-e-mangas-cbz.md) (Decisão 76d; em duas partes, Decisão 78)
- [ ] [9a — Piloto do Context7](abertos/09a-piloto-context7.md) (Decisões 100g e 102i; ferramenta, sem ciclo 05 depois)
- [ ] [10 — Editor Markdown completo, no estilo do Joplin: notas, Nota, Documentação e Diário](abertos/10-editor-markdown-completo.md) (Decisões 66, 81f, 94, 98 e 100e, em partes; sem slides nem linktree)
- [ ] [Complemento obrigatório após o merge do 10 e seu ciclo 05 — comparar linhas e trechos](estabilizacao/abertos/comparacao-por-linhas.md) (Decisão 88)
- [ ] [11 — Música: pesquisa, escolha das ferramentas e contrato](abertos/11-musica-pesquisa-e-contrato.md) (Decisões 69c e 114; questão [14](decisoes/14-musica.md))
- [ ] [11a — Cifras visuais](abertos/11a-cifras-visuais.md) (Decisão 114)
- [ ] [11g — Instrumentos, trilhas e diagramas de acordes](abertos/11g-instrumentos-e-diagramas.md) (Decisão 115; em quatro partes; antes do 11b, que usa a afinação)
- [ ] [11b — Tablaturas e partituras no editor de Música](abertos/11b-tablaturas-e-partituras.md) (Decisões 69c e 114)
- [ ] [11c — Som, linha do tempo e metrônomo](abertos/11c-som-linha-do-tempo-e-metronomo.md) (Decisão 114; em duas partes)
- [ ] [11d — Tela de prática musical](abertos/11d-tela-de-pratica-musical.md) (Decisões 114 e 115; em duas partes)
- [ ] [12 — Campos personalizados do Caderno](abertos/12-campos-personalizados-do-caderno.md) (Decisão 69d)
- [ ] [13 — Conteúdo livre: editor de texto e regras customizáveis](abertos/13-conteudo-livre.md) (Decisões 65 e 81e)
- [ ] [13a — Tipos de conteúdo criados pela pessoa (modelos)](abertos/13a-tipos-de-conteudo-criados-pela-pessoa.md) (questão [10](decisoes/10-tipos-criados-pela-pessoa.md); fecha o Bloco B, antes dos Prompts 31 e 32)

A Decisão 79 antecipa os Prompts 1 e 2 (as antigas E06 e E07) antes do calendário (Prompt 4), e a Decisão 81 (k) põe a etapa base da Decisão 80 (Prompt 3) logo depois do 2 e o Conteúdo livre (Prompt 13, a antiga E04) antes de 13a. Executar o ciclo 05 após o merge de cada etapa completa, inclusive a E13 e os Prompts 1 e 2. Nos Prompts 3, 4b, 4c, 5, 7, 8, 9, 10, 11c, 11d, 11e, 11g, 11h, 11i e 11j, concluir todas as partes antes do ciclo correspondente. O 13a (tipos criados pela pessoa, pedido do dono em 17/12/2026) encerra o Bloco B: os Prompts 13b (Diagrama XML) e 13c (Mapa mental) passaram para depois das extensões (Decisões 100d e 102f). A [E20](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/E20-marcador-o-progresso-salvo.md) foi incorporada ao Prompt 3 (Decisão 81l).

### Bloco C: idiomas e materiais

A segunda trilha de lógica pura (Decisões 100f e 102h) pode adiantar o Prompt 14 e, depois dele, o 54, um por vez.

Os Prompts 19 a 21 (os antigos 34 a 36) foram revistos no ciclo 05 da E03 ([análise](planejamento/saidas/05-ciclo-e03-materiais-com-origem.md)) e são reorganizados no ciclo 05 antes deste bloco (Decisões 72 e 81j); até lá, valem com o ajuste da Decisão 81 no topo. Os antigos Prompts [32](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/32-escolher-o-trecho-de-arquivos-externos-txt.md) e [33](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/33-escolher-o-trecho-de-arquivos-externos-epub.md) foram encerrados, substituídos pelo Prompt 5, a antiga E15 (Decisão 81l).

- [ ] [14 — Dicionários de fonética (IPA) e consulta no navegador](abertos/14-dicionarios-de-fonetica-ipa-e-consulta-no.md)
- [ ] [15 — Fonética no modo Palavras: opção, tela e formato](abertos/15-fonetica-no-modo-palavras-opcao-tela-e.md)
- [ ] [16 — Fonética no PDF, no EPUB e no Caderno](abertos/16-fonetica-no-pdf-no-epub-e-no.md)
- [ ] [16a — Imagem da palavra: uma foto opcional em cada palavra do estudo](abertos/16a-imagem-da-palavra.md) (Decisões 100a e 102k; em duas partes)
- [ ] [17 — Escrita da interface em japonês: 漢字かな, ひらがな ou カタカナ](abertos/17-escrita-da-interface-em-japones-ou.md)
- [ ] [18 — Rōmaji como entrada: ler com a voz japonesa e responder digitando](abertos/18-romaji-como-entrada-ler-e-digitar.md)
- [ ] [18a — Digitar a resposta em Palavras e dica de memória](abertos/18a-digitar-a-resposta.md) (Decisões 100j e 102l)
- [ ] [18b — Distratores em degraus e pares que a pessoa confunde](abertos/18b-distratores-e-pares-confundidos.md) (Decisões 100i e 102g)
- [ ] [19 — Materiais com origem (1/3): base comum, letras de música, poema e meu texto](abertos/19-materiais-com-origem-1-3-base-e-letras-de-musica.md)
- [ ] [20 — Materiais com origem (2/3): livro, filme, série, vídeo e discurso](abertos/20-materiais-com-origem-2-3-livro-filme-serie-e-video.md)
- [ ] [21 — Materiais com origem (3/3): tradução embaixo de cada linha, completar o texto, estrofes e anotações](abertos/21-materiais-com-origem-3-3-traducao-completar-e-estrofes.md)
- [ ] [22 — Coreano: romanização na leitura, nas letras e na entrada](abertos/22-coreano-romanizacao-na-leitura-nas-letras-e-na-entrada.md)
- [ ] [23 — Idiomas novos: grego, latim, turco, indonésio e malaio](abertos/23-idiomas-novos-grego-latim-turco-indonesio-e-malaio.md)
- [ ] [24 — Camadas do texto: forma latina em cima, original e tradução embaixo](abertos/24-camadas-do-texto-forma-latina-original-e-traducao.md)
- [ ] [25 — Textos sagrados com referências: Bíblia, Alcorão e outros livros](abertos/25-textos-sagrados-com-referencias.md)
- [ ] [26 — Prova de conceito das vozes em outros idiomas (TTS)](abertos/26-prova-de-conceito-das-vozes-em-outros.md)
- [ ] [27 — Vozes em outros idiomas: integrar o que foi aprovado ou encerrar](abertos/27-vozes-em-outros-idiomas-integrar-o-que.md)
- [ ] [27a — Importar uma lista de palavras em TSV](abertos/27a-importar-lista-tsv.md) (Decisão 100j)
- [ ] [27b — Caderno de exemplo na tela inicial](abertos/27b-caderno-de-exemplo.md) (Decisão 100j; antes do redesign)
- [ ] [27c — Estudo avulso em `.shn`, com o ponto de parada](abertos/27c-estudo-avulso-em-shn.md) (Decisão 119d; antes do redesign)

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
- [ ] [40a — Salvar no mesmo arquivo, com cópia da versão anterior](abertos/40a-salvar-no-mesmo-arquivo.md) (Decisões 100b e 102e)
- [ ] [41 — Revisão final da documentação, arquivos do guia e fechamento do plano](abertos/41-revisao-final-da-documentacao-arquivos-do-guia.md)

### Bloco G, parte 1: núcleo de aprendizagem

Vem antes das extensões (Decisão 100c). A validação na extensão que saiu destes prompts fica no aceite do 49. O 54 pode ser adiantado na segunda trilha, depois do 14 (Decisão 102h); se ele for recusado, o 55 se encerra e os outros seguem com a escada.

- [ ] [50 — Abertura da rodada de aprendizagem: conferir o plano e confirmar as decisões](abertos/50-abertura-da-rodada-de-aprendizagem-conferir-o.md)
- [ ] [51 — Tipos em JSDoc conferidos pelo TypeScript, sem build](abertos/51-tipos-em-jsdoc-conferidos-pelo-typescript-sem.md)
- [ ] [52 — Histórico de revisões por conteúdo: campo opcional e funções puras](abertos/52-historico-de-revisoes-por-licao-campo-opcional.md)
- [ ] [53 — Estatísticas de estudo no app, no PDF e no EPUB](abertos/53-estatisticas-de-estudo-no-app-no-pdf.md)
- [ ] [54 — Prova de conceito do FSRS (isolada)](abertos/54-prova-de-conceito-do-fsrs-isolada.md)
- [ ] [55 — Revisão adaptativa: integrar o FSRS como opção ou encerrar](abertos/55-revisao-adaptativa-integrar-o-fsrs-como-opcao.md)
- [ ] [66 — Fila do dia nos Cadernos abertos e meta escolhida pela pessoa](abertos/66-fila-do-dia-e-meta-escolhida-pela-pessoa.md)
- [ ] [70 — Estudo rápido de 5 minutos e continuar de onde parei](abertos/70-estudo-rapido-e-continuar-de-onde-parei.md)

### Bloco F: extensões

- [ ] [42 — Abertura da rodada de extensões: conferir o plano e as regras das lojas](abertos/42-abertura-da-rodada-de-extensoes-conferir-o.md)
- [ ] [43 — Base comum (1/2): porta de plataforma, empacotamento e script de tema fora do HTML](abertos/43-base-comum-porta-de-plataforma-e-empacotamento.md)
- [ ] [44 — Base comum (2/2): lembretes por calendário (.ics) e página de privacidade](abertos/44-base-comum-calendario-ics-e-privacidade.md)
- [ ] [45 — Extensão (1/4): pacote MV3 para Chrome, Edge e Firefox com o app completo e lançamento por tag](abertos/45-extensao-pacote-mv3-e-lancamento-por-tag.md)
- [ ] [46 — Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"](abertos/46-extensao-janela-rapida-painel-lateral-e-selecao.md)
- [ ] [47 — Extensão (3/4): agenda opcional, alarmes e notificações](abertos/47-extensao-agenda-alarmes-e-notificacoes.md)
- [ ] [48 — Extensão (4/4): avisos, lojas e lançamento](abertos/48-extensao-avisos-lojas-e-lancamento.md)
- [ ] [49 — Validação cruzada (site e extensões) e fechamento da rodada](abertos/49-validacao-cruzada-e-fechamento-da-rodada-de-extensoes.md)

### Bloco G, parte 2: diagramas, mapas mentais e o resto da aprendizagem

Os Prompts 13b a 13d mantêm o número antigo e vêm primeiro (Decisão 102f), com o ciclo 05 depois de cada um. Depois, o 11i, o 11j, o 11h, o 11e e o 11f, nessa ordem, fecham a música (Decisões 114 e 115).

O antigo [87](https://github.com/Joshpcbrrj/projeto-palavras/blob/3986c54938c8a83207e5d5b7b7b0f56a4ecae5cd/prompts/feitos/87-ouvir-e-lembrar-revisao-por-audio-em.md) foi encerrado (Decisões 49 e 81l).

- [ ] [13b — Diagrama XML: editor de diagramas no estilo do draw.io, simples e acessível](abertos/13b-diagrama-xml.md) (Decisões 84, 98 e 102f; questão [11](decisoes/11-diagrama-xml-e-mapas-mentais.md); em partes)
- [ ] [13c — Mapa mental: tela de desenho com as ferramentas do Freeplane](abertos/13c-mapas-mentais.md) (Decisões 98 e 102f; em três partes)
- [ ] [13d — Slides e linktree da Documentação](abertos/13d-slides-e-linktree-da-documentacao.md) (Decisões 98a, 100e e 102f)
- [ ] [11i — Instrumentos de sopro: flauta, ocarina e gaita](abertos/11i-instrumentos-de-sopro.md) (Decisão 115; em duas partes; depois do 1.0, M15)
- [ ] [11j — Bateria e percussão: grade de ritmo](abertos/11j-bateria-e-percussao.md) (Decisão 115; em duas partes; depois do 1.0, M17)
- [ ] [11h — Teoria musical: textos e desenhos de estudo](abertos/11h-teoria-musical-e-desenhos-de-estudo.md) (Decisão 115; em duas partes; depois do 1.0, questão [14](decisoes/14-musica.md), M13)
- [ ] [11e — Tocar junto com a gravação da pessoa](abertos/11e-tocar-junto-com-a-gravacao.md) (Decisão 114; em duas partes; depois do 1.0, questão [14](decisoes/14-musica.md), M1)
- [ ] [11f — Reconhecimento musical no aparelho: pesquisa](abertos/11f-reconhecimento-musical-pesquisa.md) (Decisão 114; depois do 1.0)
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
- [ ] [67 — Mover e copiar lições entre Cadernos](abertos/67-mover-e-copiar-licoes-entre-cadernos.md)
- [ ] [68 — Adiar lições e modo férias](abertos/68-adiar-licoes-e-modo-ferias.md)
- [ ] [69 — Busca nos Cadernos abertos](abertos/69-busca-nos-cadernos-abertos.md)
- [ ] [71 — Gravar a própria voz e comparar no shadowing](abertos/71-gravar-a-propria-voz-e-comparar-no.md)
- [ ] [72 — Capturar expressões no leitor sem interromper a leitura](abertos/72-capturar-expressoes-no-leitor-sem-interromper-a.md)
- [ ] [73 — Validação em aparelhos reais e fechamento da rodada](abertos/73-validacao-em-aparelhos-reais-e-fechamento-da.md)

## Número antigo → número novo (Decisão 81m, 17/12/2026)

A fila foi renumerada em sequência direta, na ordem da lista acima. Os prompts feitos saíram da pasta (29 na [Estabilização 13f](planejamento/saidas/estabilizacao-13f-lista-definitiva.md) e 30 no [ciclo do Prompt 3](planejamento/saidas/ciclo-03-retirada-dos-concluidos.md)) e são lidos pelos links do commit, com o número de quando foram executados. Textos históricos (o diário do PLANO-EVOLUCAO.md, as decisões, os prompts feitos, os relatórios em `planejamento/saidas/`) e os comentários do código continuam com os números antigos: use esta tabela para lê-los.

| Número antigo | Número novo | Prompt                                                                                                                                                                                                           |
| ------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E06           | 1           | CSS dividido por área                                                                                                                                                                                            |
| E07           | 2           | Telas em JS divididas por responsabilidade                                                                                                                                                                       |
| E21           | 3           | Fluxo por conteúdo (etapa base): tela inicial, editor geral, conteúdo avulso, Nota e "Conteúdo"                                                                                                                  |
| E14           | 4           | Calendário de revisões: o que revisar hoje e nos próximos dias                                                                                                                                                   |
| E15           | 5           | Visualizador de arquivos: abrir, ver e usar o trecho                                                                                                                                                             |
| E16           | 6           | Subtelas da tela inicial: cada caminho com a mesma organização                                                                                                                                                   |
| E17           | 7           | Etiquetas de funcionalidade por conteúdo, revisão por conteúdo, limite e "Editar caderno" em dois níveis                                                                                                         |
| E18           | 8           | Leitura de livros com narração, destaques e o conteúdo Destaque                                                                                                                                                  |
| E19           | 9           | Quadrinhos e mangás: ler CBZ (e CBR, se aprovado), com menu de páginas e destaques                                                                                                                               |
| E05           | 10          | Editor Markdown completo, no estilo do Joplin: notas, Nota, Documentação e Diário                                                                                                                                |
| E08           | 11          | Blocos de música no editor: tablaturas e partituras                                                                                                                                                              |
| E09           | 12          | Campos personalizados do Caderno                                                                                                                                                                                 |
| E04           | 13          | Conteúdo livre: editor de texto e regras customizáveis                                                                                                                                                           |
| 27            | 14          | Dicionários de fonética (IPA) e consulta no navegador                                                                                                                                                            |
| 28            | 15          | Fonética no modo Palavras: opção, tela e formato                                                                                                                                                                 |
| 29            | 16          | Fonética no PDF, no EPUB e no Caderno                                                                                                                                                                            |
| 30            | 17          | Escrita da interface em japonês: 漢字かな, ひらがな ou カタカナ                                                                                                                                                  |
| 31            | 18          | Rōmaji como entrada: ler com a voz japonesa e responder digitando                                                                                                                                                |
| 34            | 19          | Materiais com origem (1/3): base comum, letras de música, poema e meu texto                                                                                                                                      |
| 35            | 20          | Materiais com origem (2/3): livro, filme, série, vídeo e discurso                                                                                                                                                |
| 36            | 21          | Materiais com origem (3/3): tradução embaixo de cada linha, completar o texto, estrofes e anotações                                                                                                              |
| 37            | 22          | Coreano: romanização na leitura, nas letras e na entrada                                                                                                                                                         |
| 38            | 23          | Idiomas novos: grego, latim, turco, indonésio e malaio                                                                                                                                                           |
| 39            | 24          | Camadas do texto: forma latina em cima, original e tradução embaixo                                                                                                                                              |
| 40            | 25          | Textos sagrados com referências: Bíblia, Alcorão e outros livros                                                                                                                                                 |
| 41            | 26          | Prova de conceito das vozes em outros idiomas (TTS)                                                                                                                                                              |
| 42            | 27          | Vozes em outros idiomas: integrar o que foi aprovado ou encerrar                                                                                                                                                 |
| 43            | 28          | Redesign de layout (UI/UX)                                                                                                                                                                                       |
| 44            | 29          | Revisão final de arquitetura e qualidade do código                                                                                                                                                               |
| 45            | 30          | Validação manual em aparelhos e leitores reais                                                                                                                                                                   |
| 65            | 31          | Contrato dos formatos: JSON Schema e arquivos de referência congelados                                                                                                                                           |
| 46            | 32          | Rebrand para SkillHNotes e formato final (1/2 do lançamento 4.0.0)                                                                                                                                               |
| 47            | 33          | Remover a leitura de formatos antigos (2/2 do lançamento 4.0.0)                                                                                                                                                  |
| 48            | 34          | Documentação técnica (1/2): estrutura, inglês e migração de docs/                                                                                                                                                |
| 49            | 35          | Documentação técnica (2/2): português, espanhol e teste das três pastas                                                                                                                                          |
| 50            | 36          | READMEs em três idiomas e histórico do projeto                                                                                                                                                                   |
| 51            | 37          | Guia de uso (1/2): conteúdo-fonte e geração do PDF e do EPUB                                                                                                                                                     |
| 52            | 38          | Guia de uso (2/2): 8 idiomas e botão no topo                                                                                                                                                                     |
| 53            | 39          | Dois vídeos demonstrativos (desktop e celular)                                                                                                                                                                   |
| 54            | 40          | App instalado pelo navegador: instalação, arquivos e aviso de versão nova                                                                                                                                        |
| 55            | 41          | Revisão final da documentação, arquivos do guia e fechamento do plano                                                                                                                                            |
| 56            | 42          | Abertura da rodada de extensões: conferir o plano e as regras das lojas                                                                                                                                          |
| 57            | 43          | Base comum (1/2): porta de plataforma, empacotamento e script de tema fora do HTML                                                                                                                               |
| 58            | 44          | Base comum (2/2): lembretes por calendário (.ics) e página de privacidade                                                                                                                                        |
| 59            | 45          | Extensão (1/4): pacote MV3 para Chrome, Edge e Firefox com o app completo e lançamento por tag                                                                                                                   |
| 60            | 46          | Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"                                                                                                                                              |
| 61            | 47          | Extensão (3/4): agenda opcional, alarmes e notificações                                                                                                                                                          |
| 62            | 48          | Extensão (4/4): avisos, lojas e lançamento                                                                                                                                                                       |
| 63            | 49          | Validação cruzada (site e extensões) e fechamento da rodada                                                                                                                                                      |
| 64            | 50          | Abertura da rodada de aprendizagem: conferir o plano e confirmar as decisões                                                                                                                                     |
| 66            | 51          | Tipos em JSDoc conferidos pelo TypeScript, sem build                                                                                                                                                             |
| 67            | 52          | Histórico de revisões por lição: campo opcional e funções puras                                                                                                                                                  |
| 68            | 53          | Estatísticas de estudo no app, no PDF e no EPUB                                                                                                                                                                  |
| 69            | 54          | Prova de conceito do FSRS (isolada)                                                                                                                                                                              |
| 70            | 55          | Revisão adaptativa: integrar o FSRS como opção ou encerrar                                                                                                                                                       |
| 71            | 56          | Glossário do Caderno (1/2): função pura e tela                                                                                                                                                                   |
| 72            | 57          | Glossário do Caderno (2/2): PDF, EPUB e TSV                                                                                                                                                                      |
| 73            | 58          | Materiais com origem: coleções, índice na ordem e por tema, referência e palavras do material                                                                                                                    |
| 74            | 59          | Jardim de lições no painel do Caderno                                                                                                                                                                            |
| 75            | 60          | Estilo do Caderno e "Por que estou estudando"                                                                                                                                                                    |
| 76            | 61          | Lição para mandar a alguém                                                                                                                                                                                       |
| 77            | 62          | Escrever com as palavras novas                                                                                                                                                                                   |
| 78            | 63          | Karaokê com letras sincronizadas e diálogo com duas vozes                                                                                                                                                        |
| 79            | 64          | Memorizar pela primeira letra                                                                                                                                                                                    |
| 80            | 65          | Cartões para imprimir e frase do dia do Caderno                                                                                                                                                                  |
| 81            | 66          | Fila do dia nos Cadernos abertos e meta escolhida pela pessoa                                                                                                                                                    |
| 82            | 67          | Mover e copiar lições entre Cadernos                                                                                                                                                                             |
| 83            | 68          | Adiar lições e modo férias                                                                                                                                                                                       |
| 84            | 69          | Busca nos Cadernos abertos                                                                                                                                                                                       |
| 85            | 70          | Estudo rápido de 5 minutos e continuar de onde parei                                                                                                                                                             |
| 86            | 71          | Gravar a própria voz e comparar no shadowing                                                                                                                                                                     |
| 88            | 72          | Capturar expressões no leitor sem interromper a leitura                                                                                                                                                          |
| 89            | 73          | Validação em aparelhos reais e fechamento da rodada                                                                                                                                                              |
| 32            | —           | encerrado ([original](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/32-escolher-o-trecho-de-arquivos-externos-txt.md)), substituído pelo Prompt 5  |
| 33            | —           | encerrado ([original](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/33-escolher-o-trecho-de-arquivos-externos-epub.md)), substituído pelo Prompt 5 |
| 87            | —           | encerrado (retirado na 13f, por SHA)                                                                                                                                                                             |
| E20           | —           | encerrado ([original](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/E20-marcador-o-progresso-salvo.md)), incorporado ao Prompt 3                   |
