# PROMPT E18 — Leitura de livros com narração, destaques e a lição Destaque

- [ ] Feito

```txt
Escopo: ler um livro no app, capítulo a capítulo, com a narração e o shadowing do leitor de Textos; escolher trechos como destaques, com o campo “Notas”; levar os destaques ao Caderno como lição do tipo novo "Destaque". Vale primeiro para o EPUB (o pedido do dono do projeto) e, se o plano mostrar que sai de graça pelo visualizador da E15, para o PDF com texto, o TXT e o MD. Fica para depois: quadrinhos e mangás (E19); o nome "Marcador" do progresso salvo (E20); guardar o livro ou os destaques no navegador (não é permitido); OCR; EPUB com DRM (recusado como hoje); o visual definitivo (Prompt 43).

Segue o padrão das etapas E (prompts/README.md). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, etapa E18 da série E (Decisão 48). Decisão 76 (pedido do dono do projeto durante a E13, 12/12/2026). O leitor de Textos (js/screens/TextScreen.js) já narra frase a frase, com shadowing, pausa e velocidade (PLANO-DE-MELHORIAS.md, A2 e F1). A E15 (2/2) abre o EPUB e o PDF externos no visualizador, escolhe capítulos ou trechos e leva o trecho ao estudo ou a uma lição; a E18 acrescenta o modo "Ler o livro" e os destaques. O tipo "Trecho" (autor, livro, ano, capítulo, páginas) já existe; o dono do projeto escolheu um tipo novo, "Destaque", para a lição que nasce da leitura (Decisão 76c). Decisões 6, 13, 41, 50, 53, 64, 69, 71, 73, 74f, 76, 77 e a regra "Dados do usuário" do CLAUDE.md. Ler as descrições dos PRs da E15 (1/2 e 2/2), docs/FORMATO-CADERNO.md ("Tipos de Caderno e de lição") e o Prompt 88 (capturar expressões no leitor).
Origem: pedido do dono do projeto, 12/12/2026: "Lembrando que o shadowing e a narração podem ser ligados e desligados também. E também quero as opções de deixar mais lento ou mais rápido, como no estudo das lições de idiomas. A ideia é ter um conjunto de ferramentas para que o usuário possa ter para usar." E antes: "Também queria suporte para ler um livro epub nele usando nossa função de shadowing e narração. Também queria que desse, nessa opção, para o usuário escolher partes para inserir em notas. As notas servem como marcadores do livro e indicam o trecho. O usuário pode por anotações em cima, e podem adicionar ao caderno como lição de nome: Leitura." Na mesma conversa, os trechos passaram a se chamar "Destaques" (o nome "Marcador" ficou para o progresso salvo, Decisão 77). Depende da E15 (2/2) e da E17.

Tarefa: Transformar o visualizador num lugar para ler o livro ouvindo, marcar o que importa e guardar no Caderno.

## 1. Pré-condições e divisão
- Duas partes, cada uma um PR com a própria versão (Decisão 78):
  - **1/2 Ler com narração:** "Ler o livro", "Próximo capítulo" e "Capítulo anterior" e a barra de ferramentas de leitura (item 3.1). Sem formato novo.
  - **2/2 Destaques e a lição Destaque:** os destaques (item 3.2) e o tipo novo `destaque` (item 3.3), com a parada para o JSON da lição.
- Demo em imagem antes do código de cada parte: na 1/2, o modo "Ler o livro" com a barra; na 2/2, a lista de destaques e o "Adicionar ao Caderno".

## 2. Levantamento antes de editar
- O visualizador da E15 (subtela, módulo de partes, js/study/file-parts.js ou o nome final) e js/epub/importer.js (capítulos e sumário).
- js/screens/TextScreen.js: como o texto entra no leitor, a narração frase a frase, o shadowing, e o que acontece com um texto longo (um capítulo inteiro).
- 2/2: js/config.js (`LESSON_TYPE_CATALOG`, `NOTEBOOK_TYPE_CATALOG`, `LESSON_FIELDS`), js/study/notebook-types.js, o validador do Caderno, a recuperação pelas páginas (`LOSSES`) e o desenho da lição no PDF e no EPUB.
- 2/2: js/ui/writtenLesson.js ("Nova lição"), a escolha do Caderno (E13 2/2) e js/ui/restrictedType.js (E12).
- A lógica (destaques, a lição montada a partir deles) vai em js/study/.

## 3. O que muda (Decisão 76)
### 3.1 Ler o livro (1/2)
- **Decidido:** no visualizador, um EPUB ganha "Ler o livro": o capítulo escolhido abre no leitor de Textos, com a narração e o shadowing de hoje, e o leitor oferece "Próximo capítulo" e "Capítulo anterior" sem voltar ao visualizador.
- **Decidido (ferramentas de leitura, pedido do dono do projeto, 12/12/2026):** a leitura tem um conjunto de ferramentas que a pessoa liga e desliga como quiser, as mesmas do estudo das lições de idiomas: **narração** ligada ou desligada (desligada, o livro é lido em silêncio, com o destaque da frase e o avanço pela pessoa); **shadowing** ligado ou desligado (o "Modo shadowing" do leitor: ocultar o texto e pausar depois de cada frase para repetir); **velocidade** mais lenta ou mais rápida (o `speedControl` do leitor, `SPEECH_RATE` de 0,5× a 1,5×); a pausa entre frases e os atalhos de teclado de hoje. As ferramentas ficam juntas numa barra do leitor, visível no celular, e a escolha vale para o livro inteiro durante a visita (nada guardado no navegador). Nenhuma ferramenta nova de áudio é criada: a E18 reaproveita as do leitor (js/screens/TextScreen.js e js/ui/components.js), sem uma segunda cópia.
- **Analisar e propor no plano:** como lembrar o capítulo em que a pessoa está durante a visita (sem guardar nada no navegador) e se o progresso salvo (o Marcador, Decisão 77) pode guardar a posição no livro sem mudar o formato do progresso; capítulos muito longos (dividir em partes?); outros formatos além do EPUB.

### 3.2 Destaques (2/2)
- **Decidido:** a pessoa seleciona um trecho (no leitor ou no visualizador) e escolhe "Destacar"; o destaque guarda o trecho, a posição (capítulo e, quando houver, a página) e um único campo “Notas” opcional, editável depois.
- **Decidido:** a lista "Destaques" do livro mostra os destaques na ordem do livro; um clique leva ao trecho. Os destaques existem só na visita e somem ao fechar a página: a tela avisa, e o caminho para guardá-los é levá-los ao Caderno (3.3).
- **Analisar e propor no plano:** a seleção pelo teclado e no celular (como no Prompt 88) e o conflito com a seleção da captura de expressões.

### 3.3 Lição "Destaque" (2/2)
- **Decisão 79, parte 2/2.** Uma lição Destaque por seleção. Cada uma contém apenas um campo “Notas” editável para a anotação pessoal. Não duplicar como nota geral nem remover as notas gerais. Antes de adicionar, calcular vagas e informar quanto aumentar para caberem todos. Oferecer seleção parcial, novo Caderno ou aumento se possível, respeitando o máximo de 500 e o tamanho do arquivo. Testar lote exato, excesso, cancelamento sem alteração e ordem dos destaques. Validar ida e volta e recuperação pelas páginas. Se uma versão incompatível puder perder dados, bloquear a operação e orientar a atualização.
- **Decidido:** tipo de lição novo no catálogo, `destaque` ("Destaque"), modo do corpo `texto`, com os campos do Trecho (autor, livro, ano, capítulo, páginas) e a posição no livro; entra no Caderno de Livro e no Misto (a regra do que cada tipo aceita, Decisão 71e, decide os outros; o aviso de tipo restrito e o "Tornar Misto" valem como em toda parte).
- **Decidido:** ao adicionar a um Caderno aberto ou novo, cada destaque vira uma lição própria. Preencher título e autor quando o EPUB informar, permitindo edição.
- **Antes do código:** apresentar o JSON proposto, as chaves e a recuperação. Verificar compatibilidade do tipo novo com o contrato v1 e bloquear operações com risco de perda.

## 4. Textos
1/2: "Ler o livro", os capítulos e a barra de ferramentas. 2/2: "Destacar", "Destaques", o campo “Notas”, "Adicionar ao Caderno", o tipo "Destaque" e os campos novos.

## 5. Testes
- 1/2, leitura: capítulo seguinte e anterior, primeiro e último capítulo, capítulo vazio, livro sem sumário.
- 1/2, ferramentas: narração ligada e desligada, shadowing ligado e desligado, velocidade no mínimo e no máximo, a escolha mantida ao trocar de capítulo.
- 2/2, destaques: criar, anotar, editar, apagar, ordem do livro, seleção vazia recusada, seleção pelo teclado.
- 2/2, lição Destaque: catálogo, validação (tipo, campos), Caderno de Livro e Misto, tipo restrito com "Tornar Misto", ida e volta pelo JSON, pelo PDF e pelo EPUB, recuperação pelas páginas e as perdas registradas.
- Nas duas: nada guardado no navegador (teste que confere o armazenamento depois do fluxo).
- Ponta a ponta: (1/2) abrir um EPUB, ler um capítulo ouvindo, mudar a velocidade, desligar a narração e ir ao próximo; (2/2) destacar dois trechos com “Notas” e levá-los a um Caderno de Livro como duas lições Destaque; baixar e reabrir.

## 6. Critérios de aceitação
- 1/2: a pessoa lê um EPUB capítulo a capítulo no leitor, com narração, shadowing e velocidade ligáveis, sem voltar ao visualizador para trocar de capítulo e sem nada guardado no navegador.
- 2/2: a pessoa destaca trechos com “Notas” e os leva ao Caderno como lições Destaque individuais, com ida e volta pelo JSON, pelo PDF e pelo EPUB.
- Nenhuma segunda cópia das ferramentas de áudio do leitor.

## 7. Documentação
README.md, docs/ARQUITETURA.md, CHANGELOG em cada parte; na 2/2, também docs/FORMATO-CADERNO.md (tipo `destaque`), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md (a lição no arquivo).

## Validação (roteiro manual)
A 2/2 mexe no Caderno, no PDF e no EPUB: rodar o `npm run epubcheck`. No navegador: um EPUB de livro real, longo, ouvido por dois capítulos (1/2); destaques levados ao Caderno, baixado e reaberto (2/2).

## Git
- Branches: `feat/leitura-de-livros` (1/2) e `feat/leitura-destaques` (2/2).
- Commits: `feat: read books chapter by chapter with narration and shadowing` (1/2) e `feat: book highlights and reading lessons` (2/2).

## Relatório final (além do padrão)
A leitura e os destaques, a lição Destaque no JSON, no PDF e no EPUB e o que muda para a E19 (o visualizador com imagens), a E20 (a posição no livro no Marcador), o Prompt 88 (seleção) e o Prompt 46 (o tipo novo na v2 do Caderno).
```
