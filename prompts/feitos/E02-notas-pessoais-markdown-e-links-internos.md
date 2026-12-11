# PROMPT E02 — Notas pessoais, Markdown simples e links internos

- [x] Feito

```txt
Escopo: a seção de notas do Caderno (campos `notasAtivas` e `notas`), o renderizador próprio de Markdown simples, o editor com barra de formatação, os links internos de uma nota para uma lição ou outra nota do mesmo Caderno, e a seção de notas no app, no PDF e no EPUB, com a recuperação. Fica para depois: links a partir das lições (as lições não têm texto em Markdown), links entre Cadernos e páginas dentro de páginas (horizonte, Decisão 49d), editor Markdown completo e blocos (horizonte), imagens nas notas (horizonte, Decisão 61b), tipos de Caderno (E03), busca nas notas (84), visual definitivo (43).

Contexto: Projeto SkillHNotes, etapa E02 da série E (Decisão 48). Decisão 57 (notas, Markdown e links internos), Decisão 50 (o diário pessoal é uma nota livre), Decisões 1, 4 e 11, Decisão 13 e regra do CLAUDE.md (só campos opcionais na v1), regra do HTML seguro (`html` de js/core/dom.js). Modelo, links e princípios 2, 7 e 10 em PLANO-EVOLUCAO.md; risco do Markdown no PDF em prompts/planejamento/saidas/03-arquitetura.md (seção 6). A E01 mostrou como um campo opcional atravessa o validador, o PDF, o EPUB e a recuperação: seguir o mesmo caminho e ler o que o ciclo 05 registrou no "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: Notion, notas e editor (contexto/CONFLITOS-E-SOBREPOSICOES.md, N4 e N5; respostas 6 e 8 em saidas/02-decisoes.md). Depende do Prompt 21 ("Salvar meu Caderno"), do 20 (`novaVersaoCaderno`) e dos 24 a 26 (o Gerenciar e o mapa de páginas, que passam a conhecer a seção).

Tarefa: Permitir escrever notas pessoais em Markdown simples no fim de cada Caderno, com links internos, e levá-las ao PDF e ao EPUB.

## 1. Pré-condições
- O Prompt 26 está mesclado na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).

## 2. Levantamento antes de editar
- js/study/caderno.js (validador e limites, `TAMANHO_MAXIMO_CADERNO`), o módulo do modo de revisão da E01 e `novaVersaoCaderno` (Prompt 20).
- js/core/dom.js (`html`, `escapeHtml`, `render`).
- js/study/caderno-conteudo.js (`montarConteudoCaderno`, sumário), js/pdf/caderno.js (sumário com links criados depois das páginas, mapa `paginas`), js/pdf/raster.js (escrita não latina como imagem), js/epub/caderno.js (`montarArquivosEpubCaderno`, navegação e spine).
- Leitores da recuperação (js/pdf/caderno-recuperar.js, js/epub/caderno-recuperar.js, js/study/caderno-recuperar.js e `PERDAS`).
- O card "Cadernos abertos", o diálogo único do Prompt 15 e o download do Prompt 21.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. Modelo (campos opcionais da v1)
- Caderno: `notasAtivas` (sem o campo, `true`) e `notas` (sem o campo, lista vazia). Desligar esconde a seção sem apagar as notas (Decisão 57a).
- Nota: `id`, `titulo`, `markdown`, `dataCriacao`, `dataEdicao`, `edicoes` (inteiro), na ordem de criação, sem cópia das versões anteriores (Decisão 57b).
- Propor no plano os limites (quantidade de notas, tamanho de cada uma), dentro dos 20 MB do Caderno, e medir o efeito no tamanho do JSON.
- O Caderno continua exigindo pelo menos uma lição (`semSessoes`).
- Criar, editar e apagar nota não conta como dia de estudo nem entra na revisão (Decisão 57d). A versão nova sai uma vez por download, por `novaVersaoCaderno`.

## 4. Markdown simples (Decisão 57c)
- Módulo puro novo (provisório: js/core/markdown.js; acrescentar a `ARQUIVOS_APP`) que analisa o texto num modelo neutro (blocos e trechos): títulos (#, ##, ###), parágrafos, negrito, itálico, listas com marcador e numeradas, checkbox (`- [ ]` e `- [x]`) e link. Todo o resto aparece como texto literal.
- Um modelo, três desenhos: o app (só pela tag `html`, nunca `innerHTML` com o texto da pessoa), o PDF e o EPUB (XHTML válido). HTML escrito na nota aparece como texto.
- Links: só os internos `#licao:ID` e `#nota:ID`, com número e título no título do link (`[a letra](#licao:l7 "Lição 3 · Yesterday")`, PLANO-EVOLUCAO.md). Um link com outro endereço aparece como texto, com o endereço visível e sem ser clicável; registrar no relatório se a pessoa vai querer links externos.
- Sem biblioteca nova (princípio 10).

