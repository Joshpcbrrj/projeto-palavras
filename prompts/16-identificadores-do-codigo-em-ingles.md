# PROMPT 16 — Identificadores do código em inglês (sem mudar os formatos)

- [ ] Feito

```txt
Escopo: traduzir para o inglês os nomes do código (funções, variáveis, classes, módulos e arquivos de js/ e tests/), sem mudar o comportamento, os formatos nem o nome do app. Fica para depois: nome do app, marcadores e campos dos formatos (Prompt 42, no lançamento 4.0.0).

Contexto: Projeto "Aprendendo Palavras". Decisões 3 e 34. A troca dos identificadores para o inglês estava junto do rebrand, perto do fim. A Decisão 34 antecipou só a parte mecânica: cada prompt até o rebrand escreveria mais código em português, que depois seria todo renomeado. O Prompt 15 deixou a base de qualidade pronta (módulos testáveis, testes e cobertura). Os formatos dos arquivos (campos do JSON, marcadores, nomes de arquivo dentro do EPUB) não mudam aqui: mudar um campo é mudança incompatível e fica para a 4.0.0.

Tarefa: Renomear os identificadores do código para o inglês e deixar uma tabela de nomes antigos e novos para os próximos prompts.

## 1. Levantamento antes de editar
- Listar, por módulo, os identificadores em português: funções e variáveis exportadas, classes, constantes de js/config.js, nomes de arquivo de js/ e tests/, helpers de teste. Separar o que é do formato (fica): campos do JSON (`sessoes`, `versaoConteudo`, `diasEstudo` e os outros), o marcador do pacote, `sessao-N.xhtml` e o texto guardado nos arquivos.
- Decidir com o dono do projeto o que fazer com: as chaves de i18n (texto usado como chave), as classes CSS e os IDs do HTML. Recomendação: classes, IDs e chaves de i18n que não aparecem em arquivos exportados podem mudar; o que aparece em PDF, EPUB ou JSON fica.
- Termos: "Caderno" = notebook, "Lição" = lesson, "revisão" = review, "Entendi" e "Revisar" = understood e needsReview (o texto da interface não muda). Propor a tabela completa e aguardar aprovação.

## 2. Renomear
- Um grupo por commit (por exemplo: config e núcleo, estudo e Caderno, PDF e EPUB, áudio, telas e UI, testes), com `npm run check` passando a cada commit.
- Arquivos renomeados com `git mv`. Atualizar os imports (com a extensão `.js`), a lista ARQUIVOS_APP do sw.js e os testes que conferem essa lista.
- Funções que leem ou escrevem campos do formato continuam escrevendo os mesmos campos: o JSON gerado antes e depois deste prompt é idêntico (teste de ida e volta comparando bytes).
- Não fazer substituição global cega. Não mudar nenhum texto da interface.

## 3. Tabela de nomes
- Criar prompts/nomes.md com a tabela "nome antigo → nome novo" (funções, módulos, constantes e arquivos citados nos prompts), em ordem alfabética. Os prompts seguintes foram escritos com os nomes antigos: quem executa usa esta tabela (contrato de execução, item 3).

## 4. Convenção e documentação
- CLAUDE.md e CONTRIBUTING.md: identificadores novos em inglês. Atualizar a regra "Termo 'Lição'": as funções já usam lesson; o campo `sessoes` e os arquivos `sessao-N.xhtml` continuam até o Prompt 42.
- docs/ARQUITETURA.md e os docs/FORMATO-*.md: trocar os nomes de função e de arquivo citados (os nomes de campo continuam).
- Marcar Q2 no PLANO-DE-MELHORIAS.md. CHANGELOG com a versão nova (sem mudança de comportamento: sobe o último número).

## Validação
`npm run check` e cobertura iguais ou melhores que antes. Busca por identificadores em português que sobraram (lista no relatório, com o motivo de cada um). Abrir o site e conferir um fluxo de cada modo, uma exportação de PDF e de EPUB e um Caderno.

## Git
- Branch: `refactor/identificadores-ingles`.
- Commit: `refactor: translate code identifiers to English`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Tabela de nomes, o que ficou em português e por quê, arquivos renomeados, testes e cobertura, e o que o Prompt 42 ainda precisa mudar nos formatos.
```
