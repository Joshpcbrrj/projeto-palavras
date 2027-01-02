# Prompts do SkillHNotes

A fila do projeto: um arquivo por prompt em [abertos/](abertos/), e vale a posição na lista "Ordem". O repositório é a fonte única dos prompts (Decisão 34).

- **Número:** o de cada prompt aberto é a posição dele na fila. Os que entram depois ganham o número do anterior e uma letra (Decisão 102a).
- **Prompt executado:** é apagado no PR que o conclui, e o link passa para a versão do commit ([como fazer](CONTRATO.md#prompt-executado-é-apagado-decisão-103), Decisão 103). Como números antigos se repetem, um prompt feito é citado com "(feito)".
- **Material usado:** relatório, inventário ou demonstração sai no PR que conclui o último prompt que o usa (Decisão 126).
- **Números antigos:** a [tabela no fim](#número-antigo--número-novo-decisão-81m-17122026) faz a correspondência.

## Como executar, passo a passo

1. Atualizar a `main` local (`git checkout main` e `git pull`) e conferir que `npm run check` passa.
2. Abrir o Claude Code ou o Codex na raiz do repositório e pedir: `Execute o prompt prompts/abertos/NN-nome.md`.
3. A IA lê o [contrato](CONTRATO.md), esta fila, o `CLAUDE.md` e o prompt, faz o levantamento e apresenta um plano. Aprovar ou ajustar.
4. A IA implementa, roda `npm run check`, apaga o prompt, marca `[x]` na lista, troca os links e abre o PR, com a autorização para o push.
5. Revisar o PR, esperar a CI e mesclar. Depois, marcar a caixa do prompt na lista de conferência do Notion.
6. Seguir a ordem da lista, incluindo partes e ciclos. Não pular prompts.

Para revisar o projeto sem implementar a fila, usar o [roteiro de auditoria](planejamento/auditoria/README.md).

## Contrato de execução

O procedimento comum fica no [CONTRATO.md](CONTRATO.md); o esqueleto de um prompt, no [MODELO.md](MODELO.md); e a ligação de cada ID à matriz da auditoria e ao ciclo 05, na [rastreabilidade](../docs/desenvolvimento/rastreabilidade.md).

## Ordem

**Regras da fila**

- O [ciclo 05](planejamento/05-ciclo-validar-e-replanejar.md) vem depois do merge de cada etapa completa do Bloco B e antes de cada bloco seguinte. Num prompt em partes, só depois da última.
- Questões que só o dono decide ficam em [decisoes/](decisoes/README.md). Próximas etapas sem prompt e o horizonte: [PLANO-EVOLUCAO.md](../docs/plans/PLANO-EVOLUCAO.md).
- Nos prompts ainda não reescritos, "lição" na parte que a pessoa vê se lê "conteúdo" (Decisão 81j).
- O lançamento 4.0.0 se apresenta como "SkillHNotes 1.0" (Decisão 52). Extensões: [PLANO-EXTENSOES.md](../docs/plans/PLANO-EXTENSOES.md). Aprendizagem: [PLANO-APRENDIZAGEM.md](../docs/plans/PLANO-APRENDIZAGEM.md).

### Feitos, na numeração atual

Os anteriores à renumeração, a série E, a rodada OT e as versões de cada um estão na [fila completa de 02/01/2027](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/README.md).

- [x] [1 — CSS dividido por área](https://github.com/Joshpcbrrj/projeto-palavras/blob/0ed2dbd6a98df9f9afcb0c5cb109e16564e7016a/prompts/feitos/01-css-dividido-por-area.md)
- [x] [2 — Telas em JS divididas por responsabilidade](https://github.com/Joshpcbrrj/projeto-palavras/blob/68abb18afe5b8434fe7e5099c93e49a4058b0569/prompts/feitos/02-telas-em-js-divididas-por-responsabilidade.md)
- [x] [2a — Correções do estudo achadas na revisão do Prompt 2](https://github.com/Joshpcbrrj/projeto-palavras/blob/d6044e6ebbd34e59736b6e1ed7e5e8bf3e560983/prompts/feitos/02a-correcoes-do-estudo.md)
- [x] [3 — Fluxo por conteúdo (etapa base): tela inicial, editor geral, conteúdo avulso, Nota e "Conteúdo"](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md)
- [x] [3a — Corrigir a faixa vazia dos avisos no editor e nos diálogos](https://github.com/Joshpcbrrj/projeto-palavras/blob/552790efcfb02afabb1ff065a02b97e9108df71b/prompts/abertos/03a-aviso-vazio-no-editor.md)
- [x] [3b — Verificações automáticas: HTML só pela tag `html` e nada guardado nem enviado](https://github.com/Joshpcbrrj/projeto-palavras/blob/552790efcfb02afabb1ff065a02b97e9108df71b/prompts/abertos/03b-verificacoes-de-html-e-privacidade.md)
- [x] [4 — Calendário de revisões: o que revisar hoje e nos próximos dias (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/552790efcfb02afabb1ff065a02b97e9108df71b/prompts/abertos/04-calendario-de-revisoes.md)
- [x] [4a — Piloto do agente de documentação (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/9f4cdebddd18be00f8cc083a7a38022d3734f158/prompts/abertos/04a-agente-de-documentacao.md)
- [x] [4b — Fila do dia básica: o que revisar agora, em todos os Cadernos abertos (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/1c424ee953e3e63f438e4977cab1feb4d63e2429/prompts/abertos/04b-fila-do-dia-basica.md)
- [x] [4c — O arquivo `.shn`: Caderno, imagens e progresso num arquivo só (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md)
- [x] [4d — Piloto do Chrome DevTools MCP (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/9572ff9a1d27186decc33161ec7e759c81da3649/prompts/abertos/04d-piloto-chrome-devtools.md)
- [x] [4e — Correções de foco, fala, telas estreitas e tradução (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/b85cceb776efe8c35571fb6d1d21c9e805ea9869/prompts/abertos/04e-correcoes-do-piloto.md)
- [x] [5 — Visualizador de arquivos: abrir, ver e usar o trecho (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/69a0d009f62588052ee04bb12428b488ea3ac681/prompts/abertos/05-visualizador-de-arquivos.md)
- [x] [6 — Subtelas da tela inicial: cada caminho com a mesma organização (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3c9e110d86b357d1ab6d957c663b2fdf65bc3603/prompts/abertos/06-subtelas-da-tela-inicial.md)

### Bloco B: Caderno e nova visão

- [ ] Antes do PR 1a do Prompt 7: "Repetir só o que faltou", em Palavras e Frases, com demo antes do código (Decisão 126e; sem ciclo 05 depois)
- [ ] Rodada de Idiomas, 2: revisão configurável por conteúdo, que é o PR 1a do Prompt 7, logo abaixo (Decisão 125d)
- [ ] Rodada de Idiomas, 3: sumário "Por tipo" no app, no PDF e no EPUB (Decisão 125e)
- [ ] Rodada de Idiomas, 4: mapa de gramática (Decisão 125f; [demo](planejamento/saidas/telas/idiomas-mapa-de-gramatica-demo.png); em partes, a definir no plano)
- [ ] Rodada de Idiomas, 5: tradução ao contrário, tocar para ver a tradução e dica por trecho (Decisão 125g)
- [ ] [7 — Etiquetas de funcionalidade por conteúdo, revisão por conteúdo, limite e "Editar caderno" em dois níveis](abertos/07-etiquetas-revisao-e-limite-por-conteudo.md) (Decisões 75, 81g e 124; em duas partes, a 1/2 em três PRs; o 1a sai na rodada de Idiomas, e o resto, depois dela)
- [ ] [8 — Leitura de livros com narração, destaques e o conteúdo Destaque](abertos/08-leitura-de-livros-com-narracao-e-destaques.md) (Decisões 76 e 128; em duas partes, Decisão 78)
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

Concluir todas as partes dos Prompts 7, 8, 9, 10, 11c, 11d, 11e, 11g, 11h, 11i e 11j antes do ciclo correspondente. O 13a encerra o Bloco B: os Prompts 13b e 13c passaram para depois das extensões (Decisões 100d e 102f).

### Bloco C: idiomas e materiais

A segunda trilha de lógica pura (Decisões 100f e 102h) pode adiantar o Prompt 14 e, depois dele, o 54, um por vez.

Os Prompts 19 a 21 (os antigos 34 a 36) foram revistos no ciclo 05 da E03 ([análise](planejamento/saidas/05-ciclo-e03-materiais-com-origem.md)) e são reorganizados no ciclo 05 antes deste bloco (Decisões 72 e 81j); até lá, valem com o ajuste da Decisão 81 no topo.

- [ ] [14 — Dicionários de fonética (IPA) e consulta no navegador](abertos/14-dicionarios-de-fonetica-ipa-e-consulta-no.md)
- [ ] [15 — Fonética no modo Palavras: opção, tela e formato](abertos/15-fonetica-no-modo-palavras-opcao-tela-e.md)
- [ ] [16 — Fonética no PDF, no EPUB e no Caderno](abertos/16-fonetica-no-pdf-no-epub-e-no.md)
- [ ] [16a — Imagem da palavra: uma foto opcional em cada palavra do estudo](abertos/16a-imagem-da-palavra.md) (Decisões 100a e 102k; em duas partes)
- [ ] [17 — Escrita da interface em japonês: 漢字かな, ひらがな ou カタカナ](abertos/17-escrita-da-interface-em-japones-ou.md)
- [ ] [18 — Rōmaji como entrada: ler com a voz japonesa e responder digitando](abertos/18-romaji-como-entrada-ler-e-digitar.md)
- [ ] [18a — Digitar a resposta em Palavras e dica de memória](abertos/18a-digitar-a-resposta.md) (Decisões 100j, 102l e 128a)
- [ ] [18b — Distratores em degraus e pares que a pessoa confunde](abertos/18b-distratores-e-pares-confundidos.md) (Decisões 100i, 102g e 128a)
- [ ] [19 — Materiais com origem (1/3): base comum, letras de música, poema e meu texto](abertos/19-materiais-com-origem-1-3-base-e-letras-de-musica.md) (Decisão 128c)
- [ ] [20 — Materiais com origem (2/3): livro, filme, série, vídeo e discurso](abertos/20-materiais-com-origem-2-3-livro-filme-serie-e-video.md) (Decisão 128c)
- [ ] [21 — Materiais com origem (3/3): tradução embaixo de cada linha, completar o texto, estrofes e anotações](abertos/21-materiais-com-origem-3-3-traducao-completar-e-estrofes.md)
- [ ] [22 — Coreano: romanização na leitura, nas letras e na entrada](abertos/22-coreano-romanizacao-na-leitura-nas-letras-e-na-entrada.md)
- [ ] [23 — Idiomas novos: grego, latim, turco, indonésio e malaio](abertos/23-idiomas-novos-grego-latim-turco-indonesio-e-malaio.md)
- [ ] [24 — Camadas do texto: forma latina em cima, original e tradução embaixo](abertos/24-camadas-do-texto-forma-latina-original-e-traducao.md)
- [ ] [25 — Textos sagrados com referências: Bíblia, Alcorão e outros livros](abertos/25-textos-sagrados-com-referencias.md)
- [ ] [26 — Prova de conceito das vozes em outros idiomas (TTS)](abertos/26-prova-de-conceito-das-vozes-em-outros.md)
- [ ] [27 — Vozes em outros idiomas: integrar o que foi aprovado ou encerrar](abertos/27-vozes-em-outros-idiomas-integrar-o-que.md) (Decisão 128d)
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
- [ ] [40 — App instalado pelo navegador: instalação, arquivos e aviso de versão nova](abertos/40-app-instalado-pelo-navegador-instalacao-arquivos-e.md) (Decisão 128e)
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

A fila foi renumerada em sequência direta, na ordem da lista acima. Os prompts feitos saíram da pasta e são lidos pelos links do commit, com o número de quando foram executados. Textos históricos (as decisões, os prompts e os relatórios lidos pelo commit) e os comentários do código continuam com os números antigos: use esta tabela para lê-los.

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
