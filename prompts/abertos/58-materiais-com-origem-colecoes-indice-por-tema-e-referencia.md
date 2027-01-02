# PROMPT 58 — Materiais com origem: coleções, índice na ordem e por tema, referência e palavras do material

**Critério da revisão de qualidade (Decisão 94)** — Compartilhar metadados de 19 a 21. Testar obra com títulos iguais e origens distintas.

- [ ] Feito

> **Ajuste da Decisão 81 (17/12/2026):** Parte da origem dos materiais está nos tipos de conteúdo da Decisão 80 e nos campos próprios da [Prompt 12](12-campos-personalizados-do-caderno.md). Este prompt segue a reescrita dos Prompts 19 a 21 no ciclo 05 antes do Bloco C (Decisões 72 e 81j); na interface, "lição" se lê "conteúdo". Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: organizar no Caderno os materiais com origem: campo "Parte", coleções no Gerenciar, índice na ordem e por tema no app, no PDF e no EPUB, linha de referência e "Palavras do material". Fica fora: buscar dados de obras na internet.

Contexto: Projeto SkillHNotes. Decisões 37 e 38. Os Prompts 19 a 21 criaram o material com origem (letras, poemas, livros, filmes, séries, vídeos, discursos, textos da pessoa e outras origens), e os Prompts 56 e 57 criaram o glossário do Caderno. O formato final (Prompt 32) já guarda a origem. Com muitas lições, a pessoa quer achar tudo o que estudou de um livro ou de um artista e ver o Caderno agrupado por tema.

Tarefa: Organizar o Caderno pela origem dos materiais, sem mudar a ordem das lições.

## 1. Levantamento antes de editar
- Ler a origem dos materiais (Prompts 19 a 21), o sumário e o painel do Caderno no app, no PDF e no EPUB, o Gerenciar (24 a 26, feitos) e o glossário (Prompts 56 e 57). Apresentar o plano e aguardar aprovação.

## 2. Parte e coleções
- Campo opcional "Parte" ("Capítulo 2", "Faixa 3"), para estudar um livro, um álbum ou uma série em sequência.
- No Gerenciar, as lições da mesma obra (mesmo autor ou artista e mesma obra) aparecem juntas como coleção, na ordem da Parte. As lições continuam independentes (Decisão 19).

## 3. Índice: primeiro na ordem, depois por tema
- O índice (sumário do PDF e do EPUB e lista do painel) começa como hoje, na ordem das lições.
- Logo depois, a seção "Por tema" agrupa as lições pelo tipo de origem: Música, Filme, Série, Livro, Vídeo, Poema, Discurso, Textos sagrados (Bíblia, Alcorão, Torá e outros, Prompt 25), Meu texto, Outra origem e Sem origem; dentro de cada tema, por artista, autor ou obra. Cada entrada leva à lição.
- No app, uma escolha "Na ordem" ou "Por tema", com "Na ordem" como padrão. No EPUB, a seção "Por tema" entra no nav.xhtml depois do sumário na ordem; no PDF, uma página "Por tema" com links, logo depois do sumário. Usar o mesmo mapa de páginas no PDF e no EPUB (Decisão 21).

## 4. Linha de referência
- Ao fim de cada material com origem, no PDF e no EPUB, uma linha como "ARTISTA. Música. Ano." (ou "AUTOR. Livro. Ano.") e o aviso "Material de estudo pessoal": um lembrete de que o texto é de terceiros e o arquivo é da pessoa.

## 5. Palavras do material
- Um botão cria uma lição de Palavras com o vocabulário daquele material (a partir do glossário), ligada à mesma origem e à mesma coleção.

## 6. Arquivos, textos, documentação e testes
- Só campos opcionais. PDF e EPUB juntos. Textos nos 8 idiomas. Atualizar docs/ (inglês, português e espanhol, Decisão 26), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Atualizar P14 no docs/plans/PLANO-DE-MELHORIAS.md.
- Testes: Parte, coleções no Gerenciar, índice na ordem e por tema (todos os temas, Sem origem, ordem dentro do tema), links do índice no PDF e no EPUB, linha de referência com campos vazios, "Palavras do material", Caderno sem origem igual a antes, textos nos 8 idiomas e teste de ponta a ponta.

## Validação
`npm run check` e EPUBCheck sem erros. Conferir num leitor real o índice "Por tema" do EPUB e do PDF.

## Git
- Branch: `feat/material-origem-colecoes`.
- Commit: `feat: group source materials by collection and theme`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Coleções, índice, referência, palavras do material, testes e limitações.
```
