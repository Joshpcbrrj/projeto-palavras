# PROMPT 23 — Idiomas novos: grego, latim, turco, indonésio e malaio

**Critério da revisão de qualidade (Decisão 94)** — Usar matriz por língua com escrita, áudio, fonte, busca e exportação. Evitar inferir suporte de voz pela interface.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Inclui o tailandês, só com a romanização escrita pela pessoa (sem romanização calculada), e o laosiano como idioma de tradução (Decisão 59). A falta de voz em laosiano aparece como limite, não como erro. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: acrescentar grego (moderno, com o texto antigo e bíblico lido pela voz moderna), latim, turco, indonésio e malaio como idiomas de estudo, com a separação de frases, a comparação de respostas e a transliteração do grego. Fica fora: idiomas escritos da direita para a esquerda (hebraico, árabe, persa, urdu e aramaico; Decisão 41), interface do app nesses idiomas e voz própria para o latim.

Contexto: Projeto "Aprendendo Palavras". Decisões 22, 37 e 41. Os prompts anteriores a este na fila já estão concluídos. O app tem 12 variantes de estudo em IDIOMAS (js/config.js), com detecção pelo sistema de escrita (js/text/idioma.js), e o aviso de voz ausente (Prompt 19, feito). Muita gente estuda grego e latim para ler textos antigos e bíblicos, e turco, indonésio e malaio são falados por grandes comunidades, muitas delas muçulmanas. Todos usam escrita da esquerda para a direita.

Tarefa: Deixar a pessoa estudar nesses cinco idiomas com o que o app já faz, avisando com clareza quando a voz é uma aproximação.

## 1. Levantamento antes de editar
- Ler IDIOMAS, IDIOMAS_BASE, a detecção de idioma, a separação de frases e de palavras, a comparação de respostas (ditado e quiz), o rasterizador do PDF e o aviso de voz (19, feito). Conferir os nomes em prompts/nomes.md.
- Conferir quais vozes existem para el-GR, la, tr-TR, id-ID e ms-MY no Windows, no macOS, no Android e no iPhone. Apresentar o plano e aguardar aprovação.

## 2. Idiomas
- Acrescentar a IDIOMAS e a IDIOMAS_BASE: grego (el-GR), latim (la), turco (tr-TR), indonésio (id-ID) e malaio (ms-MY), com nome nos 8 idiomas da interface, bandeira ou símbolo neutro (o latim não tem país) e frase de amostra.
- Detecção: o alfabeto grego (inclusive o politônico) indica grego; os outros quatro usam letras latinas e seguem a escolha da pessoa, como hoje.

## 3. Texto
- Separação de frases: no grego, o ponto de interrogação é ";" e o ponto alto "·" separa orações; no turco, o i com e sem ponto (İ, ı) conta nas maiúsculas e minúsculas.
- Comparação no ditado e no quiz: ignorar acentos e espíritos do grego politônico e as marcas de vogal longa do latim (ā, ē), aceitando a resposta com ou sem eles; mostrar a forma certa completa.
- PDF: o grego politônico e as letras do turco fora do Latin-1 usam a mesma solução do IPA e do rōmaji (Prompt 16); conferir no EPUB com lang certo.

## 4. Voz
- Grego: a voz moderna lê também o grego antigo e bíblico, com a pronúncia moderna. O app avisa uma vez.
- Latim: quase nenhum navegador tem voz latina. Se não houver, o app oferece usar a voz italiana como aproximação (a pronúncia eclesiástica é próxima do italiano), com aviso, e só se a pessoa aceitar (nunca trocar de voz sem a pessoa saber). Sem voz nenhuma, o estudo continua sem áudio.
- Turco, indonésio e malaio: as vozes do sistema; sem voz, vale o aviso do Prompt 19 (feito).

## 5. Transliteração do grego
- Função pura grego → letras latinas (no padrão usado em estudos bíblicos e clássicos, por exemplo logos para λόγος), exibida como a romanização do coreano (Prompt 22): grego, transliteração ou os dois, com a transliteração em cima como padrão (Decisão 41), na tela, no PDF e no EPUB, sem campo novo. O Prompt 24 unifica essa exibição.
- Respostas digitadas em transliteração aceitas no ditado e no quiz de grego.

## 6. Textos, documentação e testes
- Textos nos 8 idiomas (nomes dos idiomas, avisos de voz). Atualizar docs/ARQUITETURA.md, os docs/FORMATO-*.md (códigos novos), o guia de uso (fonte, se já existir) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Registrar P16 no docs/plans/PLANO-DE-MELHORIAS.md.
- Testes: idiomas novos em IDIOMAS e IDIOMAS_BASE, detecção do grego, separação de frases do grego, İ e ı do turco, comparação com e sem acentos e mácrons, aviso da voz grega, latim com e sem a voz italiana aceita, sem voz, transliteração (tabela, ditongos, espírito áspero como h), PDF e EPUB, Caderno com os códigos novos, textos nos 8 idiomas e teste de ponta a ponta.

## Validação
`npm run check` e EPUBCheck sem erros. Conferir as vozes no Windows, no Android e no iPhone (se houver aparelho) e um PDF em grego politônico num leitor real. Registrar o resultado.

## Git
- Branch: `feat/idiomas-grego-latim-turco`.
- Commit: `feat: add Greek, Latin, Turkish, Indonesian and Malay`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Idiomas, vozes encontradas por sistema, aproximação do latim, comparação de respostas, transliteração, testes e limitações.
```
