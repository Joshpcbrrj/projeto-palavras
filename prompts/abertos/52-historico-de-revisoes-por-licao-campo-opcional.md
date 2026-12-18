# PROMPT 52 — Histórico de revisões por lição: campo opcional e funções puras

**Critério da revisão de qualidade (Decisão 94)** — Garantir que arquivos sem histórico não ganhem eventos inventados. Rever termo Lição.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** O histórico registra o modo de revisão em que cada revisão foi feita (Decisão 53). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: campo opcional e funções puras, sem tela nova. Fica para depois: estatísticas (Prompt 53) e FSRS (Prompts 54 e 55).

Contexto: Projeto SkillHNotes. PLANO-APRENDIZAGEM.md. Hoje cada lição guarda só a etapa e a próxima data de revisão; o Caderno guarda os dias de estudo e a última revisão. Sem saber quando cada lição foi revisada e com que resultado, não dá para calcular a taxa de "Lembrei" nem testar uma revisão adaptativa. Campos novos no Caderno só podem ser opcionais (Decisão 13), e a versão nova do Caderno sai só da função única de versão (Decisão 29).

Tarefa: Registrar, em cada lição, o histórico das revisões concluídas no app, num campo opcional e limitado.

## 1. Levantamento antes de editar
- Ler o modelo do Caderno, a função única de versão nova, a revisão da lição (Prompts 20 e 22, feitos), o painel e a classificação das revisões, os limites do formato, o schema e os arquivos de referência do Prompt 31 e a recuperação do JSON pelo PDF e pelo EPUB.
- Confirmar o que o Prompt 50 registrou sobre campos opcionais na extensão publicada. Apresentar o formato do campo e aguardar aprovação.

## 2. Campo
- Nome em inglês (por exemplo, `reviewLog`), em cada lição: lista de registros com a data, o resultado da lição ("Lembrei" ou "Preciso rever"), a etapa antes e depois e a contagem de "Entendi" e "Revisar" daquela revisão.
- Opcional: Cadernos sem o campo abrem como antes. Limite de registros por lição (proposta: 100, os mais antigos saem), escrito no formato.
- Escrito só ao concluir a revisão da lição. A edição, a lição nova e o Gerenciar não escrevem.
- Sem dado da pessoa além do que o Caderno já tem: nada de horário exato nem de tempo gasto.

## 3. Funções puras
- Registrar uma revisão (devolve um Caderno novo, sem mexer na versão do conteúdo, que sobe só no download).
- Ler o histórico de uma lição e do Caderno.
- Atualizar o schema do Prompt 31 e acrescentar um arquivo de referência com o campo (sem regravar os antigos).

## 4. PDF, EPUB e recuperação
- O histórico viaja na cópia embutida, sem nada visível neste prompt.
- Recuperação parcial pelas lições visíveis: o histórico não volta; registrar isso na lista do que não pôde ser recuperado.

## 5. Documentação e testes
- Formato do Caderno e arquitetura (três idiomas). CHANGELOG com a versão nova. Marcar no plano.
- Testes: registro ao concluir, nada registrado em edição e Gerenciar, limite, Caderno sem o campo, ida e volta JSON → PDF/EPUB → reabrir, recuperação sem o histórico, schema e validador concordando, arquivo antigo de referência ainda abrindo.

## Validação
`npm run check`. Revisar uma lição no navegador, baixar, reabrir no site e na extensão e conferir o histórico no JSON.

## Git
- Branch: `feat/historico-revisoes`.
- Commit: `feat: record review history in notebook lessons`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Formato do campo, onde é escrito, limite, efeito na extensão, testes e limitações.
```
