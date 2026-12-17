# Decisão pendente 01 — Formato do conteúdo avulso para todos os tipos

- [x] Respondida

Origem: Decisão 80 (d) e (g). Questão aberta, listada pela própria decisão.

## Contexto

Pela Decisão 80 (d), todo conteúdo nasce avulso: no editor, "Salvar avulso" baixa o arquivo (a demo mostra JSON, PDF e EPUB), e "Abrir conteúdo salvo" o reabre para editar ou adicionar a um caderno. Nada fica guardado no navegador, então o arquivo é o único lugar onde o conteúdo vive até entrar num Caderno.

Hoje só os conteúdos de Idiomas têm formato avulso: o pacote v3 (`js/pdf/format.js`, `PACKAGE_VERSION = 3`, marcador `${APP.id}:v3:`), embutido no PDF e no EPUB avulsos e no progresso salvo. O pacote só conhece os modos Palavras, Frases e Texto. Uma Receita, um Poema, uma Documentação ou um Diário só existem dentro do Caderno v1 (`sessoes[]`, com `tipo` e `campos`, E03). A regra dos formatos do `CLAUDE.md` permite só campos opcionais no Caderno v1 e no pacote até o formato final (Prompt 46), e o pacote avulso "continua sem migração" (Prompt 65).

## Quadro

- **Estado:** respondida em 17/12/2026 (ver "Resposta do dono"); antes, aberta.
- **Evidência:** Decisão 80 (d) e (g); demo `prompts/planejamento/saidas/fluxo-por-conteudo-demo.png` ("Salvar avulso · JSON · PDF · EPUB"; "Abrir conteúdo salvo · JSON, PDF ou EPUB"); `js/pdf/format.js` (`validatePackage`, `createPackage`); `docs/FORMATO-PDF.md` ("Pacote de dados (versão 3)"); `LESSON_TYPE_CATALOG` em `js/config.js`.
- **Alternativas e consequências:**

| Alternativa                                                                                                                       | Consequências                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Manter como está: só Idiomas tem avulso; os outros tipos só existem dentro de um Caderno                                       | Nenhuma mudança de formato. O "Salvar avulso" fica escondido nos outros tipos, e o editor deles precisa de "Adicionar ao caderno" logo de início. Contraria a 80 (d), "todo conteúdo nasce avulso".                                                                                                                                          |
| B. Antes da 4.0, com campos opcionais no pacote v3 (`tipo`, `campos`, `nota`, corpo de texto livre), sem subir a versão do pacote | "Salvar avulso" e "Abrir conteúdo salvo" valem para todos os tipos já na etapa da Decisão 80. Os arquivos avulsos de Idiomas continuam abrindo iguais. Pede a validação dos campos novos, PDF e EPUB juntos e o registro no Prompt 65 (schema e arquivos de referência). O Prompt 46 leva os campos ao formato final com os nomes em inglês. |
| C. Antes da 4.0, como "Caderno de um conteúdo só" (o arquivo avulso é um Caderno v1 com uma lição e uma marca de avulso)          | Reaproveita o validador, o PDF, o EPUB e a recuperação do Caderno, que já conhecem todos os tipos. "Adicionar ao caderno" vira copiar a lição de um Caderno para outro (perto do Prompt 82). Mistura dois conceitos no mesmo arquivo, e o "Abrir Caderno" precisa distinguir o avulso.                                                       |
| D. Só no formato final (Prompt 46), num formato avulso novo                                                                       | Formato desenhado do zero, sem campos opcionais acumulados. Até a 4.0, só Idiomas salva avulso, e os outros tipos esperam os Blocos C e D.                                                                                                                                                                                                   |

- **Recomendação:** B. Cumpre a 80 (d) já na etapa da decisão, mantém um formato avulso só (o pacote que o app já reabre em PDF e EPUB) e respeita a regra dos campos opcionais. Se a validação dos campos novos no pacote ficar grande demais no plano, a alternativa C é a reserva.
- **Bloqueio ou retomada:** bloqueia o plano da etapa da Decisão 80 (o "Salvar avulso" e o "Abrir conteúdo salvo") e a reescrita dos Prompts 46, 65 e 76. Retomada: antes da reescrita da fila.
- **Critério de aceite:** a escolha registrada em `DECISOES.md`. Na etapa: um conteúdo de cada tipo é salvo avulso, reaberto e adicionado a um Caderno, com ida e volta idêntica, e um arquivo avulso de Idiomas antigo abre igual.

## Prompts afetados

Etapa da Decisão 80 (ainda sem número), E15 (o destino do trecho), E18 e E19 (destaques), 46, 47, 65, 76 e 82.

## Resposta do dono

Respondida em 17/12/2026. **Alternativa B:** o conteúdo avulso de todos os tipos usa o pacote v3, com campos opcionais (`tipo`, `campos`, a Nota e o corpo de texto livre), sem subir a versão do pacote. "Salvar avulso" e "Abrir conteúdo salvo" valem para todos os tipos já na etapa da Decisão 80.
