# PROMPT 27 — Vozes em outros idiomas: integrar o que foi aprovado ou encerrar

**Critério da revisão de qualidade (Decisão 94)** — Condicionar a integração ao resultado do 26. Garantir retorno às vozes disponíveis.

- [ ] Feito

```txt
Escopo: integrar só o que o Prompt 26 aprovou, ou registrar o encerramento.

Contexto: Projeto "Aprendendo Palavras". Seção 8 do docs/plans/PLANO-DE-MELHORIAS.md (etapas K, L4, M4 e M5) e Decisão 17. O Prompt 26 terminou com a decisão do dono do projeto sobre quais combinações de motor, idioma e voz foram aprovadas (docs/TTS-POC.md).

Tarefa: Seguir a decisão do Prompt 26. Há dois caminhos; seguir só o que vale.

## Caminho A — Alguma combinação foi aprovada
- K1: reutilizar a fronteira atual (Worker que devolve PCM e taxa, encoder MP3 compartilhado); adaptador novo por motor, sem gerenciador genérico além do necessário.
- K2 e K3: catálogo estático só com as combinações aprovadas (motor, idioma, voz, tamanho, licença, qualidade registrada) e escolha explícita no diálogo do MP3. Kokoro continua o padrão em inglês. Nunca trocar motor, idioma, voz ou backend sem a pessoa escolher.
- K3a: ouvir uma amostra antes de escolher, avisando antes de qualquer download.
- K4: baixar só o modelo escolhido, com tamanho, progresso, cancelamento e "Tentar de novo"; sem armazenamento offline próprio.
- K5: manter a saída em MP3, com cancelamento e metadados (ID3).
- L4 e M4: mensagens diferentes para falta de rede, falha de download, modelo incompatível, pouca memória e erro de geração.
- Licenças: avisos e créditos de cada modelo e voz no README e na tela.
- Nova CDN ou origem de modelos: atualizar a CSP e o sw.js.

## Caminho B — Nenhuma combinação foi aprovada
- Registrar no docs/plans/PLANO-DE-MELHORIAS.md, seção 8, que a geração de MP3 em outros idiomas fica fora desta rodada, com o motivo e o link para docs/TTS-POC.md. Marcar como "não aplicável nesta rodada" as etapas K que dependem de outro motor, sem apagar a pesquisa.
- Conferir que o diálogo do MP3 explica com clareza que o MP3 é gerado só em inglês hoje (o texto atual pode ser mantido se já disser isso).
- PR só de documentação, sem versão; se a pausa para repetir entrar, é funcionalidade, com a versão nova.

## Comum aos dois caminhos
- Pausa para repetir (Decisão 128): o MP3 já tem o preset "Shadowing com pausa", a pausa entre itens de até 4 segundos e a "Pausa de shadowing para texto corrido", em js/ui/mp3Dialog.js. Falta a pausa do tamanho do que foi dito, porque um tempo fixo sobra numa palavra e falta numa frase longa. Propor no plano a opção "do tamanho da frase", calculada pela duração real do trecho gerado, em js/audio/export/, com um mínimo e um máximo, e a estimativa de duração e de tamanho atualizada. Se não melhorar o que existe, registrar e deixar como está.
- M5: o README diz exatamente quais idiomas e vozes geram MP3, o tamanho do download e a necessidade de internet, sem prometer uso offline.
- Textos nos 8 idiomas. Atualizar docs/ARQUITETURA.md, o CHANGELOG com a versão nova e o plano.
- Testes (caminho A): catálogo, escolha explícita, sem troca silenciosa, cancelamento, falhas de rede, MP3 com metadados, Kokoro intacto em inglês. Caminho B: o teste de versão e os textos do diálogo. Nos dois, se a pausa entrar: trecho curto, longo, no mínimo e no máximo, com a estimativa certa.

## Validação
`npm run check`. Caminho A: gerar um MP3 em cada combinação aprovada, no computador e no Android.

## Git
- Branch: `feat/tts-idiomas` (caminho A) ou `docs/tts-encerramento` (caminho B).
- Commit: `feat: add approved multilingual TTS voices` ou `docs: record multilingual TTS decision`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Caminho seguido, combinações integradas ou motivo do encerramento, arquivos, testes e limitações.
```
