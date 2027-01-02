# PROMPT 8 — Leitura de livros com narração, destaques e o conteúdo Destaque

**Critério da revisão de qualidade (Decisão 94)** — Separar a posição de leitura dos destaques. Validar reabertura sem gravar dados locais.

- [ ] Feito

```txt
Escopo: ler um livro no app, capítulo a capítulo, com a narração e o shadowing do leitor de Textos; escolher trechos como destaques, cada um com a Nota (o campo da Decisão 81d); levar os destaques ao Caderno como conteúdos do tipo novo "Destaque". Vale primeiro para o EPUB (o pedido do dono do projeto) e, se o plano mostrar que sai de graça pelo visualizador do Prompt 5, para o PDF com texto, o TXT e o MD. Fica para depois: quadrinhos e mangás (Prompt 9); guardar o livro ou os destaques no navegador (não é permitido); OCR; EPUB com DRM (recusado como hoje); o visual definitivo (Prompt 28).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 8 (a antiga etapa E18 da série E, Decisão 48). Decisão 76 (pedido do dono do projeto durante a E13, 12/12/2026). O leitor de Textos (js/screens/TextScreen.js) já narra frase a frase, com shadowing, pausa e velocidade (docs/plans/PLANO-DE-MELHORIAS.md, A2 e F1). O Prompt 5 (2/2) abre o EPUB e o PDF externos no visualizador, escolhe capítulos ou trechos e leva o trecho ao estudo ou a uma lição; o Prompt 8 acrescenta o modo "Ler o livro" e os destaques. O tipo "Trecho" (autor, livro, ano, capítulo, páginas) já existe; o dono do projeto escolheu um tipo novo, "Destaque", para a lição que nasce da leitura (Decisão 76c). Decisões 6, 13, 41, 50, 53, 64, 69, 71, 73, 74f, 76, 77, 80 e 81 e a regra "Dados do usuário" do CLAUDE.md. Desde a etapa base (Prompt 3), o cartão Ler leva ao visualizador (Prompt 5), todo conteúdo nasce avulso, cada conteúdo tem a Nota e o progresso salvo se chama "Marcador". Ler as descrições dos PRs do Prompt 5 (1/2 e 2/2), docs/FORMATO-CADERNO.md ("Tipos de Caderno e de lição") e o Prompt 72 (capturar expressões no leitor).
Origem: pedido do dono do projeto, 12/12/2026: "Lembrando que o shadowing e a narração podem ser ligados e desligados também. E também quero as opções de deixar mais lento ou mais rápido, como no estudo das lições de idiomas. A ideia é ter um conjunto de ferramentas para que o usuário possa ter para usar." E antes: "Também queria suporte para ler um livro epub nele usando nossa função de shadowing e narração. Também queria que desse, nessa opção, para o usuário escolher partes para inserir em notas. As notas servem como marcadores do livro e indicam o trecho. O usuário pode por anotações em cima, e podem adicionar ao caderno como lição de nome: Leitura." Na mesma conversa, os trechos passaram a se chamar "Destaques" (o nome "Marcador" ficou para o progresso salvo, Decisão 77). Depende do Prompt 5 (2/2) e do Prompt 7.

Tarefa: Transformar o visualizador num lugar para ler o livro ouvindo, marcar o que importa e guardar no Caderno.

## 1. Pré-condições e divisão
- Duas partes, cada uma um PR com a própria versão (Decisão 78):
  - **1/2 Ler com narração:** "Ler o livro", "Próximo capítulo" e "Capítulo anterior" e a barra de ferramentas de leitura (item 3.1). Sem formato novo.
  - **2/2 Destaques e o conteúdo Destaque:** os destaques (item 3.2) e o tipo novo `destaque` (item 3.3), com a parada para o JSON do conteúdo.
- Demo em imagem antes do código de cada parte: na 1/2, o modo "Ler o livro" com a barra; na 2/2, a lista de destaques e o "Adicionar ao caderno".

## 2. Levantamento antes de editar
- O visualizador do Prompt 5 (subtela, módulo de partes, js/study/file-parts.js ou o nome final) e js/epub/importer.js (capítulos e sumário).
- js/screens/TextScreen.js: como o texto entra no leitor, a narração frase a frase, o shadowing, e o que acontece com um texto longo (um capítulo inteiro).
- 2/2: js/config.js (`LESSON_TYPE_CATALOG`, `NOTEBOOK_TYPE_CATALOG`, `LESSON_FIELDS`), js/study/notebook-types.js, o validador do Caderno, a recuperação pelas páginas (`LOSSES`) e o desenho da lição no PDF e no EPUB.
- 2/2: o editor geral, a Nota e o "Adicionar ao caderno" (Prompt 3) e js/ui/restrictedType.js (E12).
- A lógica (destaques, o conteúdo montado a partir deles) vai em js/study/.

## 3. O que muda (Decisão 76)
### 3.1 Ler o livro (1/2)
- **Decidido:** no visualizador, um EPUB ganha "Ler o livro": o capítulo escolhido abre no leitor de Textos, com a narração e o shadowing de hoje, e o leitor oferece "Próximo capítulo" e "Capítulo anterior" sem voltar ao visualizador.
- **Decidido (ferramentas de leitura, pedido do dono do projeto, 12/12/2026):** a leitura tem um conjunto de ferramentas que a pessoa liga e desliga como quiser, as mesmas do estudo das lições de idiomas: **narração** ligada ou desligada (desligada, o livro é lido em silêncio, com o destaque da frase e o avanço pela pessoa); **shadowing** ligado ou desligado (o "Modo shadowing" do leitor: ocultar o texto e pausar depois de cada frase para repetir); **velocidade** mais lenta ou mais rápida (o `speedControl` do leitor, `SPEECH_RATE` de 0,5× a 1,5×); a pausa entre frases e os atalhos de teclado de hoje. As ferramentas ficam juntas numa barra do leitor, visível no celular, e a escolha vale para o livro inteiro durante a visita (nada guardado no navegador). Nenhuma ferramenta nova de áudio é criada: o Prompt 8 reaproveita as do leitor (js/screens/TextScreen.js e js/ui/components.js), sem uma segunda cópia.
- **Palavra falada em destaque (Decisão 128):** durante a narração, a palavra que está sendo dita fica destacada dentro da frase. Depende do evento `boundary` da voz: se ele não chegar, continua o destaque da frase, como hoje, sem erro nem aviso. O destaque fica num lugar só do leitor, para o karaokê do Prompt 63 usar o mesmo. Não depender só da cor, respeitar `prefers-reduced-motion` e não anunciar cada palavra no leitor de tela.
- **Controles na tela bloqueada e no fone (Decisão 128):** tocar, pausar, frase anterior e próxima frase pela Media Session, com o título do livro e o capítulo. Começar por uma prova em aparelhos reais, porque a narração usa a fala do navegador (`speechSynthesis`), e não um arquivo de áudio, e o sistema pode não mostrar os controles. Se a prova falhar, registrar o resultado e não entregar a função; não tocar áudio mudo para forçá-la sem perguntar. A interface não promete a função onde ela não aparece.
- **Analisar e propor no plano:** como lembrar o capítulo em que a pessoa está durante a visita (sem guardar nada no navegador) e se o progresso salvo (o Marcador, Decisão 77) pode guardar a posição no livro sem mudar o formato do progresso; capítulos muito longos (dividir em partes?); outros formatos além do EPUB.

### 3.2 Destaques (2/2)
- **Decidido:** a pessoa seleciona um trecho (no leitor ou no visualizador) e escolhe "Destacar"; o destaque guarda o trecho, a posição (capítulo e, quando houver, a página) e a Nota opcional (o mesmo campo da Decisão 81d), editável depois.
- **Decidido:** a lista "Destaques" do livro mostra os destaques na ordem do livro; um clique leva ao trecho. Os destaques existem só na visita e somem ao fechar a página: a tela avisa, e o caminho para guardá-los é levá-los ao Caderno (3.3).
- **Destaque que vira pergunta (Decisão 128):** em cada destaque, a pessoa pode escrever uma pergunta que o trecho responde. Ao estudar, a pergunta aparece primeiro, e o trecho só depois de "Mostrar a resposta". É opcional, e quem escreve é a pessoa: o app não cria perguntas.
- **Para o quadro de decisões:** o nome do campo, onde a pergunta mora (um campo opcional do conteúdo Destaque ou a Nota) e se um destaque aceita mais de uma.
- **Analisar e propor no plano:** a seleção pelo teclado e no celular (como no Prompt 72) e o conflito com a seleção da captura de expressões.

### 3.3 Conteúdo "Destaque" (2/2)
- **Decisões 79 e 81d, parte 2/2.** Um conteúdo Destaque por seleção. A anotação pessoal vai na Nota do conteúdo, um campo só, em Markdown (a Decisão 81d revê a 79-07). Não duplicar como nota geral nem remover as notas gerais. Antes de adicionar, calcular vagas e informar quanto aumentar para caberem todos. Oferecer seleção parcial, novo Caderno ou aumento se possível, respeitando o máximo de 500 e o tamanho do arquivo. Testar lote exato, excesso, cancelamento sem alteração e ordem dos destaques. Validar ida e volta e recuperação pelas páginas. Se uma versão incompatível puder perder dados, bloquear a operação e orientar a atualização.
- **Decidido:** tipo de lição novo no catálogo, `destaque` ("Destaque"), modo do corpo `texto`, com os campos do Trecho (autor, livro, ano, capítulo, páginas) e a posição no livro; entra no Caderno de Livro e no Misto (a regra do que cada tipo aceita, Decisão 71e, decide os outros; o aviso de tipo restrito e o "Tornar Misto" valem como em toda parte).
- **Decidido:** pelo "Adicionar ao caderno" (Prompt 3), a um Caderno aberto ou novo, cada destaque vira um conteúdo próprio. Preencher título e autor quando o EPUB informar, permitindo edição.
- **Antes do código:** apresentar o JSON proposto, as chaves e a recuperação. Verificar compatibilidade do tipo novo com o contrato v1 e bloquear operações com risco de perda.

## 4. Textos
1/2: "Ler o livro", os capítulos e a barra de ferramentas. 2/2: "Destacar", "Destaques", a pergunta do destaque, "Mostrar a resposta", a Nota no destaque, o tipo "Destaque" e os campos novos.

## 5. Testes
- 1/2, leitura: capítulo seguinte e anterior, primeiro e último capítulo, capítulo vazio, livro sem sumário.
- 1/2, ferramentas: narração ligada e desligada, shadowing ligado e desligado, velocidade no mínimo e no máximo, a escolha mantida ao trocar de capítulo.
- 1/2, palavra falada: voz que envia `boundary`, voz que não envia (fica a frase), mudança de velocidade, pausa e retomada, troca de capítulo no meio da fala.
- 1/2, Media Session, se a prova aprovar: cada comando, navegador sem suporte e limpeza dos controles ao sair do leitor.
- 2/2, destaques: criar, anotar, editar, apagar, ordem do livro, seleção vazia recusada, seleção pelo teclado; com e sem pergunta, e a resposta escondida até a pessoa pedir.
- 2/2, conteúdo Destaque: catálogo, validação (tipo, campos), Caderno de Livro e Misto, tipo restrito com "Tornar Misto", ida e volta pelo JSON, pelo PDF e pelo EPUB, recuperação pelas páginas e as perdas registradas.
- Nas duas: nada guardado no navegador (teste que confere o armazenamento depois do fluxo).
- Ponta a ponta: (1/2) abrir um EPUB, ler um capítulo ouvindo, mudar a velocidade, desligar a narração e ir ao próximo; (2/2) destacar dois trechos com Nota e levá-los a um Caderno de Livro como dois conteúdos Destaque; baixar e reabrir.

## 6. Critérios de aceitação
- 1/2: a pessoa lê um EPUB capítulo a capítulo no leitor, com narração, shadowing e velocidade ligáveis, sem voltar ao visualizador para trocar de capítulo e sem nada guardado no navegador.
- 2/2: a pessoa destaca trechos com a Nota e os leva ao Caderno como conteúdos Destaque individuais, com ida e volta pelo JSON, pelo PDF e pelo EPUB.
- Nenhuma segunda cópia das ferramentas de áudio do leitor.

## 7. Documentação
README.md, docs/ARQUITETURA.md, CHANGELOG em cada parte; na 2/2, também docs/FORMATO-CADERNO.md (tipo `destaque`), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md (a lição no arquivo).

## Validação (roteiro manual)
A 2/2 mexe no Caderno, no PDF e no EPUB: rodar o `npm run epubcheck`. No navegador: um EPUB de livro real, longo, ouvido por dois capítulos (1/2); destaques levados ao Caderno, baixado e reaberto (2/2).

## Git
- Branches: `feat/leitura-de-livros` (1/2) e `feat/leitura-destaques` (2/2).
- Commits: `feat: read books chapter by chapter with narration and shadowing` (1/2) e `feat: book highlights and reading lessons` (2/2).

## Relatório final (além do padrão)
A leitura e os destaques, o resultado da prova da Media Session em cada aparelho, as vozes que enviam a palavra falada, o conteúdo Destaque no JSON, no PDF e no EPUB e o que muda para o Prompt 9 (o visualizador com imagens), o Marcador (a posição no livro), o Prompt 63 (o destaque da palavra), o Prompt 72 (seleção) e o Prompt 32 (o tipo novo na v2 do Caderno).
```
