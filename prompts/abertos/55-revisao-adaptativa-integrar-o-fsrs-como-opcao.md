# PROMPT 55 — Revisão adaptativa: integrar o FSRS como opção ou encerrar

- [ ] Feito

Segue o [contrato](../CONTRATO.md). O caminho é o que o dono escolheu com o relatório do 54.

## Objetivo

Quem quiser deixa o app ajustar os intervalos pela própria lembrança, sem perder a escada, o intervalo fixo nem o Caderno sem revisão.

## Estado atual

O modo de revisão está em `js/study/review-mode.js` (`escada`, `intervalo` e `nenhum`), por Caderno e, desde o Prompt 7, por conteúdo. O histórico vem do 52, e o estado de agendamento de cada item está no contrato do 31. A fila (4b), o calendário (4) e, depois, a agenda e o `.ics` das extensões leem só a próxima data.

## Pré-condições e dependências

Depende dos Prompts 7, 31, 51, 52, 53 e 54, com a decisão do dono sobre o relatório registrada. No caminho A, demo aprovada da escolha do modo.

## Decisões

Valem 13, 23, 33 (A5 e A8), 53, 75, 97 e 100(c, l, p). Abertas, para o quadro do caminho A:

- biblioteca com versão fixa e hash ou implementação própria, conforme o 54;
- os nomes dos parâmetros do FSRS, que ficaram fora do contrato do 31;
- o texto de uma frase que explica o modo.

## Caminho A — aprovado

### Requisitos

- **Decidido (53):** o FSRS é mais um valor do modo de revisão, e não uma opção à parte. A escada continua o padrão, e sem o campo vale a escada.
- **Decidido (100l):** os parâmetros do FSRS (estabilidade e dificuldade) entram em campo opcional novo.
- **Decidido:** trocar para o modo adaptativo começa pelo histórico. Sem histórico, começa do estado inicial, sem inventar revisões. Voltar à escada mantém a próxima data e retoma a etapa mais próxima.
- **Decidido:** a pessoa vê sempre a próxima data, nunca os números internos.
- **Decidido:** recordação e conteúdo com o modo "nenhum" continuam fora da revisão.
- **Decidido (100p):** palavra firme, nos distratores do 18b, continua saindo de uma regra única. Propor no plano a do modo adaptativo.
- **Parar e perguntar:** mudança incompatível; efeito em datas de Cadernos que não escolheram o modo.

### Contratos e fluxos

- O arquivo com o modo novo, aberto numa versão que não o conhece, é recusado com a orientação de atualizar ou abre sem perder o campo. O plano prova qual.
- O estado viaja no `.shn` e no JSON. PDF e EPUB levam só o conteúdo (97e).
- Fila, calendário e estatísticas funcionam sem conhecer o algoritmo.

### Testes e aceite

- Vetores oficiais; troca nos dois sentidos; com e sem histórico; atraso longo; "Preciso rever" seguido; virada de dia e de ano.
- Modo por Caderno e por conteúdo; os três modos atuais com as mesmas datas de antes.
- Ida e volta do `.shn` e do JSON; schema e arquivo de referência novos.
- **Ponta a ponta com axe:** escolher o modo, revisar com o relógio do teste, baixar, reabrir e voltar à escada.
- **Aceite:** um Caderno que não escolheu o modo tem as mesmas datas, dia a dia.
- **Pendência registrada no Prompt 49:** agenda, `.ics` e abertura na extensão publicada.

### Privacidade e acessibilidade

Tudo calculado no aparelho. Escolha com rótulo e explicação curta, mudança de data anunciada, 320 px, 8 idiomas.

## Caminho B — recusado

Registrar o encerramento no PLANO-APRENDIZAGEM, no DECISOES e na documentação técnica, com o motivo e o link do relatório. O histórico do 52 continua servindo às estatísticas, e os prompts seguintes seguem com a escada (100c). Só documentação, em "Não lançado".

## Documentação

No caminho A: os formatos, o schema, a página do [modo de revisão](../../docs/funcionalidades/review-mode.md) ou o destino dela depois do 34, a arquitetura, o guia de uso (fonte), a regra da escada nas instruções e o CHANGELOG.

## Rastreabilidade

ID 55 da matriz. Critério da revisão de qualidade (Decisão 94): condicionado ao 54, com as regras fixas e o Caderno sem revisão como opções independentes. Incorporado: o ajuste da Decisão 53.

## Encerramento

Branch `feat/adaptive-review` ou `docs/close-fsrs`; commit `feat: add adaptive review as a review mode` ou `docs: close the FSRS evaluation`. Depois do merge, o Prompt 66.
