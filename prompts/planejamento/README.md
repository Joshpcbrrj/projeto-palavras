# Planejamento

O projeto avança em etapas pequenas (Decisão 48): implementar uma etapa, mesclar, rodar o [ciclo 05](05-ciclo-validar-e-replanejar.md) e só então detalhar as próximas. O ciclo valida o resultado, registra o que se aprendeu no [PLANO-EVOLUCAO](../../docs/plans/PLANO-EVOLUCAO.md) e ajusta os próximos prompts. Os marcos de cada ciclo estão nele.

- **Detalhadas:** só as próximas etapas. O resto fica como horizonte, sem prompt pronto.
- **Decisões:** são do dono do projeto. Uma ideia só vira requisito depois de registrada em [DECISOES](../../DECISOES.md).
- **Auditoria:** o [roteiro](auditoria/README.md) é independente da fila.
- **Método com Claude e Codex:** [regras da Decisão 96](otimizacao-desenvolvimento-ia.md).

## Pastas

- [contexto/](contexto/): a [identidade visual](contexto/04-identidade-visual.md), para o Prompt 28, e a [matriz da auditoria técnica](contexto/auditoria-tecnica-2026-12-18.md), usada ao reescrever cada prompt. Não são prompts nem requisitos aprovados.
- [saidas/](saidas/README.md): análises e demos que um prompt aberto ainda usa. Cada uma sai quando o último prompt que a usa termina (Decisão 126).

## Fontes e confiabilidade

**Ordem de autoridade** (orientação, não dispensa conferir):

1. Código da `main` local: o estado real. O site publicado e o GitHub podem estar atrás.
2. `CLAUDE.md` e `DECISOES.md`: regras e decisões aprovadas.
3. `prompts/README.md` e a fila: ordem e histórico do trabalho planejado.
4. `PLANO-*.md` e `docs/`: planos e documentação técnica, que podem estar desatualizados.
5. `contexto/` e o Notion: visão e propostas, nunca requisito sem decisão registrada.
6. Guias de método: como conduzir o trabalho, não o que o app faz.

Quando duas fontes divergirem: citar as duas, dizer qual é mais recente, explicar o impacto e levar ao dono do projeto se houver decisão em jogo. Não escolher uma sem dizer.

**Notion do dono do projeto.** Um link não prova acesso: confirmar que o conteúdo abriu; se não abrir, registrar a limitação e não deduzir o conteúdo. O documento de identidade visual em `contexto/` é uma cópia de 07/12/2026. As decisões sobre as ideias do Notion estão em `DECISOES.md`.

- Plano de Desenvolvimento — SkillHNotes, hoje na página "Caminho: fila, etapas e planos futuros" (a página antiga foi apagada): https://app.notion.com/p/435345e2044381db8bb6dd0d29d3fad5

**Guias de método** (usados no ciclo 05): o livro de estudo sobre trabalho com IA, no Notion, em 12 temas. Ele substitui os guias anteriores.

- Página inicial, com a trilha de estudo: https://app.notion.com/p/435345e2044381c68a29cf07cb58a945
- Tema 2. Anatomia de um bom pedido: https://app.notion.com/p/449345e204438114aa87edebe8765760
- Tema 4. Contexto: o que dar e o que deixar fora: https://app.notion.com/p/449345e204438154b618c681afb2e3d2
- Tema 6. Planejar antes de executar: https://app.notion.com/p/449345e2044381728806c2a88f111355
- Tema 7. Dividir tarefas e retomar sessões: https://app.notion.com/p/449345e204438166b641fafc8d81f4c4
- Tema 9. Verificar, testar e revisar: https://app.notion.com/p/449345e20443813eabd2c380c5d3c7f3

**Situação por categoria**: Funcional (visto funcionando) / Implementada, não validada (só lida no código) / Parcial / Só interface / Só documentada / Planejada / Obsoleta / Não determinada (dizer por quê).

Os relatórios da rodada que criou a visão (planejamentos 01 a 04) estão na [versão de 02/01/2027](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/README.md).
