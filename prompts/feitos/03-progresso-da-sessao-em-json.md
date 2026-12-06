# PROMPT 3 — Progresso Da Sessão Em Json

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Os PDFs e EPUBs de sessão são o material portátil (PLANO-DE-MELHORIAS.md, princípio 5). O JSON de progresso é baixado pela pessoa e não é salvo no site.

Pré-requisito: Prompt 2 concluído (main com o plano atualizado).

Tarefa: Exportar e importar o progresso de uma sessão de estudo em arquivo .json, sem backend (fase P1).

## 1. Levantamento antes do schema
- Ler js/pdf/format.js, js/pdf/importer.js, js/epub/importer.js e js/services/settings.js.
- Listar o estado realmente existente: itens, progresso por item, velocidade, estado do shadowing, favoritos e preferências.
- Não inventar campos que a aplicação não tem.
- Reutilizar o validador do pacote (`js/pdf/format.js`) sempre que possível. Não criar um segundo validador sem necessidade.
- Não usar nem estender js/pdf/legacy.js: a leitura de formatos antigos sai no Prompt 30.

## 2. Estrutura
- `versao`, `app`, `geradoEm`, `modo`, `idioma`, `titulo`.
- `progresso`: campos existentes, como itens marcados, item atual, velocidade e shadowing.
- `palavrasCapturadas`: palavra, frase de origem, contexto e metadados existentes.
- `textoOriginal`.
- Campos opcionais devem ser marcados como tal.

## 3. Exportação
- Botão "Salvar progresso" ao lado das exportações PDF e EPUB (js/ui/exportActions.js).
- Nome do arquivo no padrão decidido no plano: `progresso_<título>_<AAAA-MM-DD>_<HHhMM>.json` (mesmo padrão de `nomeArquivoPdf`).
- Textos nos 8 idiomas de IDIOMAS_INTERFACE.

## 4. Importação
- Botão "Abrir progresso salvo" na tela inicial.
- Ordem de validação: JSON válido, campos obrigatórios, tipos, versão, modo suportado, limites de tamanho.
- Não substituir a sessão atual antes de validar o arquivo.
- Pedir confirmação antes de substituir uma sessão em andamento.
- Não executar conteúdo importado como HTML ou JavaScript. Usar `html` de js/core/dom.js para qualquer renderização.

## 5. Versão
- Campo `versao`. Arquivo com versão diferente da atual é recusado com mensagem clara. Sem migrações nem leitura de versões anteriores.

## 6. Documentação
- Criar `docs/FORMATO-PROGRESSO.md` com estrutura, campos, tipos, obrigatórios e opcionais, regras de validação, versão e exemplos.
- Atualizar `docs/ARQUITETURA.md`.

## 7. Testes
Exportação válida, importação válida, preservação do estado, JSON inválido, campos ausentes, tipos errados, versão diferente recusada, arquivo muito grande e substituição segura de sessão.

## Validação
`npm run check`. Verificar que as exportações PDF e EPUB não mudaram.

## Git
- Branch: `feat/progresso-json`.
- Commit: `feat: add session progress JSON import and export`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Arquivos alterados, esquema criado, testes e resultados, limitações.
```
