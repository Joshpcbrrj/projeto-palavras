# PROMPT 55 — Revisão adaptativa: integrar o FSRS como opção ou encerrar

**Critério da revisão de qualidade (Decisão 94)** — Condicionar a 54 e manter regras fixas e Caderno sem revisão como opções independentes.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Integra o FSRS como modo de revisão do Caderno, sobre o campo criado na etapa E01 (Decisão 53), em vez de uma opção à parte. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: integrar só o que o Prompt 54 aprovou, ou registrar o encerramento.

Contexto: Projeto SkillHNotes. Decisão A5 e resultado do Prompt 54. A agenda da extensão (D1) e o calendário (.ics, Prompt 44) leem só a próxima data de revisão de cada lição, e por isso não dependem do algoritmo.

## Caminho A — O FSRS foi aprovado
### 1. Levantamento antes de editar
- Ler o cálculo da próxima revisão, a função única de versão, o histórico (Prompt 52), o schema (Prompt 31), os tipos (Prompt 51), a tela de revisão e o card do Caderno. Apresentar o plano e aguardar aprovação.
### 2. Formato e regra
- Campo opcional no Caderno com o algoritmo escolhido (escada ou FSRS; sem o campo, escada) e, se FSRS, o estado de cada lição (estabilidade e dificuldade), com nomes em inglês.
- Atualizar o CLAUDE.md: a escada continua a padrão; o FSRS é a única alternativa, escolhida por Caderno.
- Biblioteca com versão fixa na CDN (objeto CDN, CSP e sw.js) ou implementação própria, conforme a decisão do Prompt 54, com vetores de teste da referência oficial.
### 3. Tela
- No card do Caderno: "Como agendar as revisões" (Escada fixa ou Adaptativa), com a explicação curta. Trocar para adaptativa inicia o estado pelo histórico; voltar para a escada mantém a próxima data e retoma a etapa mais próxima.
- A pessoa vê sempre a próxima data, nunca os números internos.
### 4. Documentação e testes
- Formato do Caderno, arquitetura, guia de uso (8 idiomas), CHANGELOG com a versão nova. Marcar no plano.
- Testes: vetores oficiais, troca de algoritmo nos dois sentidos, Caderno sem histórico, atraso longo, duas notas apenas, ida e volta pelo PDF e pelo EPUB, agenda e .ics com a data nova, textos nos 8 idiomas e ponta a ponta.

## Caminho B — O FSRS não foi aprovado
- Registrar o encerramento no PLANO-APRENDIZAGEM.md e na documentação técnica, com o motivo e o link do relatório. O histórico do Prompt 52 continua servindo às estatísticas.

## Validação
`npm run check`. No caminho A, revisar um Caderno adaptativo por alguns dias simulados (relógio do teste) e um real no navegador.

## Git
- Branch: `feat/revisao-adaptativa` (caminho A) ou `docs/encerrar-fsrs` (caminho B).
- Commit: `feat: add adaptive review scheduling as a notebook option` ou `docs: close the FSRS evaluation`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Caminho seguido, formato, tela, testes e limitações.
```
