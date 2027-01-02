# PROMPT 31 — Contrato dos formatos: JSON Schema e arquivos de referência congelados

**Critério da revisão de qualidade (Decisão 94)** — Congelar amostras v1 antes do 32 e validar o conversor com casos mínimos, completos e limites.

- [ ] Feito

> **Ajuste da Decisão 114 (30/12/2026):** o contrato inclui os blocos de música e a linha do tempo dos Prompts 11a a 11c e reserva o lugar dos pontos de sincronização com uma gravação ([11e](11e-tocar-junto-com-a-gravacao.md)), que vem depois do 1.0. A Decisão 115 soma o instrumento, as trilhas e os diagramas ([11g](11g-instrumentos-e-diagramas.md)) e o registro do treino ([11d](11d-tela-de-pratica-musical.md)). Ela reserva o lugar das trilhas de sopro ([11i](11i-instrumentos-de-sopro.md)) e de percussão ([11j](11j-bateria-e-percussao.md)) e dos desenhos de teoria ([11h](11h-teoria-musical-e-desenhos-de-estudo.md)): o 1.0 guarda intacto o que não conhece.

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** O contrato fecha os campos da Decisão 100(l): o id estável de cada item estudável, a imagem com descrição, pista e resposta, as respostas alternativas, a dica de memória (102l), os pares que a pessoa confunde, os resultados separados de significado e escrita, a unidade da revisão e o estado de agendamento. Considerar também a posição da sessão do Prompt 70 (Decisão 109d) e partir dos [campos reservados do `.shn`](../../docs/FORMATO-SHN.md#campos-reservados); o id estável se decide antes dos pares confundidos, que apontam para itens. Ficam fora os parâmetros do FSRS, as estatísticas calculadas e os dados de diagramas e mapas, que chegam depois do 1.0: por isso, o contrato define como um tipo ou campo novo é tratado por uma versão anterior. Retomar aqui a leitura por seção dos `FORMATO-*` (102j). O antigo aviso "campos novos no Prompt 52" vale só para o histórico. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

> **Ajuste da Decisão 97 (20/12/2026; prevalece sobre os ajustes abaixo):** sem conversão do Caderno v1: o suporte vale só do SkillHNotes 1.0 em diante. Os arquivos de referência e o registro de migrações cobrem as versões do formato final (Decisão 33, A3), não o v1. O contrato inclui o `.shn` (ZIP com `mimetype`, manifesto com a soma SHA-256 de cada arquivo, `caderno.json`, imagens e progresso), a recusa do JSON quando o Caderno tem imagens, o PDF e o EPUB só com o conteúdo (sem a cópia do JSON) e a recriação do `.shn` a partir deles, com a lista das perdas. O `.shn` nasce num prompt próprio antes do Prompt 5; este prompt fecha o formato.

> **Ajuste da Decisão 81 (17/12/2026):** Os schemas e os arquivos de referência incluem: o conteúdo avulso de todos os tipos no pacote v3, com os campos opcionais (o tipo, os campos, a Nota e o corpo, Decisão 81a); a Nota da lição (81d); os tipos Documentação, Diário e Conteúdo livre, o campo de data e o modo `markdown` do corpo (81e e 81f); as etiquetas de funcionalidade e a posição da tradução (81g e 81h); e os campos próprios (Prompt 12). Nas fixtures de recuperação, PDFs e EPUBs com "LIÇÃO N" e com "CONTEÚDO N" (81c). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: documentar e testar os formatos, sem mudar o que o app grava. Inclui a estrutura da leitura da versão anterior (N-1), aprovada na Decisão A3. Fica para depois: tipos (Prompt 51) e campos novos (Prompt 52).

Contexto: Bloco D, após o merge do 30 e antes do 32 (Decisões 49, 51 e 79). O app lê v1. Congelar a v1 e especificar a v2 com todos os campos das etapas já entregues. O site e a futura extensão do Prompt 45 usarão o contrato.

Tarefa: Publicar o JSON Schema de cada formato, congelar arquivos de referência da versão atual na CI e preparar a leitura da versão anterior.

## 1. Levantamento antes de editar
- Ler os validadores do Caderno, do progresso e do pacote (js/contracts/package.js e os nomes em inglês do Prompt 16 (feito)), os limites (tamanho, número de lições, dias de estudo), os formatos em docs/FORMATO-*.md e os testes de ida e volta.
- Listar as regras que um JSON Schema não expressa (por exemplo, datas em ordem, soma de verificação da cópia embutida) e que continuam só no validador. Apresentar o plano e aguardar aprovação.

## 2. JSON Schema
- Um arquivo por formato (Caderno, progresso, pacote), versão 2020-12, em docs/en/file-formats/schemas/, com `$id` estável e descrição de cada campo em inglês. As traduções da documentação ligam para o mesmo arquivo.
- Ajv só como dependência de desenvolvimento (Decisão A8), justificada no PR. Nenhuma dependência nova no app.
- Teste de concordância: os arquivos válidos de exemplo passam no schema e no validador do app; uma lista de arquivos inválidos é recusada pelos dois. Se o schema e o validador discordarem, corrigir o schema (o validador é a regra), salvo defeito comprovado do validador, que vira PR fix/... próprio.

## 3. Arquivos de referência congelados
- tests/fixtures/formats/<versão>/: um Caderno com lições dos três modos, em japonês e em inglês, com favoritos, marcações, traduções e progresso; o PDF e o EPUB desse Caderno (leve e completo); um progresso; um material avulso em PDF e em EPUB. Gerados uma vez pela versão atual e nunca regravados.
- Teste: cada arquivo abre e dá o mesmo resultado esperado (guardado ao lado, em JSON). Uma mudança incompatível passa a falhar na CI, e não no aparelho de quem estuda.
- Documentar em CONTRIBUTING.md: quando é permitido acrescentar arquivos de referência e que eles nunca são regravados.

## 4. Leitura da versão anterior (Decisão A3)
- Registro de migrações puras (versão N-1 para N) do Caderno e do progresso, com conversão v1 → v2 do Caderno. Separar referências, validadores de entrada e saída e conversores por versão. Validar antes e depois, inclusive JSON embutido no PDF e no EPUB e pacotes v3 internos. Preservar valores explícitos de estudar, inclusive falso, e os modos individuais. Testar ausência de campo separadamente. Não migrar progresso avulso da versão 3. Regra: uma função por salto, sem efeitos, testada com os arquivos de referência da versão anterior.
- Teste que garante: ao criar uma versão nova do formato, o PR que a cria precisa trazer a migração e os arquivos de referência; senão, a CI falha.
- O pacote dos materiais avulsos continua sem migração.

## 5. Documentação e testes
- Documentação técnica disponível nesta etapa: schemas, arquivos de referência e a política de versões. CHANGELOG com a versão nova. Marcar no docs/plans/PLANO-APRENDIZAGEM.md.
- Testes: concordância schema e validador, arquivos de referência, campo desconhecido com risco de perda (bloquear e orientar atualização), conversão v1 → v2.

## Validação
`npm run check`. Validar os schemas num validador externo (por exemplo, o próprio Ajv pela linha de comando).

## Git
- Branch: `test/contrato-formatos`.
- Commit: `test: publish format schemas and freeze reference files`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Schemas, regras que ficaram só no validador, arquivos congelados, decisão sobre campos desconhecidos, conversão por versão, testes e limitações.
```
