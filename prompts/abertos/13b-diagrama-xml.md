# PROMPT 13b — Diagrama XML: editor de diagramas no estilo do draw.io, simples e acessível

**Critério da revisão de qualidade (Decisão 94)** — Separar viabilidade, contrato e edição. Validar diagrama simples, descrição acessível e ida e volta XML.

- [ ] Feito

> **Ajuste de 20/12/2026 (Decisão 98):** o Diagrama XML é a soma do [Miro](https://miro.com/) e do draw.io: edição livre como nos dois, modelos prontos (fluxograma, organograma, UML e outros) e biblioteca de formas, menu completo e bem organizado e slides com modo de apresentação como no Miro, num módulo que a Documentação (Prompt 10) e o Mapa mental (13c) reaproveitam. O "mais simples" do escopo abaixo passa a ser a organização do menu, sem tirar funções; a acessibilidade (3.3) continua o centro. Os modelos e as formas são do projeto ou de licença compatível, conferida uma a uma. O estudo REA (85g) inclui os modelos, as formas e os slides do Miro. Levar ao quadro de decisões se os slides e os modelos cabem nas três partes ou viram uma parte própria, e se o "/diagrama" no corpo da Documentação entra aqui.

> **Ajuste de 18/12/2026 (Decisão 85g):** as funções do editor de diagramas devem parecer com as do draw.io e com as d[Visual Paradigm](https://www.visual-paradigm.com/) (software proprietário: só referência de funções, sem copiar código, formas, ícones nem o visual). No levantamento (item 2), listar as funções dos dois que cabem nesta etapa e levar ao quadro de decisões as que mudarem o escopo; continua valendo "mais simples e mais acessível" e nada sai do navegador. Para levantar as funções do Visual Paradigm, o 13b começa por um estudo com a skill REA ("Reverse Engineer Anything"; candidatas: [smartworldarafath/REA_Skill](https://github.com/smartworldarafath/REA_Skill), [morluto/rea](https://github.com/morluto/rea/tree/main/.agents/skills) e o [guia](https://www.getclaudeskills.com/blog/reverse-engineer-anything-guide)); a instalação fica para o 13b, depois de ler a skill escolhida. As funções do Visual Paradigm são unidas às do draw.io numa lista só, que é a referência do editor. Cuidados: conferir antes a licença de uso do Visual Paradigm (software proprietário costuma proibir descompilar e fazer engenharia reversa); estudar pelo uso do programa e pela documentação pública, em sala limpa: o estudo produz só a lista de funções, e o código do app parte dessa lista, nunca do código, das formas ou do visual dele (o projeto é MIT).

```txt
Escopo: o tipo de conteúdo "Diagrama XML" e o tipo de Caderno "Diagramas". O editor geral ganha uma barra própria para desenhar diagramas com as funções do draw.io (formas, ligações, texto, mover, redimensionar, alinhar, cores, desfazer, zoom e grade), de forma mais simples e acessível, sobre a biblioteca maxGraph. O corpo é o XML do draw.io, e o arquivo abre no draw.io. O diagrama pode ser salvo avulso (JSON, PDF e EPUB) ou adicionado a um Caderno de Diagramas, de Documentação ou Misto, e tem um cartão próprio na tela inicial. Fica para depois: o diagrama dentro do corpo de uma Documentação ("/diagrama" no editor do Prompt 10; ver o item 8); colaboração e qualquer serviço de rede; bibliotecas de formas de terceiros; o visual definitivo (Prompt 28).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 13b (entra depois do 13a sem renumerar a fila, como o 2a e o 13a). Decisão 84 e a questão prompts/decisoes/11-diagrama-xml-e-mapas-mentais.md. O catálogo em js/config.js (LESSON_TYPE_CATALOG, NOTEBOOK_TYPE_CATALOG, LESSON_FIELDS, CDN e CDN_INTEGRITY) e as regras em js/study/notebook-types.js; o editor geral (js/screens/ContentEditorScreen.js, js/screens/content/, js/study/content-editor.js); o pacote v3 com tipoConteudo e campos (js/contracts/package.js, Prompt 3 parte 1b) e o PDF e o EPUB avulsos (js/study/content-file.js, js/pdf/exporter.js, js/epub/exporter.js); a recuperação (js/study/notebook-recovery.js e LOSSES); os cartões da tela inicial (js/study/home-actions.js); o modelo de tipo do Prompt 13a; as etiquetas do Prompt 7. Decisões 37, 41, 50, 54, 74, 80, 81, 83 e 84. Referência de funções: https://github.com/jgraph/drawio (não copiar código nem as formas dele sem conferir a licença de cada parte).
Origem: pedido do dono do projeto em 18/12/2026, durante o Prompt 3 (1b): "Aqui eu quero as mesmas funcionalidades, mas de formas mais acessíveis e mais simples. Podemos aqui usar o editor geral + essa nova barra para editar e fazer o fluxo do draw.io."
Depende dos Prompts 3, 7, 10 e 13a. Vem antes dos Prompts 31 e 32: o tipo e o modo do corpo entram no contrato e no formato final sem migração.

Tarefa: deixar a pessoa desenhar, guardar e reabrir diagramas no app, com o teclado e com o mouse, sem que nada saia do navegador.

## 1. Pré-condições e divisão
- Prompts 3 (as três partes e a 2/2), 7, 10 e 13a mesclados.
- Demo do editor de diagramas (prompts/planejamento/saidas/telas/), no tema escuro e no celular, aprovada antes do código, mostrando a barra, a lista acessível (3.3) e o cartão novo na tela inicial.
- Prova de conceito do maxGraph antes do plano: carrega por <script type="module"> do CDN com versão fixa, sem etapa de build; tamanho medido (comprimido); funciona no Chromium, no Firefox e no WebKit; licença conferida. Se não carregar sem build ou passar de um tamanho razoável, parar e perguntar.
- Três partes com PRs próprios. 1. Viabilidade, licenças e contratos com exemplos de ida e volta. Respeitar as paradas antes de avançar. 2. Editor acessível com desfazer e refazer em memória, sem expor fluxo incompleto. 3. Integração completa com cartão, avulso, Caderno, formatos, recuperação e testes de ponta a ponta. Ciclo 05 só após a última parte.

## 2. Levantamento antes de editar
- Estudo REA do Visual Paradigm (Decisão 85g): conferir a licença de uso, ler e instalar a skill REA escolhida, levantar as funções em sala limpa e uni-las às do draw.io numa lista de funções, apresentada no quadro de decisões antes do plano. Estratégia confirmada na Decisão 85(g): só as instruções da skill do morluto/rea, uso dos programas e documentação pública numa conta de teste, sem descompilar, e uma matriz de funções em texto que serve ao 13b e ao 13c (com o Miro, Decisão 85h).
- Tudo o que lê o catálogo e o modo do corpo: o validador do Caderno, o pacote v3, o PDF, o EPUB, a recuperação, o editor geral, o "Adicionar ao caderno", a tela inicial e o Gerenciar.
- O formato do draw.io: o arquivo .drawio (<mxfile> com <diagram>, às vezes comprimido em deflate + base64) e o <mxGraphModel> sem compressão. O que o maxGraph lê e grava.
- Os riscos do XML vindo de fora: DOCTYPE e entidades, rótulos em HTML, links e imagens externas, tamanho.

## 3. O que muda
### 3.1 O tipo e o modo do corpo (os nomes no JSON são parada obrigatória)
- Tipo de conteúdo "Diagrama XML" (proposta de id: `diagrama`) com um modo de corpo novo (proposta: `diagrama`), cujo corpo é o <mxGraphModel> do draw.io, sem compressão.
- Tipo de Caderno "Diagramas" (proposta: `diagramas`), que sugere o Diagrama XML. O Caderno de Documentação passa a aceitar o Diagrama XML (e o Mapa mental, no 13c); o Misto aceita todos.
- Validação: XML bem formado, sem DOCTYPE nem entidades, só os elementos e atributos do modelo do draw.io, rótulos como texto (HTML tirado ou limpo, nunca injetado), sem imagens nem links externos carregados, limite de tamanho medido. Um diagrama inválido não abre e diz por quê; um atributo desconhecido é descartado.
- "Estudar esta lição" começa desligado; a revisão do conteúdo inteiro ("Lembrei" e "Preciso rever") vale como nos outros tipos.
### 3.2 A barra de diagramas (no editor geral)
- Formas básicas (retângulo, retângulo arredondado, elipse, losango, texto, nota), ligação entre formas (com seta, rótulo e estilo reto ou em ângulos), selecionar, mover, redimensionar, duplicar, apagar, alinhar e distribuir, trazer para frente e mandar para trás, cores e bordas a partir dos tokens (tema claro e escuro), desfazer e refazer, zoom, ajustar à tela e grade.
- Mais simples que o draw.io: uma barra só, com rótulos escritos (não só ícones), sem painéis escondidos; as funções avançadas num menu "Mais".
### 3.3 Acessibilidade (o centro do pedido)
- Tudo pelo teclado: Tab entre as formas, setas para mover, Shift+setas para redimensionar, Enter para editar o texto, um atalho para ligar a forma selecionada a outra escolhida numa lista.
- Uma "lista do diagrama" ao lado (ou numa aba, no celular): as formas e as ligações em texto ("Início → Decisão: sim"), editável, sincronizada com o desenho. É a alternativa em texto para quem usa leitor de tela, e sai no livro.
- Anúncios para o leitor de tela (aria-live) ao criar, ligar e apagar; o axe sem violações no ponta a ponta.
### 3.4 Arquivos
- "Importar do draw.io": abre um .drawio ou .xml (comprimido ou não; para descomprimir, DecompressionStream do navegador, sem biblioteca nova se der), validado como em 3.1.
- "Baixar para o draw.io": grava o .drawio, para a pessoa continuar no draw.io se quiser ("Liberdade").
- Avulso e Caderno: o pacote v3 e o Caderno v1 guardam o XML no corpo (campo opcional ou modo novo, conforme a regra "Formatos"; apresentar no plano o tamanho medido).
- PDF e EPUB: o diagrama como imagem (SVG no EPUB; no PDF, vetor ou imagem em boa resolução, medido) e a lista do diagrama logo abaixo, em texto. A recuperação refaz o XML pelo pacote embutido ou registra a perda em LOSSES.
### 3.5 Tela inicial
- Cartão "Diagrama XML" em "Criar conteúdo", gerado do catálogo, com a ajuda dizendo só o que existe (ícone no tamanho da parte 1c do Prompt 3). Atualizar a regra "Tela inicial" do CLAUDE.md com o cartão.

## 4. Sem perder caminhos
Cadernos e conteúdos sem diagramas abrem e saem iguais; os tipos do catálogo, os cartões de hoje e o Caderno de Documentação continuam iguais, só aceitando um tipo a mais.

## 5. Textos
A barra, a lista do diagrama, os avisos e o cartão nos 8 idiomas. O texto das formas é da pessoa e não é traduzido (data-i18n-ignore).

## 6. Testes
- Unitários: a validação do XML (DOCTYPE, entidades, HTML nos rótulos, imagem externa, tamanho, atributo desconhecido), a ida e volta do .drawio comprimido e não comprimido, a lista do diagrama a partir do modelo, o tipo no Caderno de Diagramas, no de Documentação e no Misto, e a recusa nos outros (com "Tornar Misto").
- Um diagrama faz a ida e volta idêntica (JSON, PDF e EPUB) e a recuperação; nada guardado no navegador; nenhuma requisição de rede além do CDN fixo.
- Ponta a ponta: criar um diagrama pelo cartão só com o teclado (três formas e duas ligações), salvar avulso, reabrir, adicionar a um Caderno de Documentação, baixar o .drawio e importá-lo de volta; o axe em cada tela.

## 7. Critérios de aceitação
A pessoa desenha um fluxograma só com o teclado ou só com o mouse, lê o diagrama na lista em texto, salva avulso, reabre, adiciona a um Caderno de Diagramas ou de Documentação, baixa o PDF e o EPUB com o desenho e a lista, e leva o arquivo ao draw.io e de volta.

## 8. Parar e perguntar
Os nomes no JSON (3.1), o resultado da prova de conceito do maxGraph, a demo, o tamanho dos arquivos, e se o "/diagrama" dentro do corpo da Documentação entra aqui ou fica para depois (questão 11, adiada).

## 9. Documentação
docs/FORMATO-CADERNO.md, docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/ARQUITETURA.md, o README, a CSP do index.html, js/config.js (CDN e CDN_INTEGRITY), o guia de uso (Prompts 37 e 38), a regra "Tela inicial" do CLAUDE.md e o CHANGELOG.
```
