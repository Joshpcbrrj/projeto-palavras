# PROMPT 65 — Contrato dos formatos: JSON Schema e arquivos de referência congelados

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Vem antes do Prompt 46, no Bloco D (Decisão 49): a pré-condição passa a ser o Prompt 45 mesclado, não o 64. O esquema congela o formato final com os campos do planejamento 03, e o registro de migrações já traz a conversão do Caderno v1 para a v2 (Decisão 51). A extensão (59) passa a nascer depois do contrato. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** A pré-condição e o contexto que dizem "desde o Prompt 47, o app lê só o formato final" não valem: este prompt vem antes do 46, e o app ainda lê a v1. O esquema descreve a v2 com os campos das etapas E01 a E03. O registro de migrações traz a conversão v1 → v2, inclusive dos pacotes v3 dentro das lições. Decidir com o dono do projeto o tratamento de campos desconhecidos depois do 46 (proposta do `PLANO-EVOLUCAO.md`: número de revisão do formato e recusa com "Atualize o app", em vez de descartar). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: documentar e testar os formatos, sem mudar o que o app grava. Inclui a estrutura da leitura da versão anterior (N-1), aprovada na Decisão A3. Fica para depois: tipos (66) e campos novos (67).

Contexto: Projeto SkillHNotes. PLANO-APRENDIZAGEM.md, decisões A3 e A8. Desde o Prompt 47, o app lê só o formato final do Caderno (v2), do progresso e do pacote do PDF e do EPUB. O site e a extensão (Prompt 59) trocam esses arquivos, e a extensão publicada pode ficar uma versão atrás. Hoje, o contrato existe só nos validadores e no texto de docs/<idioma>/file-formats/.

Tarefa: Publicar o JSON Schema de cada formato, congelar arquivos de referência da versão atual na CI e, se aprovado, preparar a leitura da versão anterior.

## 1. Levantamento antes de editar
- Ler os validadores do Caderno, do progresso e do pacote (js/pdf/format.js e os nomes em inglês do Prompt 16), os limites (tamanho, número de lições, dias de estudo), os formatos em docs/en/file-formats/ e os testes de ida e volta.
- Listar as regras que um JSON Schema não expressa (por exemplo, datas em ordem, soma de verificação da cópia embutida) e que continuam só no validador. Apresentar o plano e aguardar aprovação.

## 2. JSON Schema
- Um arquivo por formato (Caderno, progresso, pacote), versão 2020-12, em docs/en/file-formats/schemas/, com `$id` estável e descrição de cada campo em inglês. As traduções da documentação ligam para o mesmo arquivo.
- Ajv só como dependência de desenvolvimento (Decisão A8), justificada no PR. Nenhuma dependência nova no app.
- Teste de concordância: os arquivos válidos de exemplo passam no schema e no validador do app; uma lista de arquivos inválidos é recusada pelos dois. Se o schema e o validador discordarem, corrigir o schema (o validador é a regra), salvo defeito comprovado do validador, que vira PR fix/... próprio.

## 3. Arquivos de referência congelados
- tests/fixtures/formats/<versão>/: um Caderno com lições dos três modos, em japonês e em inglês, com favoritos, marcações, traduções e progresso; o PDF e o EPUB desse Caderno (leve e completo); um progresso; um material avulso em PDF e em EPUB. Gerados uma vez pela versão atual e nunca regravados.
- Teste: cada arquivo abre e dá o mesmo resultado esperado (guardado ao lado, em JSON). Uma mudança incompatível passa a falhar na CI, e não no aparelho de quem estuda.
- Documentar em contributing.md (três idiomas): quando é permitido acrescentar arquivos de referência e que eles nunca são regravados.

## 4. Leitura da versão anterior (Decisão A3)
- Registro de migrações puras (versão N-1 para N) do Caderno e do progresso, vazio enquanto não houver versão nova. Regra: uma função por salto, sem efeitos, testada com os arquivos de referência da versão anterior.
- Teste que garante: ao criar uma versão nova do formato, o PR que a cria precisa trazer a migração e os arquivos de referência; senão, a CI falha.
- O pacote dos materiais avulsos continua sem migração.

## 5. Documentação e testes
- Documentação técnica (três idiomas): schemas, arquivos de referência e a política de versões. CHANGELOG com a versão nova. Marcar no PLANO-APRENDIZAGEM.md.
- Testes: concordância schema e validador, arquivos de referência, campo opcional desconhecido (aceito ou recusado conforme o levantamento, com a regra escrita), migração vazia (se A3).

## Validação
`npm run check`. Validar os schemas num validador externo (por exemplo, o próprio Ajv pela linha de comando).

## Git
- Branch: `test/contrato-formatos`.
- Commit: `test: publish format schemas and freeze reference files`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Schemas, regras que ficaram só no validador, arquivos congelados, decisão sobre campos desconhecidos, migração (se houver), testes e limitações.
```
