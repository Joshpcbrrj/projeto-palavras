# PROMPT 67 — Mover e copiar lições entre Cadernos

**Critério da revisão de qualidade (Decisão 94)** — Garantir que falhar no destino não retire conteúdo da origem. Testar colisões de identificadores.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Juntar com "duplicar lição" e com a biblioteca em ZIP (Decisão 58). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** Mover e copiar exige o mesmo idioma só entre Cadernos do tipo Idiomas; nos outros tipos, cada lição tem o próprio idioma (Decisão 64, etapa E03). O tipo e os campos da lição vão junto. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** O "Adicionar ao caderno" da [Prompt 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md) é a operação de base: copiar é salvar o conteúdo e adicioná-lo a outro Caderno, e mover é copiar e apagar do Caderno de origem. Na interface, "lições" se lê "conteúdos" (Decisão 81c). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: mover ou copiar uma ou várias lições de um Caderno para outro do mesmo idioma, para dividir um Caderno por tema ou juntar dois Cadernos. Fica fora: juntar Cadernos de idiomas diferentes e mudar o idioma de uma lição.

Contexto: Projeto SkillHNotes. Decisões 9, 21, 22, 44 e 45. Os prompts anteriores a este na fila já estão concluídos. O Gerenciar (24 a 26, feitos) já remove, move e renomeia dentro de um Caderno, sem contar como dia de estudo e gerando a versão nova só no download, e as coleções (Prompt 58) já agrupam as lições por tema. Com vários Cadernos (Decisão 44), a pessoa precisa reorganizar o estudo do jeito dela.

Tarefa: Criar as operações e a tela para mover e copiar lições entre Cadernos abertos.

## 1. Levantamento antes de editar
- Ler as operações do Gerenciar (24, feito), as coleções (Prompt 58), o histórico de revisões (Prompt 52), as palavras repetidas (14, feito) e a abertura de vários Cadernos na tela Revisar. Apresentar o plano e aguardar aprovação.

## 2. Operações puras
- `moverLicoes(origem, destino, ids)` e `copiarLicoes(origem, destino, ids)`: devolvem os dois Cadernos novos, sem mudar os originais. Só entre Cadernos do mesmo idioma; a variante de cada lição vai junto (Decisão 22).
- A lição leva o material, a origem, a coleção, a etapa, as datas e o histórico (Prompt 52). Na cópia, a pessoa escolhe levar o progresso ou começar do zero. Ids repetidos no destino ganham id novo.
- A origem precisa manter ao menos uma lição: mover todas é recusado, com a sugestão de copiar. Recalcular as palavras repetidas, o sumário e a situação das revisões nos dois. Não conta como dia de estudo (Decisão 9) e não mexe em versaoConteudo: a versão nova de cada Caderno sai no download, uma vez (Decisão 21).
- "Dividir por coleção": cria um Caderno novo com as lições de uma coleção, com o título escolhido pela pessoa (Decisão 44).

## 3. Tela
- No Gerenciar, com dois ou mais Cadernos abertos: escolher as lições, o destino e mover ou copiar. Antes de confirmar, um resumo do que muda nos dois; depois, o download dos dois Cadernos (ZIP ou um de cada vez) e "Desfazer".
- PDF e EPUB juntos, no mesmo PR.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o docs/FORMATO-CADERNO.md (se algo mudar), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: mover e copiar uma e várias lições, com e sem progresso, idiomas diferentes recusados, última lição da origem, ids repetidos, histórico e coleção levados, palavras repetidas recalculadas, dia de estudo não registrado, versão nova uma vez por download, dividir por coleção, Desfazer, textos nos 8 idiomas e teste de ponta a ponta (dividir um Caderno de inglês em "Músicas" e "Trabalho").

## Validação
`npm run check` e EPUBCheck sem erros. Abrir os dois Cadernos baixados e conferir as lições e as revisões.

## Git
- Branch: `feat/mover-licoes-entre-cadernos`.
- Commit: `feat: move and copy lessons between notebooks`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Operações, regras (idioma, progresso, ids), tela, testes e limitações.
```
