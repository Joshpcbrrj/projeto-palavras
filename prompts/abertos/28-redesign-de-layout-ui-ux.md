# PROMPT 28 — Redesign de layout (UI/UX)

**Critério da revisão de qualidade (Decisão 94)** — Exigir inventário dos caminhos antes e depois do redesign e verificar zoom, toque e teclado.

- [ ] Feito

> **Ajuste do Prompt 6 (3.64.0, 01/01/2027):** O fim do estudo e a tela Textos usam o cartão "Guardar este estudo" (`js/ui/studyOutputs.js`), com "Guardar no Caderno", "Baixar" e "Continuar depois", e Idiomas separa "Caderno" e "Continuar". Este prompt cuida do visual, sem mudar a ordem dos grupos nem tirar ações.

> **Ajuste das Decisões 118 e 119 (30/12/2026):** Os textos passam a "Marcador com imagens" (`.shn`) e "Marcador sem imagens" (JSON), nos 8 idiomas, junto com os ícones. Pré-condição: o estudo avulso já salvar em `.shn`, com o ponto de parada (119d, no [Prompt 27c](27c-estudo-avulso-em-shn.md)). Usar as [cinco imagens](../planejamento/saidas/telas/identidade/identidade-proposta.png): o livro do app, o marcador e o carimbo do Caderno (`.shn` e JSON) e as mãos e a agulha do avulso (`.shn` e JSON), estes quatro junto das ações e dos cards que salvam, abrem ou mostram cada arquivo. O nome do arquivo continua escrito ao lado do ícone. Mostrar a demo e conferir o contraste nos dois temas.

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** Entram neste prompt os atalhos de teclado com o painel "?" e o modo foco (Decisão 102l). Os atalhos não disputam teclas com o navegador, com o leitor de tela nem com a digitação, e o painel lista só os que valem na tela aberta. O modo foco esconde o que não é estudo, tem saída visível e pelo Esc, e vale só na visita. O desenho cobre também as telas novas: calendário, fila do dia, `.shn`, imagem da palavra, digitar a resposta, importar TSV e Caderno de exemplo. O Diagrama e o Mapa mental não existem nesta etapa (Decisão 100d). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Ler antes `prompts/planejamento/contexto/04-identidade-visual.md`, ajustado no planejamento 03 aos vários tipos de Caderno (Decisão 61d), e o `docs/plans/PLANO-EVOLUCAO.md`. O redesign cobre também as telas dos tipos de Caderno, das notas e da escolha do modo de revisão (Decisões 53, 55 e 57). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** Usar a seção "Direção visual" do `docs/plans/PLANO-EVOLUCAO.md` (paleta sobre os tokens de `css/settings/tokens.css`, Spectral nos títulos, ícones SVG de traço, o marcador de livro, o que é só estilo e o que é estrutural). Decidir com o dono do projeto se a tela inicial passa a ser organizada pelos Cadernos, e não pelos três modos. Conferir a largura no celular (390 px) com as ferramentas do navegador ou o Playwright do Prompt 18 (feito), porque a captura do planejamento 03 não foi conclusiva. Desenhar os ícones de cada tipo de Caderno (E03), as marcas "Estudar" e "Fora do estudo" (E01) e o painel das notas (E02). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 71 (12/12/2026):** O botão "Criar Caderno" na tela inicial, com a escolha do tipo e a primeira lição escrita no app, chega antes, na [E11](https://github.com/Joshpcbrrj/projeto-palavras/blob/3b15fc7f9e2430b7ee3dd9983415eecb73aaf720/prompts/feitos/E11-criar-caderno-na-tela-inicial.md). Este prompt desenha o visual dele e decide com o dono do projeto o resto da organização da tela inicial pelos Cadernos.

> **Ajuste da Decisão 74 (12/12/2026):** A organização da tela inicial pelos Cadernos já foi decidida e chega antes: a [E13](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/E13-tela-inicial-organizada-pelos-cadernos.md) (tela inicial e subpágina Idiomas, com a [demo aprovada](../planejamento/saidas/E13-tela-inicial-demo.png)), a [Prompt 4 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/552790efcfb02afabb1ff065a02b97e9108df71b/prompts/abertos/04-calendario-de-revisoes.md) (calendário de revisões) e a [Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3c9e110d86b357d1ab6d957c663b2fdf65bc3603/prompts/abertos/06-subtelas-da-tela-inicial.md) (subtelas). Este prompt cuida do visual dessas telas, sem mudar a organização aprovada.

> **Ajuste da E13 (12/12/2026):** A organização já foi feita na E13 (1/2, 3.41.0): tela inicial (`js/screens/MenuScreen.js`, com a lógica em `js/study/home-actions.js`), subpágina Idiomas (`#/idiomas`), página Apoie (`#/apoie`) e a linha do rodapé. As regras de CSS estão juntas na seção "Tela inicial organizada pelo Caderno" do `css/screens.css` (`.home-*`, `.manual-strip*`, `.back-link`), com cores provisórias nos cartões; o nome SkillHNotes, o lema e os ícones de cada tipo nos atalhos ficam para este prompt e o 32.

> **Ajuste da Decisão 81 (17/12/2026):** A parte de baixo da tela inicial segue a Decisão 80 (c) com as respostas da Decisão 81: "Criar conteúdo", com um cartão por tipo (Idiomas, Documentação, Ler, Diário, Música, Conteúdo livre e "Mais tipos"), e "Continuar" (conteúdo salvo, Marcador e calendário), feitos na [Prompt 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md); os painéis "Lições" e "Abrir arquivo" saíram. O visual inclui os cartões de tipo, "Continuar", o layout geral do editor e os editores de cada tipo (Documentação e Diário no Prompt 10, Música no Prompt 11, Conteúdo livre no Prompt 13), as etiquetas de funcionalidade e o "Editar caderno" em dois níveis (Prompt 7), a Nota ao final de cada conteúdo e "Conteúdo" no lugar de "Lição". Os ajustes acima sobre a organização da tela inicial ficam trocados por este. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: visual e layout, sem mudar regras nem formatos. Os botões do guia e da instalação (Prompts 38 e 40) só ganham o lugar reservado.

Contexto: Projeto "Aprendendo Palavras". As funcionalidades desta rodada estão concluídas (os prompts anteriores a este na fila), incluindo o EPUB, o Caderno, a revisão, o Gerenciar, a fonética, a escrita do japonês, a escolha do trecho e as vozes do MP3 (ou o encerramento delas).

Tarefa: Reformular o layout e a experiência visual, sem alterar a lógica.

## 1. Mapeamento
- Não usar o Cartographer aqui (a revisão de arquitetura é o Prompt 29). Atualizar docs/ARQUITETURA.md com a parte de CSS e componentes.
- Ler as pastas de css/ (por camada, divididas no Prompt 1, Decisões 67 e 82: settings, base, layout, utilities, components e screens) e index.html. Estilo novo vai para o arquivo da área dele.
- As telas em JS estão divididas por responsabilidade desde o Prompt 2 (Decisão 68): ao mudar a montagem de uma tela, mexer no módulo da área dela, conforme a docs/ARQUITETURA.md.

## 2. Proposta visual (aguardar aprovação)
Apresentar antes de editar arquivos:
- Paleta, tipografia, hierarquia, layout desktop, layout mobile, controles, espaçamentos, superfícies, ícones, estados, microinterações e navegação.
- Incluir a tela de escolha do trecho de arquivos externos, a opção de fonética e a fonética no modo Palavras (com a escolha de escrita do japonês), a escolha de escrita da interface em japonês, a área de exportação com PDF, EPUB, kits com MP3 e combinados, a tela `#/revisar` ("Cadernos abertos" ou "Abrir arquivo", já organizada na parte 1 do código do Prompt 6, com uma área de arquivos só) e as telas do Caderno (criar, converter, incrementar, editar e revisar, com "Mais opções" nos diálogos desde a parte 2 do código do Prompt 6, e com a faixa "Revisando o Conteúdo N" e o "Concluir revisão"), a tela Gerenciar Caderno (uma só desde a parte 2 do código do Prompt 6, com "Ver como PDF ou EPUB") com os visualizadores e o menu da tela inicial dividido em PDF e EPUB.
- Incluir também o painel de estudo e o calendário do Caderno, as marcas das palavras repetidas, o lembrete do topo e os avisos dos arquivos do Caderno, a tela de recuperação do JSON e, se o Prompt 27 integrou outras vozes, o seletor de voz do MP3.
- Prever no topo da tela o lugar dos botões que vêm depois: "Guia de uso" (Prompt 38), "Instalar o app" e o aviso "Versão X lançada. Clique para atualizar" (Prompt 40).
- Usar os tokens existentes de css/settings/tokens.css (`--superficie`, `--texto`, `--primaria`...). O tema escuro depende deles.
- Não adicionar biblioteca de UI sem benefício demonstrado (plano, fase G).

## 3. Responsividade
- Mobile: uma coluna, controles acessíveis.
- Tablet: adaptação pela largura.
- Desktop: duas colunas quando fizer sentido, sem espaço vazio desnecessário.
- Telas grandes: largura máxima do conteúdo, para evitar linhas longas.

## 4. Preservação
- Manter IDs, seletores, eventos e listeners usados pelo JavaScript. Se mudar algum, atualizar todas as referências.
- Manter fluxos de exportação e importação (PDF e EPUB), Caderno, Gerenciar Caderno, a divisão PDF/EPUB do menu, i18n e PWA.
- Se o layout do PDF ou do EPUB do Caderno mudar, os testes da recuperação do JSON (Prompt 11, feito) e do mapa de páginas (Prompt 24, feito) precisam dar o mesmo resultado.
- Não remover componentes funcionais por questões estéticas.

## 5. Acessibilidade
Navegação por teclado, foco visível, contraste, alvos de toque, hierarquia semântica, rótulos e leitores de tela, `prefers-reduced-motion`.

## 6. Implementação (somente após aprovação)
- Organizar estilos e evitar duplicação.
- Verificar desktop, tablet e mobile, nos temas claro e escuro, com capturas antes e depois. Isso fecha a pendência de P2 sobre a conferência visual dos botões de EPUB e o G3 do plano.

## Validação
`npm run check` e testes de tela.

## Git
- Branch: `feat/redesign-layout`.
- Commit: `feat: redesign application layout and user interface`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Decisões visuais, arquivos, componentes afetados, testes, responsividade e limitações.
```
