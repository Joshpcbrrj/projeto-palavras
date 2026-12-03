# Formato do EPUB exportado

O app exporta materiais dos modos Texto, Frases e Palavras em **EPUB 3**, para leitura em e-readers e aplicativos de leitura. O arquivo é gerado inteiramente no navegador: nenhum texto é enviado a serviços externos.

Diferente do PDF, o EPUB é um arquivo **somente de leitura**. Ele não carrega o pacote de dados do app e não pode ser reaberto em "Revisar arquivo". Para retomar uma revisão, use o PDF.

## Origem dos dados

`js/services/export-epub.js` usa a mesma função do PDF, `prepararPacoteExportacao` (em `js/services/export.js`):

1. `criarPacote` (em `js/pdf/format.js`) valida e normaliza os dados da tela.
2. A tradução opcional segue a mesma preferência "Incluir a tradução no final" e reaproveita as traduções já conhecidas.
3. O pacote resultante é convertido em arquivos XHTML e compactado.

Os avisos de tradução indisponível ou com falha citam "EPUB" em vez de "PDF".

## Estrutura do arquivo

```text
mimetype                    application/epub+zip (primeira entrada, sem compressão)
META-INF/container.xml      aponta para OEBPS/content.opf
OEBPS/content.opf           metadados, manifesto e ordem de leitura (spine)
OEBPS/nav.xhtml             sumário (EPUB 3 nav)
OEBPS/estilo.css            estilo mínimo
OEBPS/conteudo.xhtml        capítulo do material
OEBPS/traducao.xhtml        capítulo da tradução (somente se houver tradução)
```

## Metadados

São os mesmos do PDF (`gerarDocumentoPdf`, em `js/pdf/exporter.js`):

| EPUB                           | Valor                                                   | Equivalente no PDF  |
| ------------------------------ | ------------------------------------------------------- | ------------------- |
| `dc:identifier`                | `urn:aprendendo-palavras:<id do pacote>`                | id dentro do pacote |
| `dc:title`                     | título do material                                      | `title`             |
| `dc:language`                  | idioma de origem do material                            | —                   |
| `dc:creator`                   | `Aprendendo Palavras`                                   | `author`            |
| `dc:contributor`               | `Aprendendo Palavras <versão>`                          | `creator`           |
| `dc:subject`                   | `Aprendendo Palavras - <tipo>` no idioma da interface   | `subject`           |
| `dc:date` e `dcterms:modified` | data e hora da geração, em UTC (`AAAA-MM-DDThh:mm:ssZ`) | data de criação     |

Cada capítulo declara o próprio idioma (`xml:lang`): o material usa o idioma de origem e a tradução usa o idioma de destino. O sumário usa o idioma da interface.

## Conteúdo por modo

- **Texto:** um capítulo com o texto completo. Cada linha não vazia vira um parágrafo `<p>`. Linhas que parecem títulos de seção (`pareceTitulo`, a mesma regra do PDF) viram `<h2>`. A pontuação é preservada.
- **Frases:** um capítulo com uma lista numerada (`<ol>`) de todas as frases, na ordem original.
- **Palavras:** um capítulo com uma lista numerada das palavras. Abaixo de cada palavra aparecem, quando existem, o significado, o contexto (frase de origem) e a nota.
- **Tradução (opcional):** para textos, os parágrafos traduzidos. Para frases e palavras, cada item com a tradução logo abaixo, ou "—" quando um item ficou sem tradução.

Os rótulos ("Contexto", "Significado", "Nota", "Tradução", "Sumário", nomes dos modos) seguem o idioma da interface gravado no pacote (`idiomaInterface`).

## Segurança e caracteres

- Todo o conteúdo do usuário passa pela template tag `html` de `js/core/dom.js`, que escapa `&`, `<`, `>`, `"` e `'`. Marcação colada pela pessoa aparece como texto e nunca é interpretada.
- Caracteres proibidos no XML 1.0 (controles como `U+0000`–`U+0008`, `U+000B`, `U+000C`, `U+000E`–`U+001F`, `U+FFFE`, `U+FFFF` e substitutos UTF-16 soltos) são removidos com `limparXml`. Acentos, emoji, CJK, cirílico, grego, árabe e hebraico são mantidos.
- O texto é gravado em UTF-8.

## Biblioteca: comparação e escolha

Um EPUB é um ZIP com regras fixas. A biblioteca escolhida só precisa gerar o ZIP; o XHTML é montado pelo próprio app.

| Critério    | **fflate 0.8.3** (escolhida)    | jszip 3.10               | epub-gen-memory 1.1                           |
| ----------- | ------------------------------- | ------------------------ | --------------------------------------------- |
| ES modules  | Nativo (`esm/browser.js`)       | UMD/CommonJS             | CommonJS com 13 dependências                  |
| Tamanho     | ~8 KB minificado para `zipSync` | ~95 KB minificado        | Centenas de KB (ejs, htmlparser2, jszip etc.) |
| Licença     | MIT                             | MIT ou GPL-3.0           | MIT                                           |
| Manutenção  | Ativa (publicação em 2026)      | Ativa                    | Sem atualização desde 2024                    |
| Privacidade | Só compacta dados locais        | Só compacta dados locais | Baixa imagens remotas com `node-fetch`        |
| Acentos     | UTF-8 (o app usa `TextEncoder`) | UTF-8                    | UTF-8                                         |

**Por que o fflate:** é pequeno, nativo em ES modules, tem licença MIT simples e é mantido. Ele permite gravar o `mimetype` sem compressão (`level: 0`) como primeira entrada, que é o principal requisito do OCF. Com isso, o controle do XHTML fica no app, o que garante o escape do conteúdo e a validade da estrutura.

**Carregamento:** a URL fica fixada em `CDN.fflate` (`js/config.js`), no jsDelivr, que já está liberado na Content-Security-Policy. O módulo só é importado quando a pessoa clica em "Exportar EPUB". O service worker guarda o arquivo no cache de bibliotecas (`ARQUIVOS_CDN`). A mesma versão está fixada em `devDependencies`, e um teste confere se as duas versões coincidem.

## Validação

- `tests/export-epub.test.js` abre o ZIP gerado e confere: `mimetype` como primeira entrada, sem compressão e sem campo extra; `container.xml`; OPF com os metadados obrigatórios; manifesto e spine consistentes; sumário (`nav`); e todos os XHTML bem formados.
- Arquivos de exemplo dos três modos (com acentos, emoji, CJK, cirílico e caracteres de controle) passaram no [EPUBCheck](https://github.com/w3c/epubcheck) 5.4.0 sem erros nem avisos.

## Limitações

- O EPUB não é reaberto pelo app (não há marcador de dados embutido).
- Não há `toc.ncx` (EPUB 2). Leitores muito antigos, que só entendem EPUB 2, podem não mostrar o sumário.
- O agendamento de revisão, o checklist e as marcações visuais do PDF (itens fracos, favoritos) não entram no EPUB.
- A aparência final depende do leitor; o CSS é mínimo de propósito.
