# PROMPT 49 — Validação cruzada (site e extensões) e fechamento da rodada

**Critério da revisão de qualidade (Decisão 94)** — Validar o mesmo arquivo no site e nas extensões e registrar limites de cada plataforma.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** Este prompt recebe a validação na extensão que saiu do núcleo de aprendizagem (Decisão 100c), registrada como pendência no aceite de cada um: o histórico de revisões com e sem o campo (52), o modo adaptativo, a agenda e o `.ics` com a data dele (55, se aprovado), a fila e a meta (66) e a posição salva (70). Conferir também o `.shn` nos dois sentidos e, no site, o salvar no mesmo arquivo (40a). Depois do merge vem o [Prompt 13b](13b-diagrama-xml.md). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

```txt
Escopo: validar, registrar e fechar a rodada, sem funcionalidade nova. Defeito encontrado vira PR fix/... próprio.

Contexto: Projeto SkillHNotes. docs/plans/PLANO-EXTENSOES.md, seções 5 e 11. O site e a extensão (Chrome, Edge e Firefox) estão publicados ou prontos para publicar (Prompts 42 a 48). O contrato entre eles são os arquivos: o JSON do Caderno e o do progresso.

Tarefa: Conferir, em navegadores e aparelhos reais, que o estudo passa de um lugar para outro pelos arquivos, revisar a documentação desta rodada e fechar o plano.

## 1. Validação cruzada
Executar com o dono do projeto e registrar em docs/<idioma>/manual-validation.md (aparelho, navegador, versão, passo, resultado, data):
- Caderno criado no site, revisado na extensão do Chrome e aberto na extensão do Firefox e no site instalado pelo navegador, com a versão do conteúdo subindo uma vez por download.
- Progresso salvo na extensão e continuado no site, no computador e no navegador do celular.
- Versão mais antiga aberta depois da mais nova (aviso) e arquivo de formato mais novo numa extensão antiga (mensagem para atualizar).
- Agenda e notificações com o navegador fechado, suspenso e reiniciado.
- Calendário (.ics) importado de novo depois de uma revisão, em cada aplicativo de calendário testado.
- "Estudar com o SkillHNotes" numa página qualquer e a janela rápida com texto digitado.
- Voz, MP3, PDF, EPUB e Caderno no painel lateral (fluxos do Prompt 30).

## 2. Documentação
- Conferir a documentação técnica (três idiomas), o guia de uso (8 idiomas) e os três READMEs contra o que foi publicado: cada função descrita existe, nada promete offline ou horário exato, links das lojas funcionando.
- docs/plans/PLANO-EXTENSOES.md: marcar o que foi comprovado, deixar o que ficou para depois com o motivo e propor o destino do arquivo (registro interno ou resumo na documentação técnica).
- Marcar a rodada como concluída no prompts/README.md e na lista de conferência do Notion (Decisão 34: o repositório é a fonte; o Notion só guarda as caixas de conferência).

## Validação
`npm run check` e o teste de links da documentação.

## Git
- Branch: `docs/extensoes-validacao`.
- Commit: `docs: record cross-platform validation and close the extensions round`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Cenários testados, problemas e PRs de correção, estado final do plano e sugestões para a próxima rodada.
```
