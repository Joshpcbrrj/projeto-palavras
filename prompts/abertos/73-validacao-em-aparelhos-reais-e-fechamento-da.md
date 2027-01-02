# PROMPT 73 — Validação em aparelhos reais e fechamento da rodada

**Critério da revisão de qualidade (Decisão 94)** — Fechar com evidências por dispositivo, formato e modo de revisão. Manter pendências de hardware explícitas.

- [ ] Feito

```txt
Escopo: validar, registrar e fechar a rodada, sem funcionalidade nova. Defeito encontrado vira PR fix/... próprio.

Contexto: Projeto SkillHNotes. Os prompts anteriores a este na fila estão mesclados. O site e a extensão usam os mesmos arquivos.

Tarefa: Conferir em aparelhos e navegadores reais o que esta rodada entregou, revisar a documentação e fechar o plano.

## 1. Validação
Executar com o dono do projeto e registrar em docs/<idioma>/manual-validation.md (aparelho, navegador, versão, passo, resultado, data):
- Gravação da própria voz com microfone real no Chrome, Edge, Firefox, Safari do iPhone, Chrome do Android e na extensão (aba e painel lateral).
- Glossário e estatísticas num Caderno grande, no celular e no painel lateral; PDF e EPUB em leitores reais; TSV no Anki.
- Caderno com histórico aberto na extensão publicada uma versão atrás.
- Revisão adaptativa (se integrada): um Caderno real por alguns dias.
- Arquivos de referência do Prompt 31 abrindo no site e na extensão.
- Jardim de lições, estilo do Caderno, lição mandada a alguém e escrita com as palavras novas (Prompts 59 a 62) num Caderno real.
- Fila do dia, meta, mover lições entre Cadernos, adiar e modo férias, busca e estudo rápido (Prompts 66 a 70) com três Cadernos reais, no celular e no computador.
- Karaokê com uma música tocando em outro aplicativo e diálogo com duas vozes no Windows e no Android (Prompt 63); memorizar um versículo e uma letra em coreano (Prompt 64); uma folha de cartões impressa frente e verso e a frase do dia (Prompt 65).

## 2. Documentação
- Conferir a documentação técnica (três idiomas), o guia de uso (8 idiomas) e os três READMEs contra o que foi publicado.
- docs/plans/PLANO-APRENDIZAGEM.md: marcar o que foi comprovado, deixar o que ficou para depois com o motivo e propor o destino do arquivo.
- Marcar a rodada como concluída no prompts/README.md, no docs/plans/PLANO-APRENDIZAGEM.md e na lista de conferência do Notion.

## Validação
`npm run check` e o teste de links da documentação.

## Git
- Branch: `docs/aprendizagem-validacao`.
- Commit: `docs: record validation and close the learning round`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Cenários testados, problemas e PRs de correção, estado final do plano e sugestões para a próxima rodada.
```
