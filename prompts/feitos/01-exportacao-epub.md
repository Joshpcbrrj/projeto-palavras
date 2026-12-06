# PROMPT 1 — Exportação Epub

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras" (PWA estático). A privacidade é um princípio: o conteúdo do usuário permanece no navegador.

Pré-requisito: EPUB já está na fase P2 do PLANO-DE-MELHORIAS.md (PR #19, mergeado).

Tarefa: Adicionar exportação EPUB para os três modos (Texto, Frases e Palavras), ao lado da exportação PDF existente.

## 1. Biblioteca
- Escolher uma biblioteca que gere EPUB no navegador, sem backend.
- Critérios: compatibilidade com ES modules, funcionamento offline dentro do navegador, suporte a acentos, tamanho da dependência, licença e manutenção.
- Apresentar a escolha e a justificativa antes de instalar.
- Carregar a biblioteca sob demanda, como as demais bibliotecas do projeto (`CDN` em js/config.js, se for CDN) ou como dependência local, conforme `package.json`.
- Se for CDN: atualizar a CSP do index.html.

## 2. Estrutura do EPUB
- Título, idioma, data de geração e metadados obrigatórios do EPUB, iguais aos do PDF.
- Modo Texto: um capítulo com o texto completo, preservando parágrafos e pontuação.
- Modo Frases: um capítulo com todas as frases, na ordem original.
- Modo Palavras: lista das palavras capturadas, com contexto e frase de origem quando existirem.

## 3. Arquitetura
- Implementar em `js/pdf/epub.js` ou em `js/services/export-epub.js`, conforme a organização atual. Escolher um dos dois e justificar.
- Reutilizar a mesma origem de dados usada pelo PDF. Não duplicar a obtenção do conteúdo.
- Não alterar o funcionamento do PDF.
- Adicionar o botão "Exportar EPUB" em js/ui/exportActions.js, com o padrão visual atual.
- Textos do botão, mensagens e erros nos 8 idiomas de IDIOMAS_INTERFACE.

## 4. Segurança e qualidade
- Todo o processamento no navegador. Nenhum texto enviado a serviços externos.
- Tratar erros de geração e de download.
- Validar que o arquivo é um EPUB válido.
- Testar acentos, caracteres especiais e textos longos.
- Adicionar o novo arquivo em `ARQUIVOS_APP` no sw.js, se estiver em js/.

## Validação
- `npm run check`.
- Testes novos para os três modos e para caracteres especiais.
- Verificar que as exportações PDF existentes continuam passando nos testes.

## Git
- Branch: `feat/export-epub`.
- Commit: `feat: add EPUB export functionality`.
- Abrir PR. Não fazer push sem autorização.

## Relatório final
Arquivos criados e alterados, biblioteca escolhida e justificativa, testes e resultados, limitações.
```
