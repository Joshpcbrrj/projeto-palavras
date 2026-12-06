# PROMPT 0 — Fechar As Pendências De Limpeza

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras" (PWA estático, sem backend, versão 3.12.0). Migrando o desenvolvimento do GitHub Copilot para o Claude Code. Siga o CLAUDE.md da raiz, se existir.

Tarefa: Executar somente as pendências de limpeza e fechamento listadas em PLANO-DE-MELHORIAS.md, seção 3 e seção 4 (Fase E3/E6 e pendências gerais), sem avançar para novas funcionalidades.

## Itens desta etapa

1. Remoção de `raw()` em js/core/dom.js:
   - Buscar todas as referências no projeto, incluindo testes (tests/utils.test.js e tests/dom.test.js usam `raw()`).
   - O plano registra que a busca não encontrou uso em código de produção. Os testes que usam `raw()` precisam ser ajustados ou removidos junto.
   - Preservar `html()` e `SafeHtml`.

2. Localização (E3 e E6):
   - Inventariar textos sem tradução nas telas internas e nos rótulos do PDF (js/pdf/, js/services/export.js).
   - Completar apenas os catálogos existentes em js/services/i18n.js para os 8 idiomas de IDIOMAS_INTERFACE.
   - Não alterar a estrutura do sistema de internacionalização.

3. Não tratar TTS (fases J a M da seção 8 do plano). Não alterar js/audio/.

4. Plano de melhorias:
   - Marcar como [x] apenas os itens desta etapa que forem comprovadamente concluídos.
   - Não remover o arquivo PLANO-DE-MELHORIAS.md. Ele tem pendências fora deste escopo.

## Validação

- Rodar `npm run check` antes e depois.
- Testar a tradução dos 8 idiomas.
- Conferir o PDF nos 8 idiomas, pelo menos com um teste automatizado.
- Não considerar concluído só porque compila.

## Git

- Branch: `chore/fechar-pendencias`.
- Commit: `chore: finalize legacy improvements and clean up code`.
- Abrir PR. Não fazer push sem autorização.

## Relatório final

Arquivos alterados, itens do plano marcados, resultado do `npm run check`, e itens não concluídos com o motivo.
```
