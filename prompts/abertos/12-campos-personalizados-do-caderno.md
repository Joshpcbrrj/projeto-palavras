# PROMPT 12 — Campos personalizados do Caderno

**Critério da revisão de qualidade (Decisão 94)** — Distinguir nome externo de identificador. Testar renomear e remover campo com valores existentes.

- [ ] Feito

```txt
Escopo: cada Caderno pode acrescentar campos próprios às lições, sobre os modelos prontos da E03 (caminho híbrido, Decisão 69d). Um Caderno Misto com campos próprios é, na prática, um tipo criado pela pessoa. Os campos aparecem no editor geral (Prompt 3, na área dos campos), no "Editar caderno" (os dois níveis do Prompt 7), no card, no PDF e no EPUB como os do catálogo, e a recuperação os lê de volta. Fica para depois: tipos de lição criados do zero (sem modelo), regras de validação próprias por campo além das do catálogo (texto, data e ano), modelos compartilháveis entre Cadernos, o visual definitivo (Prompt 28).

Contexto: Projeto SkillHNotes, Prompt 12 (a antiga etapa E09 da série E, Decisão 48), depois dos Prompts 11 a 11d e antes do Prompt 32 (o formato final precisa conhecer os campos próprios). Questão prompts/decisoes/10-tipos-criados-pela-pessoa.md, com os pontos ainda abertos no quadro deste prompt. Decisões 69 (d) campos criados pela pessoa, 55 (b) modelos prontos e (d) campos guardados ao trocar o tipo, 64 (idioma por lição), 37 (o material com a cara de quem estuda), 68 (d) lógica em módulos puros. Ler os relatórios da E03 (1/2 e 2/2) e do Prompt 11 e o "Diário de aprendizado" do docs/plans/PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto durante a E03 (1/2) (11/12/2026): avaliar se não seria melhor a pessoa criar o tipo e os campos do Caderno. A escolha foi o caminho híbrido, numa etapa própria.

Tarefa: Permitir que a pessoa defina os campos do próprio Caderno, sem perder os modelos prontos e sem mudança incompatível no formato.

## 1. Pré-condições
- Os Prompts 11 a 11d e o 11g estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).

## 2. Levantamento antes de editar
- O catálogo (`LESSON_FIELDS`, `LESSON_TYPE_CATALOG`, `FIELD_FORMATS`) e js/study/notebook-types.js (`lessonFieldLines`, `fieldName`), o validador (`validateFields`), a montagem dos arquivos (js/study/notebook-content.js), o PDF (`drawLessonExtras`), o EPUB (`lessonExtras`) e a recuperação (`readLessonExtra`, `recoveryLabels`).
- As telas da E03 (2/2) para os campos e as etiquetas.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. Modelo (campos opcionais da v1)
- **Decidido (questão 10, 17/12/2026):** este prompt cria o modelo de campo: rótulo escrito pela pessoa, formato (texto curto, data ou ano), ordem e valor inicial opcional. O Prompt 13a reutiliza o mesmo modelo para juntar campos num tipo com nome, que se leva a outro Caderno: desenhar já pensando nisso. Os três formatos existem em `FIELD_FORMATS` (js/config.js).
- Propor no plano: um campo opcional do Caderno com a definição dos campos próprios (id gerado, rótulo escrito pela pessoa, formato, ordem, valor inicial opcional e tipos de lição em que aparece) e os valores em `campos` da lição, sem colidir com as chaves do catálogo (por exemplo, um prefixo nas chaves próprias).
- Limites de quantidade e tamanho (rótulo, valor), com a medição do tamanho do JSON, como na E03 (1/2).
- Apagar ou trocar a definição de um campo: o que acontece com os valores guardados (Decisão 55d como ponto de partida).

## 4. App, PDF, EPUB e recuperação
- Criar, editar e apagar os campos próprios do Caderno (no Gerenciar ou no card, propor no plano), e preenchê-los ao acrescentar e editar a lição.
- O rótulo escrito pela pessoa aparece como está (não é traduzido), nas linhas do início da lição, no PDF e no EPUB; a recuperação lê de volta pelo rótulo, com a perda registrada quando o rótulo não está no arquivo.

## 5. Textos nos 8 idiomas
Botões, rótulos, mensagens e `LOSSES`, com o teste de paridade.

## 6. Testes (os dois lados de cada condição)
- Definição válida e inválida, limites, colisão com o catálogo, apagar a definição com valores guardados; ida e volta idêntica; PDF, EPUB e recuperação; Caderno sem campos próprios igual ao de antes.
- Teste de ponta a ponta com o axe: criar um Caderno Misto, definir dois campos próprios, preencher numa lição, baixar. A cobertura não cai.

## 7. Critérios de aceitação
- Um Caderno Misto com campos próprios passa por JSON → PDF/EPUB → reabrir com o JSON idêntico, e o "Refazer o Caderno" traz os campos de volta.
- Um Caderno sem campos próprios abre e baixa idêntico ao de antes.

## 8. Parar e perguntar
- Qualquer mudança incompatível no Caderno; se o modelo pedir a v2, deixar para o Prompt 32 e registrar.
- Validação própria por campo além de texto, data e ano.

## 9. Documentação
docs/FORMATO-CADERNO.md, docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/ARQUITETURA.md, docs/plans/PLANO-EVOLUCAO.md e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e`, `npm run epubcheck`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular).

## Git
- Branch: `feat/caderno-campos-proprios`.
- Commit: `feat: let each notebook define its own lesson fields`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Modelo escolhido, limites e tamanho medido, telas, PDF, EPUB e recuperação, testes (com números), cobertura e o que o Prompt 32 e o Prompt 13 (as regras customizáveis do Conteúdo livre) precisam saber.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md. A transição ao Bloco C fica para o ciclo do Prompt 13 (Conteúdo livre), que fecha o Bloco B (Decisão 81k).
```
