# PROMPT 57 — Glossário do Caderno (2/2): PDF, EPUB e TSV

**Critério da revisão de qualidade (Decisão 94)** — Validar ordenação idêntica nas saídas e tratamento de tabulações e quebras no TSV.

- [ ] Feito

```txt
Escopo: o glossário nos arquivos, reutilizando a função do Prompt 56.

Contexto: Projeto SkillHNotes. O Prompt 56 criou o glossário no app. PDF e EPUB andam juntos. A exportação TSV para o Anki (D4) já existe para materiais.

Tarefa: Levar o glossário para o fim do PDF e do EPUB do Caderno, como escolha da pessoa, e exportar o glossário em TSV.

## 1. Levantamento antes de editar
- Ler a montagem compartilhada do Caderno, o PDF e o EPUB do Caderno, o painel de download, as preferências do pacote, a exportação TSV e a recuperação do JSON. Apresentar o plano e aguardar aprovação.

## 2. PDF e EPUB
- Apêndice "Glossário" no fim, opcional (escolha no painel de download, guardada nas preferências do arquivo), com links para as lições.
- PDF: links internos criados depois de todas as lições terem página, como o sumário. EPUB: capítulo próprio no `nav`, válido no EPUBCheck.
- Texto fora do Latin-1 no PDF segue a regra de rasterização que já existe.
- A recuperação do JSON ignora o apêndice: testar que o JSON recuperado não muda.

## 3. TSV
- "Baixar glossário (TSV)" com frente, verso, contexto e fonética, no padrão do TSV que já existe.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Formatos do PDF e do EPUB, guia de uso, CHANGELOG com a versão nova. Marcar no plano.
- Testes: apêndice ligado e desligado, links, EPUBCheck, recuperação ignorando o apêndice, TSV com caracteres especiais e tabulação no texto, textos nos 8 idiomas.

## Validação
`npm run check`. Abrir o PDF e o EPUB em leitores reais e importar o TSV no Anki.

## Git
- Branch: `feat/glossario-arquivos`.
- Commit: `feat: add the glossary to notebook files and TSV`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Apêndice, TSV, testes em leitores e no Anki e limitações.
```
