# PROMPT 54 — Prova de conceito do FSRS (isolada)

**Critério da revisão de qualidade (Decisão 94)** — Definir massa de dados sintética e limiar para aprovar FSRS. Preservar caminho de rejeição.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Se aprovado, o FSRS vira um modo de revisão do Caderno, ao lado da escada e do intervalo fixo (Decisão 53). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: prova isolada e relatório, sem tocar no app. Fica para depois: integração ou encerramento (Prompt 55).

Contexto: Projeto SkillHNotes. Decisão A5. O Caderno usa a escada 1, 3, 7, 14, 30 e 60 dias, por lição: "Lembrei" avança a etapa e "Preciso rever" volta para 1 dia. O FSRS ajusta os intervalos pelo histórico de lembrança. Desde o Prompt 52 existe o histórico de revisões por lição. A decisão (A5) é usar só duas notas, para manter os termos da revisão.

Tarefa: Comparar a escada atual com o FSRS em simulação, com critérios escritos antes, e entregar um relatório para a decisão do dono do projeto.

## 1. Levantamento e critérios (antes de rodar)
- Conferir a versão atual do algoritmo, a biblioteca `ts-fsrs` (licença, tamanho, módulo ES, uso pela CDN com a CSP) e o tamanho de uma implementação própria das fórmulas.
- Escrever os critérios de aprovação antes da simulação e aguardar aprovação. Proposta: com a mesma retenção-alvo (90%), pelo menos 20% menos revisões em 180 dias; nenhum intervalo maior que 365 dias; comportamento razoável com atrasos longos; explicação possível em uma frase no guia de uso.

## 2. Simulação (scripts/poc-fsrs/, fora do app)
- Script em Node que simula pessoas com perfis de memória definidos (esquece rápido, médio, devagar) e aplica a escada e o FSRS no nível da lição, com as duas notas. Opcional: o mesmo no nível do item, com "Entendi" e "Revisar".
- Se o dono do projeto quiser, usar o histórico de Cadernos reais dele, só no computador dele: nada de dado real entra no repositório.
- Medir: revisões por lição em 30, 90 e 180 dias, retenção estimada, maior intervalo, efeito de atrasos e de "Preciso rever" seguidos.

## 3. Relatório
- docs/en/research/fsrs-poc.md (só em inglês, como pesquisa): método, perfis, resultados, gráficos, limites da simulação, recomendação e a escolha entre a biblioteca e a implementação própria.
- Parar e apresentar ao dono do projeto. A decisão dele define o caminho do Prompt 55.

## Validação
`npm run check` (o script fica fora do app e da cobertura, com a pasta excluída de forma explícita).

## Git
- Branch: `poc/fsrs`.
- Commit: `docs: compare the review ladder with FSRS in simulation`.
- Abrir PR contra a main, com a versão nova (só documentação: sobe o último número). Não fazer push sem autorização.

## Relatório final
Critérios, resultados, recomendação e a decisão do dono do projeto.
```
