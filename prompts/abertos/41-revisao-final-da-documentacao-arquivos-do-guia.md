# PROMPT 41 — Revisão final da documentação, arquivos do guia e fechamento do plano

**Critério da revisão de qualidade (Decisão 94)** — Reconciliar guia e vídeos com o resultado do 40 antes de liberar extensões.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Conferir a forma "SkillHNotes 1.0" (Decisão 52) no README, no guia e nas notas do lançamento. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: arquivos do guia, documentação e fechamento do plano, sem funcionalidade nova.

Contexto: Projeto SkillHNotes. Os prompts anteriores a este na fila estão concluídos, inclusive a instalação pelo navegador (Prompt 40). É a "Última etapa" da seção 6 do docs/plans/PLANO-DE-MELHORIAS.md e o item M5 da seção 8, e o último prompt desta rodada: a próxima (docs/plans/PLANO-EXTENSOES.md) começa no Prompt 42 e não entra aqui.

Tarefa: Gerar de uma vez os arquivos finais do guia de uso, revisar toda a documentação contra o app real e fechar o plano desta rodada.

## 1. Guia de uso: gerar os 16 arquivos uma vez
- O Prompt 40 mudou só a fonte do guia (docs/guide/source/, 8 idiomas). Conferir a fonte contra o app: instalar pelo navegador em cada sistema e aviso de versão nova. Os 8 arquivos-fonte continuam com os mesmos títulos de seção (teste do Prompt 38).
- Gerar de novo os 8 PDFs e os 8 EPUBs com o script do Prompt 37. EPUBCheck sem erros; abrir em leitor real pelo menos o guia em inglês e um idioma com escrita não latina.

## 2. Inventário
- Listar todos os documentos: README.md, README.pt-BR.md, README.es.md, CONTRIBUTING.md, CLAUDE.md, SECURITY.md, CODE_OF_CONDUCT.md, CHANGELOG.md, docs/README.md, docs/en, docs/pt-BR e docs/es (incluindo o relatório do TTS, a validação manual, o histórico e pwa-and-offline.md), docs/guide/ e dicionarios/fonetica/CREDITOS.md.
- docs/plans/PLANO-DE-MELHORIAS.md: propor o destino depois desta rodada (continuar em docs/plans/ como registro interno, ou resumir na documentação técnica e arquivar).

## 3. Conferência
- Cada funcionalidade descrita existe; cada funcionalidade existente está descrita. Nada de uso offline prometido.
- Os três READMEs com o mesmo conteúdo, links funcionando (inclusive vídeos, legendas, guia de uso) e o piso de navegadores do Prompt 23 (feito).
- A documentação técnica igual nas três línguas (teste do Prompt 35) e atual em relação ao código, inclusive a instalação pelo navegador.
- Idiomas e vozes do MP3 conforme o Prompt 27, com tamanhos e licenças.
- Formatos (PDF, EPUB, Caderno, progresso) descrevendo só o formato atual (depois do Prompt 33).
- CLAUDE.md e CONTRIBUTING.md com as regras que valem depois do rebrand.
- docs/plans/PLANO-EXTENSOES.md continua como plano futuro: conferir que a seção 16 descreve o que os Prompts 32 e 40 fizeram (endereço e aviso de versão) e que a lista de arquivos empacotados e a porta js/platform/ continuam com o Prompt 43 (Decisão 34). Não implementar nada dele.

## 3a. Rotina das dependências (Decisão 130)
- Escrever no CONTRIBUTING.md a revisão dos componentes depois do lançamento, a partir do inventário do Prompt 29: quando fazer (aviso de segurança, falha ou prazo combinado com o dono) e como registrar cada um (manter, investigar, atualizar ou substituir). Versão nova, sozinha, não é motivo para atualizar.

## 4. Plano de melhorias
- Fechar as fases concluídas e deixar claro o que ficou para depois, com o motivo.
- Aplicar a "Organização documental recomendada" da seção 9, se ainda fizer sentido.
- Marcar a "Última etapa" e o M5.

## Validação
`npm run check`. Conferir os links no GitHub (caminhos relativos), abrir cada README no navegador e os guias num leitor real.

## Git
- Branch: `docs/revisao-final`.
- Commit: `docs: final documentation review and user guide files`.
- Abrir PR contra a main, com a versão nova (Decisão 15). Não fazer push sem autorização.

## Relatório final
Guias gerados, documentos revisados, o que mudou em cada um, o que foi removido, estado final do plano e o que a próxima rodada precisa saber.
```
