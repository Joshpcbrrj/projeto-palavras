# PROMPT 20 — Materiais com origem (2/3): livro, filme, série, vídeo e discurso

**Critério da revisão de qualidade (Decisão 94)** — Separar metadados da obra de posição no arquivo. Conferir mídia sem capítulo ou tempo.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Revisto depois da etapa E03 (Decisão 55f), para os tipos de material não duplicarem os tipos de lição. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** Os tipos de material deste prompt (livro, filme, série, vídeo e discurso) passam a ser tipos de lição e `campos` do catálogo da etapa E03 (Decisão 55f). O ciclo 05 depois da E03 revê este prompt. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** O cartão Ler, o visualizador ([Prompt 5](https://github.com/Joshpcbrrj/projeto-palavras/blob/69a0d009f62588052ee04bb12428b488ea3ac681/prompts/abertos/05-visualizador-de-arquivos.md) (feito)), a leitura de livros com destaques ([Prompt 8](08-leitura-de-livros-com-narracao-e-destaques.md)) e o conteúdo Destaque cobrem a parte "livro" deste prompt, e a origem do trecho vem do Prompt 5. Filme, série, vídeo e discurso ficam para os campos próprios da [Prompt 12](12-campos-personalizados-do-caderno.md) (Decisão 72b). A reescrita no ciclo 05 antes do Bloco C confere o que sobra. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: os tipos trecho de livro, trecho de filme, trecho de série, vídeo (aula ou podcast) e discurso ou citação, sobre a base do Prompt 19, com a origem sugerida a partir do arquivo aberto, o tempo da cena nas legendas e letras sincronizadas (.lrc). Fica para depois: tradução embaixo de cada linha, completar o texto, montar na ordem, estrofes e anotação (Prompt 21); coleções, índice por tema, linha de referência e palavras do material (Prompt 58).

Contexto: Projeto "Aprendendo Palavras". Decisões 37 e 38. Os prompts anteriores a este na fila já estão concluídos: o Prompt 19 criou o material com origem (campo opcional, estudo embaralhado e depois na ordem, arquivo em duas partes) para letras, poemas, meu texto e outra origem. A escolha do trecho (Prompt 5) já abre EPUB, PDF, SRT e VTT. Quem estuda com livros, filmes e séries quer lembrar de onde veio cada trecho e achar a cena de novo.

Tarefa: Acrescentar os tipos de livro, filme, série, vídeo e discurso, com os mesmos passos do Prompt 19, aproveitando o arquivo aberto para sugerir a origem.

## 1. Levantamento antes de editar
- Ler o que o Prompt 19 criou (tipo, campos, nomes da lição, duas partes), a escolha do trecho (Prompt 5), a leitura de SRT e VTT e os metadados que o app já lê do EPUB e do PDF. Apresentar o plano e aguardar aprovação.

## 2. Tipos e campos (todos opcionais)
- Trecho de livro: Autor, Livro e Ano (de lançamento). Nome da lição: "Trecho de livro: Autor — Livro (Ano)".
- Trecho de filme: Direção, Filme e Ano (de lançamento). Nome: "Trecho de filme: Direção — Filme (Ano)".
- Trecho de série: Série, Episódio e Ano. Nome: "Trecho de série: Série — Episódio (Ano)".
- Vídeo, aula ou podcast: Canal, Título e Ano. Nome: "Vídeo: Canal — Título (Ano)".
- Discurso ou citação: Autor, Ocasião e Ano. Nome: "Discurso: Autor — Ocasião (Ano)".
- Ano: quatro dígitos, conferido. O link para o original (Prompt 19) vale em todos.

## 3. Origem sugerida pelo arquivo
- Ao abrir um EPUB ou PDF pela escolha do trecho, o tipo sugerido é Trecho de livro, com Autor e Livro preenchidos pelos metadados do arquivo (no EPUB, dc:creator e dc:title; no PDF, o Author e o Title), se existirem. São sugestões editáveis: nada é buscado na internet.
- Ao abrir um SRT ou VTT, o tipo sugerido é Trecho de filme (a pessoa troca para série ou vídeo).
- Ao abrir um LRC (letra sincronizada), o tipo sugerido é Letra de música, com Artista e Música preenchidos pelas marcas [ar:] e [ti:], se existirem (Decisão 39).

## 4. Legendas e letras sincronizadas
- LRC: aceito na escolha do trecho (Prompt 32, encerrado) e no Prompt 19; cada linha [mm:ss.xx] vira um verso com o seu tempo; as marcas de cabeçalho ([ar:], [ti:], [al:], [length:]) saem do texto; linhas com vários tempos (refrão) contam uma vez na parte embaralhada; o formato estendido com tempo por palavra é lido só pelo tempo da linha. Acrescentar .lrc ao seletor de arquivos e a ARQUIVOS_APP, se houver módulo novo.
- Saem os tempos, os números das legendas e as marcas de formatação (<i>, {\an8}, tags de voz do VTT). Uma frase cortada entre duas legendas é juntada; uma legenda com duas falas vira duas frases.
- Descrições de som (Decisão 128): "(aplausos)", "[música tensa]" e "♪" continuam no texto, mas não são faladas nem viram frase de estudo, pela mesma função do Prompt 19. Para o quadro de decisões: como tratar o parêntese que faz parte da fala e o nome de quem fala, como "ANA:", que o Prompt 63 usa para escolher a voz.
- Cada frase guarda o tempo da primeira legenda (campo opcional, por exemplo "00:12:31"). O app, o PDF e o EPUB mostram o tempo ao lado da frase na parte "Texto na ordem", para a pessoa achar a cena.

## 5. Estudo e arquivos
- O mesmo fluxo do Prompt 19: frases embaralhadas, depois "Ouvir na ordem". PDF e EPUB com os campos no topo e as duas partes; reabrir recupera tudo; JSON e Caderno só com campos opcionais.

## 6. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ARQUITETURA.md, os docs/FORMATO-*.md, o guia de uso (fonte, se já existir) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Atualizar P14 no docs/plans/PLANO-DE-MELHORIAS.md.
- Testes: LRC (cabeçalho, vários tempos na mesma linha, formato estendido, arquivo sem tempos), cada tipo, nomes com campos vazios, ano inválido, sugestão pelos metadados do EPUB e do PDF (com e sem metadados), limpeza das legendas (tempos, tags, frase cortada, duas falas), descrição de som guardada e não falada, legenda só com a descrição, parêntese que faz parte da fala, tempo da cena no app, no PDF e no EPUB, reabrir, textos nos 8 idiomas e teste de ponta a ponta (abrir um SRT, escolher o trecho, estudar e baixar).

## Validação
`npm run check` e EPUBCheck sem erros. Conferir num leitor real o PDF e o EPUB de um trecho de livro e de um trecho de filme.

## Git
- Branch: `feat/material-origem-livro-filme`.
- Commit: `feat: add book, film, series, video and speech excerpts and LRC lyrics`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Tipos, sugestões a partir dos arquivos, limpeza das legendas, tempo da cena, testes e limitações.
```
