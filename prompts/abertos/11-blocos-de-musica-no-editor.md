# PROMPT 11 — Blocos de música no editor: tablaturas e partituras

**Critério da revisão de qualidade (Decisão 94)** — Pré-condição adicional — [comparação por linhas](../estabilizacao/abertos/comparacao-por-linhas.md) mesclada. Reutilizar o contrato de blocos do 10. Incluir exemplo estreito, quebra de página e representação textual.

- [ ] Feito

````txt
Escopo: em duas fases no mesmo prompt. Fase 1, comparar as ferramentas para desenhar tablatura e partitura no navegador e parar para o dono do projeto escolher. Fase 2, com a escolha registrada, blocos de música que se inserem pelo editor (barra e atalho), desenhados no app, no PDF e no EPUB e lidos de volta pela recuperação. É o editor Música da Decisão 80 (e), no mesmo estilo do Prompt 10, e troca o destino e a ajuda do cartão Música da tela inicial (Decisão 81b). As cifras continuam em Markdown (o bloco de código do Prompt 10 já alinha os acordes) e não mudam. Fica para depois: tocar o áudio do bloco, metrônomo (horizonte), importar arquivos de outros programas (Guitar Pro, MusicXML) se a escolha não trouxer isso pronto, a discografia (Decisão 56), o visual definitivo (Prompt 28).

Contexto: Projeto SkillHNotes, Prompt 11 (a antiga etapa E08 da série E, Decisão 48), depois do Prompt 10 (editor completo). Decisão 69 (c): tablaturas e partituras viram blocos de música no editor, com a ferramenta escolhida pelo dono depois da comparação; o tipo de lição `cifra` fica reservado no catálogo até esta etapa decidir se ele ainda faz sentido. Decisões 55 (c), 66 (editor completo), 80 (e), 81 (b), 54 (sem rede: o app instalado promete funcionar sem rede a partir do Prompt 40), 37 (sem conta, sem rastreio, sem buscar conteúdo de terceiros) e 41 (PDF e EPUB andam juntos). Regras do CLAUDE.md para bibliotecas externas: versão fixa em `CDN` (js/config.js), a mesma versão nas devDependencies, o hash em `CDN_INTEGRITY` e a Content-Security-Policy do index.html. Ler o relatório do Prompt 10 e o "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto durante a E03 (1/2) (11/12/2026): ele já escreve as cifras em Markdown, mas não sabe se há ferramentas para tablaturas e partituras, e quer blocos de opções no editor para escrevê-las.

Tarefa: Descobrir qual ferramenta serve para escrever tablaturas e partituras no Caderno sem trair os princípios do app e, com a escolha do dono, oferecer os blocos no editor.

## 1. Pré-condições
- O Prompt 10 está mesclado na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).

## 2. Levantamento antes de editar
- O editor e o modelo de blocos do Prompt 10 (js/core/markdown.js, js/ui/notebookNotes.js e o que o Prompt 10 criou), o desenho no PDF (js/pdf/notes.js, js/pdf/raster.js) e no EPUB (js/epub/notebook.js) e a recuperação das notas.
- js/config.js (`CDN`, `CDN_INTEGRITY`), a CSP do index.html, o teste das versões das CDNs e o `APP_FILES` do sw.js.
- Usar superpowers:test-driven-development na fase 2. Nada de /cartographer:audit.

