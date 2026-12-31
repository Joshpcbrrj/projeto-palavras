# PROMPT 5 — Visualizador de arquivos: abrir, ver e usar o trecho

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em duas partes, uma por PR.

## Objetivo

A pessoa abre um arquivo dela, vê o que há nele, escolhe um trecho e o leva para o estudo de idiomas, para um conteúdo de qualquer tipo ou para a área de transferência.

## Estado atual

- O cartão Ler manda o arquivo para a tela Revisar, que o abre como texto inteiro. O destino e os formatos estão num lugar só: `openFileTarget` e `FILE_KINDS`, em `js/study/home-actions.js`.
- As telas de estudo têm um "Abrir arquivo" próprio (`js/screens/study/source.js`).
- A leitura está em `js/text/subtitles.js`, `js/text/extract.js`, `js/pdf/importer.js` (`extractPdfText`) e `js/epub/importer.js` (`parseEpub`). Ela junta tudo num texto só.
- O Gerenciar já desenha o PDF e o EPUB **do app**: `js/ui/pdfViewer.js` só desenha a página, sem camada de texto, e `js/ui/epubViewer.js` limpa o XHTML (`cleanChapter`). Os dois já descartam uma abertura que ficou velha.
- O app reconhece o `.shn` pelo nome ou pelos primeiros bytes (`isShnFile`, em `js/files/shn-importer.js`).

## Pré-condições e dependências

Depende dos Prompts 4 e 4c. A [demo](../planejamento/saidas/E15-visualizador-de-arquivos-demo.png) é anterior ao "Conteúdo" e ao conteúdo avulso: refazer com os nomes de hoje, no computador e no celular, e parar para a aprovação.

## Decisões

Valem 6, 14, 22, 41, 71, 73, 74(f), 80(c, d), 81(a, b, l), 90, 97 e 102. Este prompt cobre os antigos 32 e 33, encerrados ([32](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/32-escolher-o-trecho-de-arquivos-externos-txt.md) e [33](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/33-escolher-o-trecho-de-arquivos-externos-epub.md)).

## Escopo e exclusões

**Entra:** PDF, EPUB, SRT, VTT, TXT e MD de fora do app.

**Fica para outro prompt:** a leitura com narração e destaques (8), os quadrinhos (9), o destino de tablatura e partitura (11b), a origem do material e o LRC (19 a 21) e o visual definitivo (28).

**Fora:** leitura de PDF escaneado (OCR) e formatos novos.

## Partes

1. **Abrir e navegar.** A subtela, as partes de cada formato e a seleção, nos seis formatos. Ao fim desta parte, "Estudar como idioma" com o arquivo inteiro continua funcionando como hoje: nenhum caminho se perde.
2. **Usar o trecho.** Estudar, criar um conteúdo e copiar, com a sugestão do destino.

**Andamento.** A parte 1 saiu em dois PRs, por decisão do dono (31/12/2026): 1a, a subtela, as entradas e TXT, MD, SRT e VTT (3.58.0); 1b, PDF e EPUB (3.59.0). Falta a parte 2.

Decisões da 1b (31/12/2026): no PDF, o intervalo é sempre por página, e marcar um capítulo marca as páginas dele; no EPUB de fora, um bloco de texto fora da lista permitida vira bloco simples, para o texto não sumir.

Decisões da parte 1 (31/12/2026), com a demo refeita e aprovada:

- O visualizador aparece sempre; um arquivo de até 300 palavras abre com tudo selecionado.
- O `.shn` escolhido pelo Ler é reconhecido pelo conteúdo e abre no lugar dele, com aviso. O cartão continua sem oferecê-lo.
- Um arquivo externo vai para o visualizador; vários, para a lista da tela Revisar.
- 1b, PDF: ler o arquivo inteiro uma vez, com progresso e "Cancelar". Um PDF antigo do app não cai no texto livre (Decisão 6).
- 1b, EPUB de fora: a mesma lista de elementos permitidos do Gerenciar, imagens só de dentro do arquivo e nenhum CSS do livro.
- 1b, limites: PDF de 300 páginas abre em até 3 s no computador e 8 s no perfil de celular; EPUB, 2 s e 6 s; troca de página, 0,5 s e 1,5 s. Se não couber, parar e mostrar os números.
- 1b: a ajuda do cartão Ler passa a citar o visualizador.

## Requisitos

### Entrada

- **Decidido:** o cartão Ler, a tela Revisar e o "Abrir arquivo" das telas de estudo levam um arquivo externo ao mesmo visualizador. A ajuda do cartão passa a citá-lo.
- **Decidido:** Caderno, conteúdo avulso e Marcador não entram no visualizador, venham em `.shn`, JSON, PDF ou EPUB. Eles continuam abrindo onde abrem hoje.
- **Analisar:** o que o cartão Ler faz com um `.shn`. Recomendado: reconhecer pelo conteúdo, como o "Verificar arquivo", e oferecer o caminho certo.
- **Analisar:** o tamanho em que um arquivo pequeno abre direto no estudo, sem escolha.

### Subtela

