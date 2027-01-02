# Exportar material (PDF, EPUB e kits)

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Arquivos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Acesso   | Cartão "Guardar este estudo", grupo "Baixar", nas telas Textos, Frases e Palavras                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Módulos  | [`study/study-export.js`](../../js/study/study-export.js), [`services/export.js`](../../js/services/export.js), [`services/export-epub.js`](../../js/services/export-epub.js), [`ui/studyOutputs.js`](../../js/ui/studyOutputs.js), [`ui/exportActions.js`](../../js/ui/exportActions.js), [`pdf/exporter.js`](../../js/pdf/exporter.js), [`epub/exporter.js`](../../js/epub/exporter.js), [`contracts/package.js`](../../js/contracts/package.js), [`text/verse.js`](../../js/text/verse.js)                                                                                                                                                                                                                                                                                          |
| Testes   | [`pdf-exporter.test.js`](../../tests/pdf-exporter.test.js), [`verse.test.js`](../../tests/verse.test.js), [`verse-files.test.js`](../../tests/verse-files.test.js), [`format.test.js`](../../tests/format.test.js), [`format-bytes.test.js`](../../tests/format-bytes.test.js), [`epub-exporter.test.js`](../../tests/epub-exporter.test.js), [`study-outputs.test.js`](../../tests/study-outputs.test.js), [`export-actions.test.js`](../../tests/export-actions.test.js), [`export-epub.test.js`](../../tests/export-epub.test.js), [`pdf-roundtrip.test.js`](../../tests/pdf-roundtrip.test.js), [`package-contract.test.js`](../../tests/package-contract.test.js), [`e2e/files.spec.js`](../../e2e/files.spec.js), [`e2e/study-outputs.spec.js`](../../e2e/study-outputs.spec.js) |
| Formatos | [FORMATO-PDF](../FORMATO-PDF.md) e [FORMATO-EPUB](../FORMATO-EPUB.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Decisões | 5, 13 (formatos), 81(a) (pacote v3), 41, 42 e 113 (layout)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Origem   | [Prompt 1 (feito, EPUB)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/01-exportacao-epub.md), [Estabilização 03](https://github.com/Joshpcbrrj/projeto-palavras/blob/83ccf903f7ec771508e60457cc3721e5c241a738/prompts/estabilizacao/feitos/03-navegacao.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

## Objetivo

Levar o material estudado num arquivo bonito, que a pessoa guarda e reabre no app para continuar a revisão.

## Comportamento

- **Cartão "Guardar este estudo"** (Decisão 124d): primeiro "Guardar no Caderno", em destaque, depois "Baixar" e, por último, "Continuar depois", com o [Marcador](bookmark.md). O aviso de que o progresso só existe na página, que some depois de salvar um arquivo ou um Caderno em `.shn`, JSON ou ZIP, o título e a próxima revisão ficam no topo.
- **Opções dos arquivos:** recolhidas em "Baixar", com os valores atuais à vista. Em Palavras e Frases, os itens que vão no arquivo, as palavras importantes e a tradução no final; em Textos, só a tradução. Elas não mudam o que vai para o Caderno, que leva tudo.
- **Arquivos:** PDF, EPUB, kit PDF + MP3, kit EPUB + MP3 ou só o MP3 ([MP3](mp3-export.md)).
- O PDF e o EPUB saem do mesmo pacote (`prepareExportPackage`), com os mesmos dados e metadados. O pacote vai embutido (PDF: propriedades; EPUB: `ap:pacote`), e o app reabre o arquivo com fidelidade total.
- O arquivo pode levar a data de revisão escolhida (a etapa recomendada vem marcada), o progresso, o significado e a nota de cada item, o contexto das palavras e a fonte.
- **Versos e cifras** (também nos conteúdos do Caderno): em Letra, Poema, Roteiro, Receita, Anotação e Diário, nenhuma linha vira título, e as estrofes ficam separadas. Uma Letra com linhas de acordes sai em fonte de largura fixa, com cada acorde no lugar em que foi escrito.
- O quadro "Como revisar este arquivo" fecha o conteúdo.
- Nome: `<modo>_<título>_<data>_<hora>.pdf` (`texto`, `frases` ou `palavras`). No kit, o PDF ou o EPUB e o MP3 têm o mesmo nome-base.

## Alternativas

Tradução opcional para o português ([Tradução](translation.md)). Criar ou incrementar um Caderno em "Guardar no Caderno" ([Caderno a partir de um material](notebook-from-material.md)). Salvar o [Marcador](bookmark.md).

## Regras e limites

- O estudo de um [Texto com tradução](content-create.md#texto-com-tradução) sai com o mesmo tipo, e o arquivo reabre no editor com as traduções. O idioma da tradução escrita pela pessoa vai no arquivo como ela escolheu. Ao ir para um Caderno, ele continua sendo desse tipo.
- O PDF desenha só Latin-1 com as fontes padrão. Outros alfabetos viram imagem, com as fontes do aparelho; os dados exatos continuam no pacote.
- Uma linha de acordes longa demais para a página (71 colunas no PDF) ou para a tela do leitor quebra. No PDF, a distância entre o acorde e o verso é a mesma das outras linhas.
- Mudança incompatível no pacote exige marcador novo, sem leitura da versão anterior (regra dos formatos).
- O EPUB é EPUB 3, validado pelo `npm run epubcheck`; não tem `toc.ncx`.

## Erros

Falha na biblioteca (jsPDF ou fflate) ou na geração: mensagem no idioma da interface, sem arquivo pela metade.

## Privacidade

Gerado no navegador. As bibliotecas vêm de CDN com versão fixa e SRI, e o texto não é enviado a nenhum serviço.

## Evolução

Fim dos avulsos da versão 3 na 4.0.0 (Decisão 51). Fonética no PDF e no EPUB: [Prompt 16](../../prompts/abertos/16-fonetica-no-pdf-no-epub-e-no.md).
