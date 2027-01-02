# Desenvolvimento com Claude e Codex no SkillHNotes

Regras da [Decisão 96](../../DECISOES.md) que continuam valendo para manter as instruções, os prompts e as ferramentas. As etapas que as criaram (Estabilizações 12 a 14) estão concluídas; o plano e as medidas estão na [versão de 02/01/2027](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/otimizacao-desenvolvimento-ia.md).

## Leitura

Cada regra tem uma fonte só, e cada tarefa lê só o que se aplica a ela: [fontes normativas e caminhos de leitura](../../docs/desenvolvimento/fontes-normativas.md). Os gatilhos ficam no núcleo obrigatório (`CLAUDE.md` = `AGENTS.md`). A navegação por Markdown basta, sem ferramentas auxiliares (Decisão 99).

### Modelo comum e revisão individual

Um prompt inclui ID, título, Feito, objetivo, estado, pré-condições, decisões, dependências, leitura específica, escopo, exclusões, partes aprovadas, requisitos, contratos, fluxos, alternativas, cancelamento, privacidade, acessibilidade, aceite, testes, documentação, rastreabilidade, pendências, retomada e encerramento. Ajustar as seções à tarefa, sem repetir o contrato, e manter as faixas flexíveis da Decisão 94 e as divisões já aprovadas.

Para cada ID, registrar na [rastreabilidade](../../docs/desenvolvimento/rastreabilidade.md) a recomendação original, as decisões posteriores, o marco, o requisito incorporado, o teste de aceite, o estado e a evidência ou a justificativa de superação. Distinguir revisão de implementação.

## Ferramentas e limites

- Comandos explícitos de conferência, simulação e aplicação, com as diferenças mostradas antes de aplicar. Nenhum commit, tag, push ou publicação automática.
- Uma verificação nova traz um caso válido e um inválido, um diagnóstico que diz o que fazer e execução local sem rede.
- Uma ferramenta de consulta ou de agente só entra com ganho demonstrado, sem envio de dados e sem duplicar a fonte das regras.

## Controles que não se reduzem

Reduzir ou medir instruções nunca enfraquece um controle. Preservar o check, a cobertura global e por área, o patch de 100%, os testes novos, o Playwright com axe, as repetições no WebKit, o EPUBCheck e a CI. Manter privacidade, acessibilidade, autorização de push, aprovação e merge pelo dono, publicação pela `main` e a exceção de release dos Prompts 32 e 33.

Ao comparar instruções ou ferramentas, usar sessões novas, os mesmos cenários e commits, critérios fixados antes e medianas na mesma unidade. Um resultado inconclusivo fica registrado assim.