- **Decidido:** "← Início", o nome do arquivo e o tamanho dele em páginas, capítulos ou falas. Três colunas no computador: partes, arquivo e "Usar o trecho". No celular, uma coluna, com "Usar o trecho" fixo embaixo.
- **Decidido:** partes por formato. MD, por títulos; TXT, por parágrafos; SRT e VTT, por falas com o tempo; EPUB, por capítulos do sumário; PDF, por páginas e pelos marcadores, se houver.
- **Decidido:** caixas de seleção, "Selecionar tudo", intervalo e contagem de palavras. Seleção livre no texto, inclusive no PDF, o que pede uma camada de texto. No celular, as partes são o caminho principal.
- **Decidido:** PDF e EPUB têm as vistas "Páginas" e "Texto". Os outros têm só o texto, e o MD aparece com formatação simples.

### Destinos

- **Decidido:** "Estudar como idioma" (Texto, Frases ou Palavras), com o trecho no título ("Livro — capítulos 3 a 5").
- **Decidido:** "Novo conteúdo de <tipo>" abre o editor geral com o trecho no corpo. Ele nasce avulso e pode ir para um Caderno, com o aviso de tipo restrito e o "Tornar Misto" de sempre.
- **Decidido:** "Copiar o trecho", com aviso de sucesso e alternativa quando o navegador recusar.
- **Decidido:** a sugestão do destino é uma regra pura. Acordes sobre a letra sugerem Letra; SRT e VTT, o estudo; o resto, o tipo do Caderno aberto. A pessoa sempre pode escolher outro.
- **Decidido:** espaços e quebras de linha são preservados na cifra, na tablatura em texto e no poema.
- **Decidido:** os campos que o arquivo informa (título, autor, página, capítulo) entram preenchidos e editáveis. Nada é inventado.

### Parar e perguntar

Mudança na demo aprovada, campo novo no Caderno para a origem do trecho, formato novo e biblioteca nova.

## Contratos e fluxos

- As partes e o texto do trecho ficam num módulo puro em `js/study/`, que recebe qualquer formato. A tela tem rota e módulo próprios.
- Ler o arquivo uma vez, mostrar primeiro a lista de partes e montar só o texto escolhido.
- Trocar de arquivo, cancelar ou sair descarta a leitura anterior, mesmo que ela termine depois, e solta o documento aberto.
- PDF sem texto e EPUB com DRM são recusados com a mensagem de hoje.

## Privacidade e acessibilidade

- O arquivo fica na memória da visita. Nenhum script, formulário ou endereço externo dele é executado ou buscado. Imagens e estilos do EPUB, só de dentro do arquivo.
- Partes, páginas e destinos por teclado; a parte escolhida tem caixa marcada e texto; a área do arquivo tem rótulo; ao sair, o foco volta a quem abriu. 320 px e 8 idiomas.

## Testes e aceite

- **Partes:** MD com e sem títulos, TXT, falas por número e por tempo, EPUB com e sem sumário, PDF com e sem marcadores, intervalo e arquivo pequeno.
- **Troca rápida:** abrir A e depois B, com A terminando por último: aparece B. Cancelar no meio não deixa resto.
- **Segurança:** MD e EPUB com script, imagem externa e formulário não executam nem buscam nada.
- **Arquivos do app:** cada tipo e formato segue o caminho próprio.
- **Destinos:** título do trecho, conteúdo avulso, num Caderno aberto e num novo, tipo não aceito, cópia aceita e recusada, cifra com os espaços iguais.
- **Medidas:** abertura e rolagem de um PDF de 300 páginas e de um EPUB de livro inteiro, no computador e no perfil de celular, com o limite fixado no plano. O Chrome DevTools MCP não foi adotado (Decisão 116): medir com o Playwright e as ferramentas atuais.
- **Ponta a ponta com axe:** um TXT com cifra vira Letra num Caderno de Música; falas de um SRT viram Frases; capítulos de um EPUB viram um Trecho; uma seleção livre no PDF é copiada.
- **Roteiro manual:** cifra em TXT, MD com seções, legenda longa, livro real em EPUB e PDF longo.

## Documentação

[Abrir arquivo](../../docs/funcionalidades/open-file.md), [tela inicial](../../docs/funcionalidades/home-screen.md), ARQUITETURA, os itens da P12 no [PLANO-DE-MELHORIAS](../../PLANO-DE-MELHORIAS.md), README e CHANGELOG.

## Rastreabilidade

ID 5 da matriz. Critério da revisão de qualidade (Decisão 94): abertura e navegação separadas das ações de aproveitar o arquivo, com cancelamento e troca rápida testados. Incorporado o ajuste da Decisão 102. Reescrito no ciclo 05 do Prompt 4c (30/12/2026).

## Encerramento

- Branches `feat/file-viewer-navigation` e `feat/file-viewer-excerpts`; commits `feat: open and navigate external files` e `feat: use selected excerpts in study and content`.
- No relatório: o que dos antigos 32 e 33 foi coberto e o que muda para os Prompts 6, 8, 9, 11b e 19 a 21. As demos dos Prompts 8 e 9 esperam este (Decisão 102n).
- Depois do merge da última parte, o ciclo 05 e o Prompt 6. O ciclo soma as contagens da revisão em contexto limpo (parte 1a: 7 reais, 0 falsos, 0 fora do escopo; parte 1b: 11 reais, 0 falsos, 0 fora do escopo) e revê a Decisão 122.
