# PROMPT 54 — Prova de conceito do FSRS (isolada)

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Prova e relatório, sem tocar no app.

## Objetivo

Saber, com critérios escritos antes, se o FSRS reduz as revisões sem piorar a lembrança, comparado com a escada atual.

## Estado atual

A escada `REVIEW_STEPS` é de 1, 3, 7, 14, 30 e 60 dias: "Lembrei" avança e "Preciso rever" volta para 1 dia. O FSRS ajusta os intervalos pela lembrança. A prova usa dados sintéticos, por isso não precisa do histórico do Prompt 52.

## Pré-condições e dependências

Depende do Prompt 14, quando adiantado na segunda trilha (Decisão 102h): um por vez, em cópia de trabalho própria, com plano, PR e aprovação próprios. Na posição normal da fila, vem depois do 53.

## Decisões

Valem 33 (A5), 53, 100(c, f) e 102(h, m). Abertas, aprovadas pelo dono **antes** de rodar a simulação:

- os critérios. Proposta: com a mesma retenção-alvo de 90%, pelo menos 20% menos revisões em 180 dias; nenhum intervalo acima de 365 dias; atrasos longos com resultado razoável; explicação em uma frase;
- os perfis de memória, os atrasos e as sementes;
- a unidade simulada: conteúdo, item ou as duas.

## Escopo e exclusões

**Entra:** o script, os dados sintéticos, a comparação e o relatório.

**Fica para o 55:** integrar ou encerrar. **Fora:** dados reais de qualquer pessoa, tela e formato.

## Requisitos

- **Decidido (A5):** só duas notas, "Lembrei" e "Preciso rever".
- **Decidido (102h):** só dados sintéticos, gerados com sementes fixas, para o resultado se repetir.
- **Decidido:** conferir na fonte oficial, com data, a versão do algoritmo e o `ts-fsrs` (licença, tamanho, módulo ES e uso pela CDN com a CSP), e comparar com uma implementação própria das fórmulas.
- **Decidido:** a simulação não usa o próprio modelo do FSRS como única verdade sobre a memória. Pelo menos um perfil segue outra curva, para não favorecer o algoritmo.
- **Decidido:** a suíte termina em cerca de um minuto, salvo se o plano justificar mais.
- **Parar e perguntar:** resultado perto do limite ou que muda com a semente; critério que precise mudar depois de rodar.

## Contratos e fluxos

O script fica em `scripts/poc-fsrs/`, fora do app, de `APP_FILES` e da cobertura, com a exclusão explícita. A entrada é o perfil, a semente e a regra de atraso; a saída é a tabela das medidas.

## Testes e aceite

- Vetores de referência oficiais conferem com a implementação usada.
- A escada da simulação dá as mesmas datas de `computeNextReview`.
- Duas execuções com a mesma semente dão o mesmo resultado.
- Medidas em 30, 90 e 180 dias: revisões, retenção estimada, maior intervalo, efeito de atrasos e de "Preciso rever" seguidos, com a variação entre sementes.
- **Aceite:** o relatório aplica os critérios como foram escritos, e o dono escolhe entre os caminhos A e B do 55.

## Documentação

O relatório em `prompts/planejamento/saidas/`: método, perfis, resultados, limites da simulação, recomendação e a escolha entre a biblioteca e a implementação própria. CHANGELOG em "Não lançado". A decisão do dono vai ao DECISOES.

## Rastreabilidade

ID 54 da matriz. Critério da revisão de qualidade (Decisão 94): massa sintética e limiar definidos antes, com o caminho de rejeição preservado. Se aprovado, o FSRS é um modo de revisão ao lado da escada e do intervalo fixo (53).

## Encerramento

Branch `docs/fsrs-proof`; commit `docs: compare the review ladder with FSRS in simulation`. Depois do merge, o próximo da fila principal; no lugar normal, o Prompt 55.
