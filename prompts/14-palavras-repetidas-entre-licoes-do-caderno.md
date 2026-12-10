# PROMPT 14 — Palavras repetidas entre lições do Caderno

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Executa depois do Prompt 16 (Bloco B), para já nascer com os nomes em inglês. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** Executa antes das etapas E01 a E03, sem os campos novos. A E03 ajusta a função das palavras repetidas para comparar só lições de estudo do mesmo idioma (Decisões 53 e 64). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: só a marca das palavras repetidas (app, PDF e EPUB). Fica para depois: revisão (20 e 22) e Gerenciar (24 a 26).

Contexto: Projeto "Aprendendo Palavras". Fase P5 do PLANO-DE-MELHORIAS.md (P5f) e Decisões 19 e 22. Os Prompts 4 a 13 já estão concluídos: o Caderno pode ser criado e incrementado (Prompt 12), cada lição tem `dataCriacao` e `horaCriacao` (Prompt 8), e a edição de lições, com a comparação de itens, existe desde o Prompt 13.

Tarefa: Marcar as palavras e frases que já apareceram numa lição anterior do Caderno, com outra cor, um aviso e um link para a lição mais antiga que as tem, no app, no PDF e no EPUB. Nenhuma palavra é retirada: cada lição continua independente.

## 1. Levantamento antes de editar
- Ler js/study/caderno-editar.js (`chaveItem`, `mesmoItem` e `itensRepetidos`, a comparação da Decisão 19, com a forma Unicode normalizada em NFC), js/study/caderno-material.js (`licoesDoCaderno`), js/ui/cadernoAcoes.js (`htmlListaLicoes` e `mostrarNovaVersao`), js/ui/cadernoEditar.js, js/study/caderno-conteudo.js, js/pdf/caderno.js (links do sumário e o mapa `paginas` com o início de cada lição), js/epub/caderno.js (capítulos `sessao-N.xhtml`) e os leitores da recuperação (js/pdf/caderno-recuperar.js e js/epub/caderno-recuperar.js).
- O formato do Caderno não muda: a marca é calculada na hora, a cada vez que o app mostra ou gera o Caderno. Nenhum campo novo no JSON e nenhuma mudança em `versaoConteudo`.

## 2. Regra (Decisão 19)
- Mesma palavra: reutilizar `chaveItem` do Prompt 13 (mesmo texto, sem diferenciar maiúsculas e minúsculas e sem os espaços das pontas; acentos diferenciam). Não criar outra comparação.
- Entre variantes do mesmo idioma (Decisão 22): "water" numa lição em en-US e numa em en-GB contam como repetidas, com teste.
- Só entre lições do mesmo modo: Palavras com Palavras, Frases com Frases. Texto fica de fora.
- Lição mais antiga: a de menor `dataCriacao` e `horaCriacao`; no empate, a que vem antes no Caderno. A primeira ocorrência não leva marca; as outras apontam para ela. A mais antiga nem sempre vem antes na ordem do Caderno (o Gerenciar, Prompts 24 a 26, pode reordenar as lições): o link pode apontar para uma lição que aparece depois.
- Função pura `palavrasRepetidas(caderno)` num módulo novo, js/study/caderno-repetidas.js (acrescentar a `ARQUIVOS_APP` do sw.js). Não colocar em js/study/caderno.js: a comparação fica em caderno-editar.js, que já importa caderno.js, e a importação ficaria circular. Resultado: para cada lição, os itens repetidos e a lição de origem. Se a lição de origem for apagada no Gerenciar, o cálculo seguinte aponta para a próxima mais antiga.

## 3. App
- Ao incrementar (Prompt 12): na tela da versão nova (`mostrarNovaVersao`), o aviso "N palavras desta lição já foram estudadas em outras lições", com a lista e a lição de cada uma. A lição entra inteira.
- Na lista de lições do card "Cadernos abertos" e no diálogo "Editar" (Prompt 13): o item repetido com outra cor, o aviso "Palavra já estudada na Lição X" (chave 'Lição {n}' do Prompt 7) e o link, que leva à lição de origem na própria lista. Ao acrescentar itens no "Editar", um item que já existe em outra lição entra (só a repetição na mesma lição é recusada) e já aparece com a marca. Usar os tokens de css/base.css (tema escuro) e não depender só da cor.

## 4. PDF e EPUB
- O mesmo aviso em texto ao lado do item, além da cor, para funcionar impresso e em leitores sem cor.
- PDF: link interno para a página de início da lição de origem. Como a origem pode estar depois na ordem do Caderno, guardar a posição de cada link e criá-lo depois que todas as lições tiverem página, como o sumário já faz.
- EPUB: link para o capítulo da lição de origem, válido no EPUBCheck.
- PDF e EPUB com as mesmas marcas (montagem única em caderno-conteudo.js).
- A recuperação do JSON (Prompt 11) precisa ignorar o aviso ao ler os itens: testar que o JSON recuperado continua igual, nos dois formatos.

## 5. Textos, documentação e testes
- Textos nos 8 idiomas de IDIOMAS_INTERFACE.
- Atualizar docs/FORMATO-CADERNO.md (regra das repetidas, calculada sem campo novo), docs/FORMATO-EPUB.md, docs/ARQUITETURA.md e o CHANGELOG com a versão nova, e marcar no PLANO-DE-MELHORIAS.md o item P5f (e o P5h, se todos os testes dele estiverem cobertos).
- Testes: repetida entre duas e três lições, primeira ocorrência sem marca, maiúsculas, espaços, acentos e forma Unicode, variantes do mesmo idioma, modos diferentes sem marca, Texto fora, desempate pela hora e pela posição, origem depois na ordem do Caderno, lição de origem apagada passando para a próxima, aviso ao incrementar, marca e link no app, no PDF e no EPUB, recuperação ignorando o aviso, EPUBCheck sem erros, ida e volta JSON → PDF/EPUB → reabrir com o Caderno idêntico, textos nos 8 idiomas. Os dois lados de cada condição: a folga de cobertura em ramificações é pequena.

## Validação
`npm run check`. Conferir no navegador (claro, escuro e celular), num PDF e num EPUB, clicando nos links.

## Git
- Branch: `feat/caderno-palavras-repetidas`.
- Commit: `feat: flag words repeated across notebook lessons`.
- Abrir PR contra a main, com a versão nova (Decisão 15). Não fazer push sem autorização.

## Relatório final
Regra aplicada, função, onde a marca aparece, arquivos, testes e limitações.
```
