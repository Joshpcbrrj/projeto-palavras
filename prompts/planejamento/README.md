# Planejamento da nova visão (SkillHNotes)

A [rodada OT](otimizacao-ambiente-desenvolvimento.md), entre o 3a (feito) e o 3b (Decisão 104), terminou com o [relatório de encerramento](saidas/ot-07-encerramento.md).

**Marcos da Decisão 94.** Retomar o ciclo após a parte 2b mesclada, depois da [estabilização](../estabilizacao/README.md). Após 6 revisar navegação e acessibilidade. Após 9 preparar o contrato Markdown do 10. Após 10 encaminhar obrigatoriamente a comparação por linhas antes do 11. Após 13 seguir para 13a. Após 13a preparar o Bloco C, inclusive 19–21 e 24. Após 41 preparar o núcleo de aprendizagem (50 a 55, 66 e 70), e após 70, o Bloco F. Após 49 revisar viabilidade, licenças e contratos antes de 13b, e após 13d preparar o resto do Bloco G. Usar a [matriz individual](contexto/auditoria-tecnica-2026-12-18.md) na reescrita de cada bloco. Conferir mapas e achados em 29, contratos em 31 e pendências antes do lançamento. Atualizar o diário e conferir os resumos do Notion após os merges.

O [roteiro de auditoria](auditoria/README.md) é independente da fila. Conferir o [contrato e o quadro de decisões](../CONTRATO.md) antes de cada parte. Conforme a Decisão 79, a sequência é E13 2/2 → merge → 05 → Prompt 1 → merge → 05 → Prompt 2 → merge → 05 → Prompt 4.

Rodada de planejamento que vem **antes do Prompt 14 (feito)**. Ela leva a visão do Notion (cadernos com modalidades, editor, imagens, música, identidade visual) para dentro do projeto sem quebrar o que já funciona e sem reescrever a fila inteira de uma vez.

## Como a rodada funciona: desenvolvimento iterativo (Decisão 48)

```
01 Auditoria e diagnóstico ─┐
02 Visão e decisões ────────┤ planejar a visão geral
03 Arquitetura e princípios ┘ definir arquitetura e princípios
04 Primeiras etapas ──────── organizar só as próximas 2 ou 3 etapas (prompts E01, E02…)
   ↓
E01 (implementação pequena) → 05 Ciclo: validar e replanejar → E02 → 05 → E03 → …
```

- O plano detalha **só as próximas etapas**. O restante fica no `PLANO-EVOLUCAO.md` como horizonte, sem prompt pronto.
- Depois de cada etapa implementada, o prompt [05](05-ciclo-validar-e-replanejar.md) valida o resultado, registra o que se aprendeu e ajusta as próximas etapas. É o único prompt que se repete.
- A fila existente (em `prompts/abertos/`, Prompts 14 a 73 depois da renumeração da Decisão 81) continua válida. Cada prompt antigo é conferido contra o plano no ciclo 05 que vem logo antes dele, e não todos de uma vez.

## Ordem