## 3. Fase 1: comparação (sem código no app)
Para cada candidata, conferir na fonte oficial, com a data da consulta: abcjs (notação ABC), VexFlow (partitura e tablatura por API), alphaTab (alphaTex, partitura e tablatura), e as outras que a pesquisa encontrar (inclusive OpenSheetMusicDisplay, para MusicXML). Incluir a opção sem biblioteca: tablatura em texto puro num bloco de largura fixa, como a cifra.
- Licença e se ela permite o uso num app gratuito e aberto.
- Peso real (JS, fontes e arquivos que ela carrega) e se carrega só quando a pessoa abre um bloco de música.
- Formato do que a pessoa escreve (ABC, alphaTex, outro): é texto que cabe no JSON do Caderno, legível sem o app?
- CDN com versão fixa e hash, origens que a CSP precisaria liberar e se funciona sem rede no app instalado (Decisão 54).
- Saída no PDF (SVG ou canvas para imagem, como o `raster.js`; texto selecionável?) e no EPUB (SVG embutido no XHTML, validado pelo EPUBCheck).
- Recuperação: o texto-fonte do bloco pode ir junto, para o "Refazer o Caderno" trazer o bloco de volta?
- Acessibilidade: o que o leitor de tela recebe (o texto-fonte, uma descrição).
- Escrita: tablatura e partitura no mesmo formato? Acordes e letra juntos?
Entregar uma tabela com a recomendação e PARAR: registrar a comparação no relatório do PR (ou num PR só de documentação) e esperar o dono escolher. A escolha vira uma decisão nova em DECISOES.md.

## 4. Fase 2: blocos no editor (depois da escolha)
- Demo em imagem do editor Música (prompts/planejamento/saidas/telas/), aprovada antes do código da fase 2.
- O cartão Música da tela inicial abre o editor Música com os blocos, e a ajuda dele (`SHORTCUT_HELP` ou o lugar que o Prompt 3 deixou) passa a citar tablatura e partitura.
- Um bloco de música no modelo do Prompt 10 (por exemplo, um bloco cercado com o nome do formato, como ```abc ou ```tab), inserido pela barra e por atalho, com a prévia ao lado.
- A biblioteca, se houver, carrega só quando um bloco de música aparece, pelas regras de CDN do CLAUDE.md.
- PDF e EPUB no mesmo PR: o bloco desenhado (imagem ou SVG) com o texto-fonte guardado para a recuperação; sem a biblioteca disponível, o texto-fonte em largura fixa, com aviso.
- Recuperação pelas páginas: o bloco volta pelo texto-fonte; o que não voltar vai para `LOSSES`.
- Decidir, com o dono, o destino do tipo `cifra` reservado (manter reservado, criar o tipo com os campos tom, capotraste e afinação, ou retirar).

## 5. Textos nos 8 idiomas
Nome dos blocos, botões da barra, avisos e `LOSSES`, com o teste de paridade.

## 6. Testes (os dois lados de cada condição)
- Bloco válido e inválido; biblioteca carregada e indisponível; PDF, EPUB e recuperação; ida e volta do JSON idêntica.
- Teste de ponta a ponta (fluxo novo de tela) com o axe: escrever uma tablatura num conteúdo de Música e numa nota, ver a prévia, baixar o PDF e o EPUB. EPUBCheck sem erros. A cobertura não cai.

## 7. Critérios de aceitação
- Fase 1: a tabela de comparação, com fontes e datas, e a decisão do dono registrada.
- Fase 2: uma nota com uma tablatura e uma partitura passa por JSON → PDF/EPUB → reabrir com o JSON idêntico, e o "Refazer o Caderno" traz os blocos de volta.

## 8. Parar e perguntar
- No fim da fase 1, sempre.
- Biblioteca que exige rede para funcionar, serviço externo ou licença incompatível.
- Qualquer mudança incompatível no Caderno (só campos opcionais na v1).

## 9. Documentação
docs/FORMATO-CADERNO.md (o bloco de música), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md, docs/ARQUITETURA.md, PLANO-EVOLUCAO.md (horizonte e etapas) e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e`, `npm run epubcheck`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro, celular e sem rede no app instalado, se o Prompt 40 já estiver mesclado).

## Git
- Branch: `feat/blocos-de-musica` (a fase 1, se for um PR só de documentação: `docs/blocos-de-musica-comparacao`).
- Commit: `feat: add music blocks for tablature and sheet music to the editor`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
A comparação, a escolha do dono, o formato dos blocos, o peso carregado, PDF, EPUB e recuperação, testes (com números), cobertura e o destino do tipo `cifra`.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
````
