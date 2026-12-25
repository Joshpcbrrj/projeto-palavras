# Auditoria de continuidade do SkillHNotes

Abra a raiz do projeto no Codex ou no Claude e envie este comando.

```text
Execute o prompt prompts/planejamento/auditoria/00-auditoria-mestre.md
```

O [prompt mestre](00-auditoria-mestre.md) orienta uma fase por vez. Cada sessão termina com o comando da próxima. Para interromper e continuar, use o último resumo de continuidade. Sem acesso ao resumo, informe onde ele está ou cole a parte relevante na sessão seguinte.

1. [Reconstruir a continuidade](01-contexto-e-continuidade.md)
2. [Auditar o produto e a arquitetura](02-auditoria-tecnica.md)
3. [Revisar a fila e as propostas](03-prompts-e-propostas.md)
4. [Decidir o rumo e preparar a retomada](04-direcao-estrategica.md)

Use o [modelo de relatório](modelo-relatorio.md). Na próxima vez que o roteiro for usado, incorpore antes as três ideias da [Decisão 100(h)](../../../DECISOES.md#decisões-em-vigor-por-tema): o estado de cada prompt (não iniciado, em elaboração, em revisão, aprovado, parcialmente executado, concluído, bloqueado, substituído ou indeterminado), a criticidade com justificativa e um revisor independente na validação final, em outra sessão, sem as conclusões do autor, e só com a autorização para delegar revisões. O roteiro é reutilizável e independente da [fila de implementação](../../README.md). Não marque “Feito”, não mova estes arquivos e não substitua a auditoria histórica ou o ciclo 05.

O registro opcional `.git/info/skillhnotes/contexto.md` pertence à cópia local e não acompanha o clone. Guarde links privados e referências a sessões somente ali. Em outra máquina, verifique as fontes disponíveis antes de tirar conclusões.
