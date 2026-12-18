# PROMPT 56 — Glossário do Caderno (1/2): função pura e tela

**Critério da revisão de qualidade (Decisão 94)** — Testar normalização linguística e manter forma visual original. Não depender de rede.

- [ ] Feito

```txt
Escopo: função pura e tela do glossário. Fica para depois: PDF, EPUB e TSV (Prompt 57).

Contexto: Projeto SkillHNotes. Decisão A6: o "dicionário pessoal" é um glossário calculado do Caderno, sem campo novo e sem nada guardado no navegador. Os itens das lições já têm significado, nota, contexto, fonética (Prompts 14 a 16), favorito e progresso. As palavras repetidas entre lições (Prompt 14, feito) já usam uma comparação única.

Tarefa: Reunir num glossário todas as palavras e frases do Caderno, sem repetição, e permitir estudar uma seleção delas.

## 1. Levantamento antes de editar
- Ler o modelo do Caderno, a lista única de campos por item (Prompt 24, feito), as palavras repetidas (Prompt 14, feito), a captura de vocabulário no modo Texto e o card do Caderno.
- Decidir com o dono do projeto se as palavras capturadas nas lições de Texto entram. Apresentar o plano e aguardar aprovação.

## 2. Função pura
- Módulo novo (por exemplo, js/study/glossary.js, em ARQUIVOS_APP): recebe o Caderno e devolve uma entrada por item distinto (comparação do Prompt 14 (feito)), com significado, nota, contexto, fonética ou kana, variante, favorito, nível na lição mais recente e as lições onde aparece.
- Conflitos (significados diferentes em lições diferentes): mostrar todos, da lição mais recente para a mais antiga, sem escolher sozinho.
- Ordenar (alfabética pelo idioma do Caderno com Intl.Collator, por lição, por nível) e filtrar (favoritos, "Revisar", modo, texto buscado).

## 3. Tela
- "Glossário" no card do Caderno: lista com busca, filtros e o link para cada lição onde o item aparece.
- "Estudar a seleção": abre uma sessão em memória com os itens escolhidos nos modos de estudo. Ao sair, a pessoa pode acrescentar a seleção como lição nova, pelo fluxo que já existe; sem isso, nada muda no Caderno.
- Acessível por teclado e leitor de tela, tokens de css/settings/tokens.css, cabe no celular e no painel lateral da extensão (320 px).

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Arquitetura e guia de uso. CHANGELOG com a versão nova. Marcar no plano.
- Testes: itens distintos entre lições e variantes, conflito de significados, ordenação em japonês, russo e com acentos, filtros, seleção virando sessão, Caderno de 500 lições dentro de um tempo-limite medido, textos nos 8 idiomas e ponta a ponta.

## Validação
`npm run check`. Conferir no navegador (claro, escuro, celular) e no painel lateral da extensão.

## Git
- Branch: `feat/caderno-glossario`.
- Commit: `feat: add a glossary computed from the notebook`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Regra de agrupamento, conflitos, desempenho, tela, testes e limitações.
```
