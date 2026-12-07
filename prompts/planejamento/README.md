# Planejamento da nova visão (SkillHNotes)

Rodada de planejamento que vem **antes do Prompt 14**. Ela leva a visão do Notion (cadernos com modalidades, editor, imagens, música, identidade visual) para dentro do projeto sem quebrar o que já funciona e sem reescrever a fila inteira de uma vez.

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
- A fila existente (14 a 89) continua válida. Cada prompt antigo é conferido contra o plano no ciclo 05 que vem logo antes dele, e não todos de uma vez.

## Ordem

- [ ] [01 — Auditoria e diagnóstico (só leitura)](01-auditoria-e-diagnostico.md)
- [ ] [02 — Visão e decisões do dono do projeto](02-visao-e-decisoes.md)
- [ ] [03 — Arquitetura e princípios](03-arquitetura-e-principios.md)
- [ ] [04 — Primeiras etapas: escrever os prompts E01 a E03](04-primeiras-etapas.md)
- [ ] [05 — Ciclo: validar e replanejar](05-ciclo-validar-e-replanejar.md) (depois de cada etapa)

Para executar: abrir uma **sessão nova** do Claude Code na raiz do repositório e pedir `Execute o prompt prompts/planejamento/NN-nome.md`. Uma sessão por prompt. Cada prompt lê os arquivos que precisa e grava o resultado em [saidas/](saidas/), para que o próximo não dependa do histórico da conversa.

## Pastas

- [contexto/](contexto/): os documentos da visão vindos do Notion (02 visão, 03 ideias, 04 identidade visual) e o levantamento [CONFLITOS-E-SOBREPOSICOES.md](contexto/CONFLITOS-E-SOBREPOSICOES.md). **Não são prompts e não são requisitos aprovados.** Em [contexto/originais/](contexto/originais/) ficam os prompts 00, 01 e 05 do Notion, como foram escritos, para consulta; os prompts 01 a 04 desta pasta os substituem.
- [saidas/](saidas/): o relatório de cada etapa (`01-diagnostico.md`, `02-decisoes.md`…). Cada etapa lê as anteriores.

## Contrato desta rodada

Vale o [contrato de execução](../README.md#contrato-de-execução-vale-para-todos-os-prompts) da fila, com estas diferenças:

1. **Prompts 01 a 05 não mexem em código.** Só escrevem os arquivos que cada prompt lista (relatórios, `DECISOES.md`, `PLANO-EVOLUCAO.md`, prompts em `prompts/`, `CLAUDE.md` quando uma decisão mudar uma regra). Nada em `js/`, `css/`, `index.html`, `sw.js` além da versão.
2. **PRs:** 01 e 02 saem juntos num PR (`docs/planejamento-diagnostico-e-decisoes`); 03 e 04 juntos em outro (`docs/planejamento-arquitetura-e-etapas`); cada ciclo 05 é um PR pequeno próprio. Todo PR sobe o terceiro número da versão, como pede o `CLAUDE.md`. Não fazer push sem autorização.
3. **Decisões são do dono do projeto.** Uma ideia dos documentos de contexto só vira requisito depois de registrada em `DECISOES.md`. Enquanto isso, valem as regras atuais do `CLAUDE.md`.
4. **Prompts novos de implementação** se chamam `prompts/E01-nome.md`, `prompts/E02-nome.md`…, no mesmo formato dos prompts da fila (título, caixa "Feito", bloco `txt` com Escopo, Contexto, Tarefa, Levantamento, Validação, Git e Relatório final). A posição deles na lista "Ordem" do [README da fila](../README.md) é a ordem de execução.

## Ferramentas instaladas e quando usar

| Ferramenta                                                                 | Onde             | Como                                                                                                                                                                  |
| -------------------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/cartographer:map --readonly`                                             | 01               | Grafo de dependências e diagramas Mermaid, sem subagentes e sem custo extra. O `--readonly` grava em `~/.cartographer/`, fora do repositório.                         |
| `/cartographer:audit`                                                      | Não nesta rodada | É revisão de código cara, com vários subagentes. Fica para o Prompt 44, com aprovação.                                                                                |
| Subagentes `Explore` em paralelo                                           | 01, 05           | Ler os prompts 14–89 em três faixas (14–45, 46–63, 64–89) e devolver só uma tabela, sem lotar o contexto.                                                             |
| Navegador do app (painel Browser)                                          | 01, 03, 05       | Abrir o site publicado (`https://joshpcbrrj.github.io/projeto-palavras/`) e o `npm run dev` para comparar com o código e tirar capturas.                              |
| Skill `frontend-design`                                                    | 03               | Direção visual a partir de `contexto/04-identidade-visual.md`, sem criar arquivos de estilo.                                                                          |
| Skill `superpowers:brainstorming`                                          | 02               | Pode conduzir as perguntas (uma por vez), mas o resultado vai para `saidas/02-decisoes.md` e `DECISOES.md`, **não** para `docs/superpowers/`, e sem commit na `main`. |
| Skills `superpowers:writing-plans` e `superpowers:test-driven-development` | Prompts E01…     | Na implementação de cada etapa, como em qualquer prompt da fila. O plano de cada etapa segue o formato do contrato da fila, não o `docs/superpowers/plans/`.          |
| `superpowers:verification-before-completion`                               | 05 e E01…        | Antes de dizer que uma etapa está pronta: `npm run check` e a conferência no navegador.                                                                               |

Sugestão de modelo: Opus nos prompts 02, 03 e 04, que pedem julgamento; os subagentes `Explore` podem usar um modelo mais barato.