## 5. Links internos (Decisão 57f)
- Funções puras (provisório: js/study/internal-links.js): resolver pelo `id`; sem ele (por exemplo, depois da recuperação, que cria ids novos), pelo número e pelo título; sem nenhum dos dois, texto com aviso. O link refeito é regravado no próximo download.
- A barra de formatação tem "Link" com a lista das lições e das notas do mesmo Caderno, para a pessoa não digitar o id.

## 6. App
- Um painel em js/ui/ (sem tela nova, PLANO-EVOLUCAO.md, "Telas"), aberto pelo card "Cadernos abertos": lista de notas, criar, editar com a barra (negrito, itálico, títulos, listas, checkbox e link) e a prévia, apagar com confirmação, e ligar e desligar a seção.
- Com a seção desligada, o card diz quantas notas estão guardadas.
- Estilos com os tokens de css/base.css (tema escuro), sem depender só da cor. Acessível pelo teclado, com rótulos.

## 7. PDF e EPUB (juntos, montagem única)
- Seção "Notas" depois de todas as lições, no sumário, com link (Decisão 57e). Cada nota: título, data de criação, última edição e número de edições, e o corpo desenhado.
- PDF: títulos, negrito, itálico, listas e checkbox desenhados com o jsPDF; escrita não latina pelo caminho de js/pdf/raster.js. Os links internos são criados depois que todas as páginas existem, como o sumário. O texto do link mostra o número e o título, para a recuperação refazê-lo.
- EPUB: um capítulo para a seção (ou um por nota, propor), na navegação e no spine; links válidos no EPUBCheck.
- Seção desligada: nada de notas no PDF e no EPUB; a cópia do JSON embutida continua levando as notas.
- Começar pelo subconjunto mínimo e medir o tempo de geração com um Caderno grande; se o desenho do Markdown no PDF não couber nesta etapa, parar e perguntar antes de cortar.

## 8. Recuperação pelas páginas
- Ler de volta o título, as datas e o texto de cada nota. A formatação que não puder ser refeita (por exemplo, o negrito no PDF) e o número de edições, se não voltar, entram em `PERDAS`, com teste. Os links são refeitos pelo número e pelo título.

## 9. Textos nos 8 idiomas
Painel, barra, prévia, confirmações, seção "Notas" no PDF e no EPUB, avisos de link quebrado e as entradas de `PERDAS`, com o teste de paridade.

## 10. Testes (os dois lados de cada condição)
- Validador: com e sem os campos (o Caderno de hoje continua igual), seção desligada com notas, limites no limite e acima, nota inválida; ida e volta idêntica (JSON, PDF e EPUB completos).
- Markdown: cada elemento, combinações, texto que parece Markdown mas não é, HTML e `<script>` como texto, link interno, link externo como texto.
- Links: pelo id, pelo número e título, quebrado; regravado no download.
- Operações: criar, editar (soma `edicoes` e muda `dataEdicao`), apagar; não contam como dia de estudo; versão nova uma vez por download.
- PDF e EPUB: seção no sumário, links, seção desligada, escrita não latina, EPUBCheck sem erros; recuperação com e sem perda.
- Textos nos 8 idiomas. A cobertura não cai.

## 11. Critérios de aceitação
- Um Caderno sem notas abre, revisa e baixa como antes.
- Uma nota com títulos, listas, checkbox e um link para uma lição aparece igual no app, no PDF e no EPUB, e o link leva à lição nos três.
- Depois de uma recuperação pelas páginas, o link volta a apontar para a lição certa.

## 12. Parar e perguntar
- Links a partir das lições, links externos clicáveis ou imagens nas notas: não estão decididos.
- Se o Markdown exigir biblioteca da CDN, ou o desenho no PDF ficar grande demais para um PR revisável.
- Se a seção exigir mudar o pacote ou um campo existente do Caderno.
- Ideias novas vão para o relatório.

## 13. Documentação
docs/FORMATO-CADERNO.md (campos e limites), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md (seção de notas, links), docs/ARQUITETURA.md (Markdown e links internos) e o CHANGELOG.

## Validação
`npm run check`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): criar, editar e apagar notas, ligar e desligar a seção, seguir os links, baixar o PDF e o EPUB, reabrir e recuperar pelas páginas.

## Git
- Branch: `feat/caderno-notas`.
- Commit: `feat: add personal notes with simple markdown and internal links`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Campos e limites, subconjunto do Markdown, como o PDF desenha cada elemento, tempo de geração medido, links e recuperação, perdas, testes (com números), cobertura e o que a E03 precisa saber.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
