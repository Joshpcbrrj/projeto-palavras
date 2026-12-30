# PROMPT 11f — Reconhecimento musical no aparelho: pesquisa

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Só pesquisa e relatório: nenhum código entra no app.

## Objetivo

Saber, com medidas, o que o navegador consegue sugerir a partir da gravação da pessoa, sem serviço externo, e decidir o que vale um prompt próprio.

## Pré-condições e dependências

Depende do Prompt 11e. A marcação manual e a prática já funcionam, e nada delas espera por este resultado.

## Decisões

Valem 37, 54 e 114.

## Requisitos

- Avaliar separadamente, porque a dificuldade é diferente: andamento e pulsação; compasso; alinhar uma cifra pronta à gravação; sugerir acordes; mudanças de seção; notas e instrumentos.
- **Decidido:** tudo roda no aparelho. O áudio não é enviado.
- **Decidido:** o que for reconhecido é sugestão. A pessoa confirma ou corrige antes de ir para o Caderno.
- Para cada candidata: licença do código, do modelo e dos dados de treino; tamanho baixado; tempo e memória no computador e no perfil de celular; erro medido.
- Antes de medir, o plano fixa os exemplos (gravações próprias ou de domínio público), a medida principal e o mínimo para aprovar. Resultado inconclusivo conta como não aprovado.

## Testes e aceite

- Relatório em `prompts/planejamento/saidas/`, com fontes, datas, medidas e falhas.
- Uma recomendação por função: fazer, adiar ou descartar. O dono decide, e o que for aprovado ganha prompt próprio.
- `npm run check` passa, e nenhum arquivo publicado muda.

## Rastreabilidade

ID novo da Decisão 114. Critério da revisão de qualidade (Decisão 94): aprovação e rejeição com o critério fixado antes.

## Encerramento

Branch `docs/music-recognition-research`; commit `docs: evaluate on-device music recognition`. Depois do merge, o próximo da fila.
