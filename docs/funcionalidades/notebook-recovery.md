# Refazer o JSON a partir dos conteúdos

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível, com limites                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Acesso   | Card "Cadernos abertos", num Caderno com a cópia quebrada ou num Caderno leve aberto sozinho; também ao incrementar com esses arquivos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Módulos  | [`services/notebook-recovery.js`](../../js/services/notebook-recovery.js), [`epub/notebook-recovery.js`](../../js/epub/notebook-recovery.js), [`pdf/notebook-recovery.js`](../../js/pdf/notebook-recovery.js), [`pdf/recovery-pages.js`](../../js/pdf/recovery-pages.js), [`study/notebook-recovery.js`](../../js/study/notebook-recovery.js), [`study/recovery-labels.js`](../../js/study/recovery-labels.js), [`study/recovery-dates.js`](../../js/study/recovery-dates.js), [`study/recovery-reader.js`](../../js/study/recovery-reader.js)                                                                                                                                                                               |
| Testes   | [`notebook-recovery.test.js`](../../tests/notebook-recovery.test.js), [`notebook-recovery-functions.test.js`](../../tests/notebook-recovery-functions.test.js), [`notebook-recovery-labels.test.js`](../../tests/notebook-recovery-labels.test.js), [`notebook-recovery-pdf-limits.test.js`](../../tests/notebook-recovery-pdf-limits.test.js), [`notebook-recovery-epub-limits.test.js`](../../tests/notebook-recovery-epub-limits.test.js), [`notebook-recovery-epub-structure.test.js`](../../tests/notebook-recovery-epub-structure.test.js), [`notebook-recovery-screen.test.js`](../../tests/notebook-recovery-screen.test.js); arquivos de referência em [`tests/fixtures/recovery/`](../../tests/fixtures/recovery/) |
| Formatos | [FORMATO-CADERNO, "Refazer o JSON a partir dos conteúdos"](../FORMATO-CADERNO.md#refazer-o-json-a-partir-dos-conteúdos-prompt-11-feito) (perdas, recusas e fidelidade medida); matrizes de preservação do [Caderno](../FORMATO-CADERNO.md#matriz-de-preservação-estabilização-12b) e do [pacote](../FORMATO-PDF.md#matriz-de-preservação-estabilização-12b)                                                                                                                                                                                                                                                                                                                                                                  |
| Decisões | 11, 81(c) (rótulos "Conteúdo" e "Lição" até o Prompt 33)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Origem   | [Prompt 11 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/11-copia-quebrada-e-recuperacao-do-json-a.md), [Estabilização 08](https://github.com/Joshpcbrrj/projeto-palavras/blob/06f181a4cf53442e612e3c29df8235012c458501/prompts/estabilizacao/feitos/08-recuperacao-epub.md)                                                                                                                                                                                                                                                                                                                                                                          |

## Objetivo

Recuperar o Caderno para quem não tem mais o JSON nem outro arquivo íntegro, lendo o que as páginas mostram.

## Fluxo normal

1. O botão "Refazer o JSON a partir dos conteúdos" carrega a biblioteca do formato só quando a pessoa pede.
2. O leitor do EPUB percorre a ordem de leitura e a estrutura do XHTML, sem depender das classes de CSS. O do PDF lê o texto de cada página com a posição e o tamanho, calibrado pela etiqueta "CONTEÚDO N" (ou a antiga "LIÇÃO N").
3. Antes de abrir, o app mostra quantos conteúdos, itens e dias de estudo voltaram e a **lista exata das perdas**, no idioma da interface atual.
4. Confirmado, o Caderno refeito abre como uma versão nova (`versaoConteudo` somado), marcado com `recuperadoEm`.

## Alternativas e cancelamento

Cancelar a confirmação não abre nada. Com a cópia quebrada, o Caderno refeito também ganha `copiaQuebradaEm`.

## Regras e limites

- Os rótulos são lidos no idioma em que o arquivo foi gerado, detectado pelos próprios rótulos. Sem OCR.
- **O texto da pessoa não decide a estrutura** (EPUB, reabertura da Estabilização 14c): um rótulo do app escrito num conteúdo ou numa nota ("NOTA 1", "CONTEÚDO 2", "Criado por: …", "Período: …", "ENTRY 3") só vale no lugar em que o gerador o escreve. O capítulo é um conteúdo quando abre com a etiqueta; é o das notas quando abre com o título "Notas" e tem ao menos uma nota; cada nota abre com a etiqueta seguida do título. O idioma vem só das aberturas dos capítulos, e os campos da capa, do painel e o calendário vêm só da parte da frente do livro (antes do primeiro conteúdo). Um capítulo sem etiqueta depois de um conteúdo continua esse conteúdo (um conteúdo que outro programa dividiu em dois arquivos).
- O que sempre se perde (`ALWAYS_LOST`) e o que se perde conforme o arquivo (`LOSSES`) estão no FORMATO-CADERNO e na [matriz de preservação](../FORMATO-CADERNO.md#matriz-de-preservação-estabilização-12b) de cada formato. Toda perda conhecida aparece na lista (Estabilização 14).
- Fidelidade medida: 98% dos campos visíveis (48 de 49) no EPUB nos 8 idiomas e no PDF com a interface em alfabeto latino.
- **EPUB ou PDF:** o EPUB recupera o texto de todos os conteúdos, em qualquer idioma. Prefira o EPUB.

## Erros

Recusas (`RecoveryError`): PDF gerado com a interface em japonês, chinês ou russo (`interfaceSemTexto`); PDF sem texto ou digitalizado (`semTexto`); PDF com todos os conteúdos desenhados como imagem (`semLicoes`); arquivo não reconhecido (`naoReconhecido`), como um PDF convertido para EPUB ou o contrário.

## Privacidade

Tudo acontece no navegador. O arquivo não sai do aparelho.

## Idiomas

Com a interface em alfabeto latino, conteúdos em japonês, coreano, chinês ou russo perdem o texto no PDF (foi desenhado como imagem) e entram na lista de perdas.

## Evolução

A leitura do rótulo antigo "Lição" sai no [Prompt 33](../../prompts/abertos/33-remover-a-leitura-de-formatos-antigos.md).