- [x] [01 — Auditoria e diagnóstico (só leitura)](https://github.com/Joshpcbrrj/projeto-palavras/blob/6dd2c881285167c6b5422c569ccbdf30f3bfd561/prompts/planejamento/01-auditoria-e-diagnostico.md)
- [x] [02 — Visão e decisões do dono do projeto](https://github.com/Joshpcbrrj/projeto-palavras/blob/6dd2c881285167c6b5422c569ccbdf30f3bfd561/prompts/planejamento/02-visao-e-decisoes.md)
- [x] [03 — Arquitetura e princípios](https://github.com/Joshpcbrrj/projeto-palavras/blob/f4e961e4222408fe5cece390c354368ba789cb9c/prompts/planejamento/03-arquitetura-e-principios.md)
- [x] [04 — Primeiras etapas: escrever os prompts E01 a E03](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/planejamento/04-primeiras-etapas.md)
- [ ] [05 — Ciclo: validar e replanejar](05-ciclo-validar-e-replanejar.md) (depois de cada etapa; ciclo da E01 feito em 11/12/2026, registrado no "Diário de aprendizado" do `PLANO-EVOLUCAO.md`)

Para executar: abrir uma **sessão nova** do Claude Code na raiz do repositório e pedir `Execute o prompt prompts/planejamento/NN-nome.md`. Uma sessão por prompt. Cada prompt lê os arquivos que precisa e grava o resultado em [saidas/](saidas/), para que o próximo não dependa do histórico da conversa.

## Pastas

- [contexto/](contexto/): os documentos da visão vindos do Notion (02 visão, 03 ideias, 04 identidade visual) e o levantamento [CONFLITOS-E-SOBREPOSICOES.md](contexto/CONFLITOS-E-SOBREPOSICOES.md). **Não são prompts e não são requisitos aprovados.** Em [contexto/originais/](contexto/originais/) ficam os prompts 00, 01 e 05 do Notion, como foram escritos, para consulta; os prompts 01 a 04 desta rodada, já executados e apagados (Decisão 103), os substituíram.
- [saidas/](saidas/): o relatório de cada etapa (`01-diagnostico.md`, `02-decisoes.md`…). Cada etapa lê as anteriores.

## Fontes e confiabilidade

Os prompts desta rodada citam as fontes abaixo por nome; os endereços ficam só aqui.

**Ordem de autoridade** (orientação, não dispensa conferir):

1. Código da `main` local: o estado real. O site publicado e o GitHub podem estar atrás.
2. `CLAUDE.md` e `DECISOES.md`: regras e decisões aprovadas.
3. `prompts/README.md` e a fila: ordem e histórico do trabalho planejado.
4. `PLANO-*.md` e `docs/`: planos e documentação técnica, que podem estar desatualizados.
5. `contexto/` e o Notion: visão e propostas, nunca requisito sem decisão registrada.
6. Guias de método: como conduzir o trabalho, não o que o app faz.

Quando duas fontes divergirem: citar as duas, dizer qual é mais recente, explicar o impacto e levar ao dono do projeto se houver decisão em jogo. Não escolher uma sem dizer.

**Notion do dono do projeto.** Um link não prova acesso: confirmar que o conteúdo abriu; se não abrir, registrar a limitação e não deduzir o conteúdo. Os documentos de `contexto/` são uma cópia de 07/12/2026, e a página de novas ideias tem uma cópia de 10/12/2026 em `contexto/05-novas-ideias-notion.md`; a página viva pode ter mudado. As decisões sobre essas ideias estão em `saidas/02-decisoes.md`.

- Plano de Desenvolvimento — SkillHNotes, hoje na página "Caminho: fila, etapas e planos futuros" (a página antiga foi apagada): https://app.notion.com/p/435345e2044381db8bb6dd0d29d3fad5
- SkillHNotes — Novas ideias para avaliação e expansão: https://app.notion.com/p/SkillhNotes-Novas-ideias-para-avalia-o-e-expans-o-42f345e20443801498b7c67ed34af6a0
- Referências novas para o README: https://app.notion.com/p/Referencias-novas-para-o-texto-readme-42e345e20443804781e7c8cfea17945a

**Guias de método** (usados no 01, passo 6, no 04 e no 05):

- Metodologia de Desenvolvimento de Software Assistido por Agentes de IA (as sete fases): https://app.notion.com/p/Metodologia-de-Desenvolvimento-de-Software-Assistido-por-Agentes-de-IA-42f345e204438065ba01fdc7cac5d8dd
- Manual prático — Como conduzir um projeto real com agentes de programação: https://app.notion.com/p/Manual-pr-tico-Como-conduzir-um-projeto-real-com-agentes-de-programa-o-42f345e20443805b8d50c3dc9813740e
- Guia de Padrões para Bons Prompts e Engenharia de Contexto em Agentes de Programação: https://app.notion.com/p/Guia-de-Padr-es-para-Bons-Prompts-e-Engenharia-de-Contexto-em-Agentes-de-Programa-o-42f345e204438055b6e9fb9de9719443

**Pacote de auditoria geral (Prompts 0 a 7, 12 (feitos)/2026).** Escrito pelo dono do projeto fora do repositório. Os critérios dele foram incorporados aos prompts 01 a 05 desta pasta, dentro da Decisão 48: a fila é conferida por faixa e por ciclo, não reescrita de uma vez. As instruções do pacote para atualizar o Notion e abrir PR ficam no ciclo 05, com autorização própria.

**Situação por categoria** (a mesma em todos os relatórios): Funcional (visto funcionando) / Implementada, não validada (só lida no código) / Parcial / Só interface / Só documentada / Planejada / Obsoleta / Não determinada (dizer por quê).

## Contrato desta rodada

Vale o [contrato de execução](../CONTRATO.md), com estas diferenças:

1. **Prompts 1 a 5 (feitos) não mexem em código.** Só escrevem os arquivos que cada prompt lista (relatórios, `DECISOES.md`, `PLANO-EVOLUCAO.md`, prompts em `prompts/`, `CLAUDE.md` quando uma decisão mudar uma regra). Nada em `js/`, `css/`, `index.html`, `sw.js` além da versão.
2. **PRs:** 01 e 02 saem juntos num PR (`docs/planejamento-diagnostico-e-decisoes`); 03 e 04 juntos em outro (`docs/planejamento-arquitetura-e-etapas`); cada ciclo 05 é um PR pequeno próprio. Todo PR sobe o terceiro número da versão, como pede o `CLAUDE.md`. Não fazer push sem autorização.
3. **Decisões são do dono do projeto.** Uma ideia dos documentos de contexto só vira requisito depois de registrada em `DECISOES.md`. Enquanto isso, valem as regras atuais do `CLAUDE.md`.
4. **Prompts novos de implementação** se chamam `prompts/E01-nome.md`, `prompts/E02-nome.md`…, no mesmo formato dos prompts da fila (título, caixa "Feito", bloco `txt` com Escopo, Contexto, Tarefa, Levantamento, Validação, Git e Relatório final). A posição deles na lista "Ordem" do [README da fila](../README.md) é a ordem de execução.

## Ferramentas instaladas e quando usar

| Ferramenta                                                                 | Onde             | Como                                                                                                                                                                  |
| -------------------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/cartographer:map --readonly`                                             | 01               | Grafo de dependências e diagramas Mermaid, sem subagentes e sem custo extra. O `--readonly` grava em `~/.cartographer/`, fora do repositório.                         |
| `/cartographer:audit`                                                      | Não nesta rodada | É revisão de código cara, com vários subagentes. Fica para o Prompt 29, com aprovação.                                                                                |
| Subagentes `Explore` em paralelo                                           | 01, 05           | Ler os prompts 14–89 em três faixas (14–45, 46–63, 64–89) e devolver só uma tabela, sem lotar o contexto.                                                             |
| Navegador do app (painel Browser)                                          | 01, 03, 05       | Abrir o site publicado (`https://joshpcbrrj.github.io/projeto-palavras/`) e o `npm run dev` para comparar com o código e tirar capturas.                              |
| Skill `frontend-design`                                                    | 03               | Direção visual a partir de `contexto/04-identidade-visual.md`, sem criar arquivos de estilo.                                                                          |
| Skill `superpowers:brainstorming`                                          | 02               | Pode conduzir as perguntas (uma por vez), mas o resultado vai para `saidas/02-decisoes.md` e `DECISOES.md`, **não** para `docs/superpowers/`, e sem commit na `main`. |
| Skills `superpowers:writing-plans` e `superpowers:test-driven-development` | Prompts E01…     | Na implementação de cada etapa, como em qualquer prompt da fila. O plano de cada etapa segue o formato do contrato da fila, não o `docs/superpowers/plans/`.          |
| `superpowers:verification-before-completion`                               | 05 e E01…        | Antes de dizer que uma etapa está pronta: `npm run check` e a conferência no navegador.                                                                               |

Sugestão de modelo: Opus nos prompts 02, 03 e 04, que pedem julgamento; os subagentes `Explore` podem usar um modelo mais barato.
