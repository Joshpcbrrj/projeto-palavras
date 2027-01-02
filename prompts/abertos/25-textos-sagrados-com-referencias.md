# PROMPT 25 — Textos sagrados com referências: Bíblia, Alcorão e outros livros

**Critério da revisão de qualidade (Decisão 94)** — Tratar referências como dados do usuário. Validar tradições e sistemas de numeração diferentes.

- [ ] Feito

```txt
Escopo: tipos de material com origem para textos sagrados (Bíblia, Alcorão, Torá e outros livros), com os campos da referência, os versículos reconhecidos no texto colado e a referência de cada versículo no estudo, no PDF e no EPUB. Fica fora: trazer qualquer texto ou tradução pronta, idiomas da direita para a esquerda (Decisão 41) e comentários ou interpretação.

Contexto: Projeto "Aprendendo Palavras". Decisões 37, 38 e 41. Os prompts anteriores a este na fila já estão concluídos: os materiais com origem (Prompts 19 a 21) estudam primeiro as frases embaralhadas e depois o texto na ordem, com tradução embaixo de cada linha (Prompt 21), o grego e o latim são idiomas de estudo (Prompt 23), e o texto em escrita não latina mostra a forma latina em cima (Prompt 24). Muita gente estuda a Bíblia, o Alcorão ou outros livros enquanto aprende um idioma, por exemplo o Novo Testamento em grego ao lado do português, ou uma tradução do Alcorão em inglês. Todas as tradições recebem o mesmo tratamento.

Tarefa: Deixar a pessoa estudar trechos de textos sagrados com a referência de cada versículo, no fluxo dos materiais com origem.

## 1. Levantamento antes de editar
- Ler o material com origem (Prompts 19 a 21), a separação de frases e o nome da lição. Apresentar o plano e aguardar aprovação.

## 2. Tipos e campos (todos opcionais)
- Bíblia: Livro, Capítulo, Versículo inicial e final, e Tradução. Nome da lição: "Bíblia: João 1:1–5 (Tradução)".
- Alcorão: Surata (número e nome), Versículo inicial e final, e Tradução. Nome: "Alcorão: Surata 1, Al-Fatiha, 1–7 (Tradução)".
- Torá e Tanakh: Livro, Capítulo, Versículo inicial e final, e Tradução.
- Outro livro sagrado (Bhagavad Gita, Dhammapada, Talmude e outros): o nome da obra e até três níveis de divisão com nomes escritos pela pessoa (por exemplo Capítulo e Verso, ou Tratado e Folha), e Tradução.
- A lista de livros da Bíblia e das suratas pode vir pronta para escolher (só os nomes e números, nos 8 idiomas da interface), sem texto dos livros.

## 3. Versículos
- No texto colado, o app reconhece os números de versículo no começo ("1 No princípio…", "1:1 …", "[1]", números sobrescritos) e cada versículo vira uma frase com a sua referência (por exemplo "João 1:3"). O versículo inicial vem do campo ou do primeiro número encontrado.
- Um versículo longo pode ser dividido em frases, todas com a mesma referência; sem números, vale a separação de frases de hoje, e a pessoa pode numerar à mão.
- No estudo, a referência aparece junto da frase nas duas partes (embaralhada e na ordem). No PDF e no EPUB, cada versículo leva a sua referência, e a tradução embaixo de cada linha (Prompts 21 e 24) acompanha cada versículo.

## 4. Respeito e direitos
- O app não traz nenhum texto nem tradução: a pessoa cola a versão que quiser. Algumas traduções são protegidas por direitos autorais; o guia de uso explica que existem versões em domínio público e que o arquivo é de estudo pessoal (linha de referência do Prompt 58).
- Mesmo tratamento para todas as tradições, sem destaque para nenhuma; nomes dos livros e suratas conferidos em fontes de referência.
- O índice "Por tema" (Prompt 58) agrupa estes materiais por livro.

## 5. Textos, documentação e testes
- Textos nos 8 idiomas (tipos, campos, nomes dos livros e das suratas). Atualizar docs/ARQUITETURA.md, os docs/FORMATO-*.md, o guia de uso (fonte, se já existir) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Atualizar P14 no docs/plans/PLANO-DE-MELHORIAS.md.
- Testes: cada tipo e seus campos, nomes da lição com campos vazios, reconhecimento dos formatos de número de versículo, versículo dividido em frases, texto sem números, referência nas duas partes, PDF e EPUB com as referências, tradução embaixo de cada versículo, reabrir, Caderno, textos nos 8 idiomas e teste de ponta a ponta (colar um capítulo numerado, estudar e baixar).

## Validação
`npm run check` e EPUBCheck sem erros. Conferir num leitor real um trecho bíblico em grego com a tradução ao lado.

## Git
- Branch: `feat/textos-sagrados`.
- Commit: `feat: add sacred text materials with verse references`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Tipos, campos, reconhecimento dos versículos, testes e limitações.
```
