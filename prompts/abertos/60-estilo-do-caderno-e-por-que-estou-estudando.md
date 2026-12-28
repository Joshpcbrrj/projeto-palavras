# PROMPT 60 — Estilo do Caderno e "Por que estou estudando"

**Critério da revisão de qualidade (Decisão 94)** — Permitir ausência de objetivo e testar contraste em temas e arquivos.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** Entram neste prompt a leitura confortável e a capa com imagem própria (Decisão 102l). A leitura confortável (tamanho, espaço entre linhas e largura do texto) é preferência do Caderno, em campo opcional, e nunca passa de um Caderno a outro sozinha (100o). A capa usa imagem do aparelho, recodificada e conferida como a do [Prompt 16a](16a-imagem-da-palavra.md); com ela, o Caderno é salvo em `.shn`. Avaliar no plano a divisão em duas partes. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

```txt
Escopo: deixar a pessoa escolher a cor de destaque e o título da capa do Caderno e escrever uma nota "Por que estou estudando", no app, no PDF e no EPUB. Fica fora: fontes e imagens baixadas da internet, temas completos e editor de layout.

Contexto: Projeto SkillHNotes. Decisões 37 (estilo: o material tem a cara de quem estuda) e 39. Os prompts anteriores a este na fila já estão concluídos: o formato final tem contrato (JSON Schema e arquivos de referência, Prompt 31) e aceita a versão anterior. Hoje todo Caderno sai com as mesmas cores e um título automático. Uma nota com o motivo do estudo ajuda a manter a vontade de voltar.

Tarefa: Personalizar o Caderno com cor, título da capa e motivo do estudo, sem perder a legibilidade.

## 1. Levantamento antes de editar
- Ler a capa e o painel do Caderno no app, no PDF e no EPUB, os tokens de css/settings/tokens.css, o tema escuro e o contrato dos formatos (Prompt 31). Propor os campos opcionais e a paleta. Apresentar o plano e aguardar aprovação.

## 2. Cor de destaque e título da capa
- Uma paleta pequena (6 a 8 cores), cada uma conferida em contraste (WCAG AA) no tema claro e no escuro, no app, no PDF e no EPUB. Sem seletor de cor livre, para não gerar arquivos ilegíveis.
- A cor muda o destaque (títulos, faixas, ícones do jardim), não o texto do estudo. O título da capa é escrito pela pessoa; vazio, continua o título automático.

## 3. "Por que estou estudando"
- Uma nota curta ("para entender as músicas de que gosto"), opcional, na abertura do Caderno no PDF e no EPUB e no topo do painel do app, editável a qualquer momento.

## 4. Formato
- Campos opcionais no Caderno, atualizando o JSON Schema e os arquivos de referência (Prompt 31). Um Caderno sem eles abre igual. A versão nova é gerada uma vez por download (novaVersaoCaderno ou o nome atual em prompts/nomes.md).

## 5. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o formato do Caderno, o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: cada cor em contraste nos dois temas, título vazio e preenchido, nota com e sem texto, PDF e EPUB com cor, título e nota, reabrir, Caderno sem os campos, schema, textos nos 8 idiomas e teste de ponta a ponta.

## Validação
`npm run check` e EPUBCheck sem erros. Conferir duas cores num leitor real, no tema claro e no escuro.

## Git
- Branch: `feat/estilo-do-caderno`.
- Commit: `feat: let learners style their notebook and note why they study`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Paleta e contraste, campos, onde aparecem, testes e limitações.
```
