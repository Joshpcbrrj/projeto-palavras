# Salvar avulso

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Conteúdos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Acesso   | Editor geral, botão "Salvar avulso", com a escolha do formato                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Módulos  | [`study/content-editor.js`](../../js/study/content-editor.js) (`contentPackage`, `contentFileName`, `SAVE_FORMATS`), [`study/content-file.js`](../../js/study/content-file.js), [`screens/content/save.js`](../../js/screens/content/save.js), [`files/shn.js`](../../js/files/shn.js) (`contentToShn`), [`contracts/package.js`](../../js/contracts/package.js)                                                                                                                                                                                                                                               |
| Testes   | [`content-standalone.test.js`](../../tests/content-standalone.test.js), [`format-content.test.js`](../../tests/format-content.test.js), [`content-standalone-files.test.js`](../../tests/content-standalone-files.test.js), [`content-standalone-epub.test.js`](../../tests/content-standalone-epub.test.js), [`content-editor-standalone-screen.test.js`](../../tests/content-editor-standalone-screen.test.js), [`content-note-pdf.test.js`](../../tests/content-note-pdf.test.js), [`content-note-epub.test.js`](../../tests/content-note-epub.test.js), [`e2e/content.spec.js`](../../e2e/content.spec.js) |
| Formatos | [FORMATO-PDF, "Conteúdo avulso"](../FORMATO-PDF.md#conteúdo-avulso-3440-prompt-3-parte-1b-decisões-81a-e-83f-a-83h), [FORMATO-EPUB](../FORMATO-EPUB.md) e [FORMATO-SHN](../FORMATO-SHN.md)                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Decisões | 81(a) (pacote v3 com campos opcionais), 110 (o `.shn`), 87 (integridade), 95                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Origem   | [Estabilização 01](https://github.com/Joshpcbrrj/projeto-palavras/blob/a6b1f84b71d605fcb245e9a3a1f67c4315630e26/prompts/estabilizacao/feitos/01-integridade-do-editor.md) · [Prompt 3 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md)                                                                                                                                                                                                                                                                |

## Objetivo

Guardar um conteúdo fora de qualquer Caderno, num arquivo da pessoa.

## Fluxo normal

1. "Salvar avulso" pede o formato: `.shn`, JSON, PDF ou EPUB. Os quatro reabrem em [Abrir conteúdo salvo](content-open-saved.md).
2. O app gera um arquivo por vez. O nome é `conteudo_<título>_<data>_<hora>.<formato>`.
3. O PDF e o EPUB mostram o nome do tipo no cabeçalho, os campos antes do corpo, a Nota no fim do conteúdo (só quando escrita) e a dica de como reabrir o arquivo.
4. A linha de estado passa por "Preparando o arquivo…" e "Arquivo gerado" ([Estado do salvamento](save-status.md)).

## Alternativas e cancelamento

- A pessoa pode continuar escrevendo durante a geração. O que mudar nesse tempo não entra no arquivo, e o app avisa uma vez ("As novas alterações não entram neste download. Salve novamente para incluí-las.").
- Mesmo depois de baixar, o editor pede confirmação antes de descartar uma etiqueta digitada ou adicionada, porque o avulso não guarda etiquetas.

## Regras e limites

- O pacote é o mesmo v3 do material de Idiomas, com `tipoConteudo`, `campos` e `notaConteudo` opcionais. O marcador do formato não muda (exceção da Decisão 81). O `.shn` leva esse mesmo pacote.
- O app só sabe que o navegador recebeu o arquivo. A pessoa confere na pasta de downloads.

## Privacidade

Gerado no navegador. Nada é guardado no site.

## Formatos

PDF e EPUB andam juntos (`study/content-file.js`, usado pelos dois). O EPUB é validado pelo `npm run epubcheck`.

## Evolução

A partir da 4.0.0, os avulsos da versão 3 deixam de abrir, inclusive em `.shn` (Decisões 51 e 97; aviso no README). Etiquetas no avulso: [Prompt 7](../../prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md).
