# Formato do EPUB exportado

Na orientação final dos materiais de Idiomas, **Ler** abre a escolha do formato. Selecione **EPUB** e o arquivo para estudar. Para os demais tipos avulsos, **Abrir conteúdo salvo** leva ao editor. Os dois formatos usam `reopenTip` de `js/study/content-file.js`.

O app exporta materiais dos modos Texto, Frases e Palavras em **EPUB 3**. O EPUB tem a mesma finalidade do PDF: serve para ler e estudar fora do app e pode ser **reaberto** depois para retomar o estudo e a revisão. O arquivo é gerado e lido inteiramente no navegador: nenhum texto é enviado a serviços externos.

## Onde aparece

| Ação                    | PDF                                          | EPUB                                          |
| ----------------------- | -------------------------------------------- | --------------------------------------------- |
| Exportar (estudo/texto) | "Exportar PDF"                               | "📚 Exportar EPUB"                            |
| Kit com áudio           | Kit de estudo (PDF + MP3)                    | Kit de estudo (EPUB + MP3)                    |
| Reabrir                 | Área "PDF e outros arquivos" na tela Revisar | Área própria de EPUB, logo abaixo da área PDF |
| Combinar vários         | "Exportar PDF combinado"                     | "📚 Exportar EPUB combinado"                  |

As duas áreas de importação são separadas: um EPUB solto na área de PDF recebe uma mensagem indicando a área de EPUB, e a área de EPUB só aceita `.epub`. Como no PDF, o MP3 do kit que vier junto é ignorado, porque o EPUB já guarda o conteúdo e a revisão.

## Módulos

```text
js/files/compression.js        carrega o fflate sob demanda (CDN.fflate) e guarda em cache
js/epub/exporter.js    pacote → arquivos XHTML/OPF → ZIP EPUB 3 → download
js/epub/importer.js    EPUB → pacote do app (ou texto, para EPUBs de outras fontes)
js/services/export-epub.js  orquestração: prepara o pacote (como o PDF) e chama o exportador
```

O importador de EPUB é separado do importador de PDF. Ele reaproveita apenas as regras comuns de `js/pdf/` (`decodePackage`, `validatePackage`, `parseText` e `ImportError`), para que o material reaberto seja idêntico ao de um PDF.

## Origem dos dados

`js/services/export-epub.js` usa a mesma função do PDF, `prepareExportPackage` (em `js/services/export.js`):

1. `createPackage` (em `js/contracts/package.js`) valida e normaliza os dados da tela.
2. A tradução opcional segue a mesma preferência "Incluir a tradução no final" e reaproveita as traduções já conhecidas.
3. O pacote resultante é convertido em arquivos XHTML e compactado.

Os avisos de tradução indisponível ou com falha citam "EPUB" em vez de "PDF".

## Pacote de dados embutido

O pacote completo (o mesmo objeto que o PDF grava nas propriedades do documento) vai no OPF, numa propriedade própria:

```xml
<package ... prefix="ap: https://joshpcbrrj.github.io/projeto-palavras/epub#">
  <metadata>
    ...
    <meta property="ap:pacote">aprendendo-palavras:v<versão>:…base64…</meta>
  </metadata>
```

- O valor é gerado por `encodePackage` e lido por `decodePackage` (em `js/contracts/package.js`), com o **mesmo marcador e a mesma versão** do formato do PDF. Uma mudança incompatível no pacote segue a regra de `FORMATO-PDF.md`: novo marcador, sem leitura da versão anterior nem migração, valendo para PDF e EPUB ao mesmo tempo.
- O pacote inclui título, idiomas, itens, contexto, significados, notas, favoritos, marcações, fonte, tradução e a agenda de revisão (`progresso`/`revisao`). Ao reabrir, o material volta igual ao exportado (o teste de ida e volta compara o pacote inteiro).
- Leitores de EPUB ignoram propriedades com prefixo desconhecido; o EPUBCheck aceita a declaração.
- Conteúdo avulso (3.44.0): os campos opcionais `tipoConteudo`, `campos` e, desde a 3.50.0, `notaConteudo` do pacote, descritos em `FORMATO-PDF.md` ("Conteúdo avulso"), vão no mesmo pacote e voltam iguais ao reabrir em "Abrir conteúdo salvo".

### EPUB do Caderno de Estudos

O EPUB do Caderno (`js/epub/notebook.js`) reaproveita o XHTML, o estilo e o conteúdo dos materiais e acrescenta capa (`capa.xhtml`, com a imagem como `cover-image` quando houver), painel de estudo (`painel.xhtml`, com os mesmos dados e a mesma ordem do PDF, entre a capa e o sumário; a seção de revisões termina com `<li>Modo de revisão: …</li>`, E01; a seção "Sobre o Caderno" tem `<li>Tipo: …</li>`, E03, também na capa), sumário (`nav.xhtml`, também na ordem de leitura) e um capítulo por conteúdo. O painel termina com o calendário de estudo (P9c): uma `<table class="calendario">` sem script, com os dias da semana em `<th scope="col">`, uma linha por semana, o "x" nos dias de estudo, hoje em `<strong>` e o rótulo completo de cada dia em `title`, legível sem cor e sem CSS e com o mesmo período do PDF. No `nav`, cada conteúdo mostra "Conteúdo {n} · Tipo · nome" (o nome do tipo do conteúdo, E03; sem o campo, o nome do modo), "Revisar em <data por extenso>" e as marcas "Atrasada", "Para hoje", "Pendente" e "Fora do estudo" (E01, `class="marca marca-foraDoEstudo"`, só nos conteúdos com `estudar: false`) em `<span>` dentro do link (o `li` continua só com o `a`, como o EPUB exige). Os capítulos começam por `<p class="etiqueta-caderno">CONTEÚDO N</p>`, `<h1>Título: …</h1>` e `<p class="tipo-conteudo">Tipo: Diário</p>` (Decisões 80 e 81c, 3.46.0; antes, "LIÇÃO N · TIPO" e o título sem rótulo, que a recuperação lê até o Prompt 33, só nos rótulos) e, depois da linha do idioma, um `<p class="campo-licao">Rótulo: valor</p>` por campo preenchido do tipo atual e `<p class="etiquetas-licao">Etiquetas: a · b</p>` (E03), mas os arquivos continuam `sessao-N.xhtml` (e os ids do OPF, `sessaoN`): são nomes internos, que a pessoa não vê, e ficam como estão até o rebrand (fase Q2), como o campo `sessoes` do JSON. O marcador do Caderno vai na propriedade `ap:caderno` do OPF (`aprendendo-palavras:caderno:v1:leve:…`), e o importador o procura antes do pacote de material. O marcador só identifica o Caderno, e o app pede o `.shn` ou o JSON. Os EPUBs completos, gerados até a 3.55.0, abrem até a 4.0.0: o marcador leva também a soma SHA-256 (`…:completo:…`), e a cópia do JSON está no arquivo `OEBPS/caderno.json`, declarado no manifesto como `application/json` e fora da ordem de leitura; o importador confere a soma byte a byte antes de abrir. O painel termina com a identificação visível (`aprendendo-palavras · <id> · v<versão> · <data>`) em `<p class="painel-id">`. Estrutura, teto medido e comparação com o PDF em [`FORMATO-CADERNO.md`](FORMATO-CADERNO.md).

#### Limites ao refazer o Caderno

A recuperação pelas páginas lê em etapas `META-INF/container.xml`, o OPF indicado e os capítulos do `spine` na ordem declarada. Dispensa a cópia JSON, folhas de estilo e imagens avulsas. O teto acumulado de 120 MiB descompactados reserva espaço para a marcação e o escape do texto. Com 500 conteúdos de 39.000 caracteres, o JSON de 19.790.473 bytes gerou 20.237.805 bytes de estrutura e texto com a letra “a” e 98.237.805 com “&”. O teto limita a extração, sem garantir um máximo de memória para o DOM. Um EPUB muito expandido pode excedê-lo mesmo se o JSON couber.

Apenas a imagem indicada na página de capa (PNG, JPEG ou WebP) tem orçamento separado. O tamanho máximo em bytes é três vezes a parte inteira de (2.097.152 menos o comprimento do prefixo da URL de dados) dividido por quatro, para acomodar o Base64. Uma capa ausente quando referenciada, incompatível ou grande demais entra na lista de perdas, assim como capítulos ausentes. O app recusa um ZIP ilegível, entradas selecionadas duplicadas, tamanhos inconsistentes ou excesso de texto. A recuperação continua parcial e depende de identificar o Caderno e recuperar conteúdo.

#### Seção de notas (E02)

Na exportação, com a seção ligada e pelo menos uma nota, o capítulo `notas.xhtml` vem depois do último conteúdo, no spine e no `nav` (a entrada “Notas”, com uma linha “Nota N · título” para cada nota, em `notas.xhtml#nota-N`). Cada nota é uma `<section id="nota-N">` com a etiqueta, o título em `<h2>`, a linha `<p class="nota-meta">` e o corpo: os títulos do Markdown em `<h3>` a `<h5>`, parágrafos com `<br/>` entre as linhas, `<strong>` e `<em>`, `<ul>`, `<ol start="N">` e a lista de checkbox em `<ul class="tarefas">`, com o marcador `<span class="tarefa">[ ]</span>` em texto (sem `<input>`, que o EPUB não precisa). O link interno aponta para `sessao-N.xhtml` ou `notas.xhtml#nota-N` e leva o rótulo `<span class="nota-destino"> (Conteúdo 3 · Yesterday)</span>` dentro do `<a>`, para a recuperação; o link quebrado e o externo ficam como texto. O estilo da seção (`.nota-meta`, `.nota-destino`, `.tarefas`) só entra no `estilo.css` quando há notas. A recuperação lê o capítulo pela estrutura, não pelas classes. Ela lê a posição de cada elemento na árvore do XHTML (3.49.3): um conteúdo começa no texto que abre o seu bloco seguido da tabela do cabeçalho, e um número de página antes dele (um número sozinho ou o marcador `pagebreak`) não conta (3.49.5). O material é o primeiro `div` depois dessa tabela, e o resto segue a ordem do gerador: os campos do conteúdo valem fora do material e antes da tradução, e "Favoritos" e "Tradução" valem no título que abre o seu bloco, fora do material. Assim, as seções trocadas por `div`, a falta da seção do capítulo ou um `div` em volta dela não mudam a leitura (3.49.5). Cada nota abre com a etiqueta seguida do título; o capítulo das notas é o que tem notas e nenhum conteúdo. Um rótulo do app escrito no texto de um conteúdo ou numa nota fica no texto. O idioma vem só dessas aberturas, e a identificação, a capa, o painel, o calendário e o sumário são lidos só antes do primeiro conteúdo.

#### Nota de cada conteúdo (Prompt 3, parte 2b, 3.50.0)

A última parte do conteúdo, no próprio `sessao-N.xhtml` (depois da tradução), ou, no avulso, em `conteudo.xhtml` antes da dica ou no fim de `traducao.xhtml` quando há tradução: `<section><h1 class="nota-conteudo">Nota</h1>` e o corpo com o mesmo XHTML das notas (`contentNoteHtml`, em `js/epub/exporter.js`). O estilo da Nota só entra em `estilo.css` quando há alguma, então um EPUB sem Nota sai como antes. A recuperação reconhece o título pelo `<h1>`, um nível que o texto, a tradução e a Nota da pessoa nunca usam; dali até o fim do conteúdo, tudo é da Nota. Num EPUB que passou por outro programa e trocou o nível, vale o título "Nota" que abre o seu bloco, fora do material e da tradução.

## Leitura de EPUBs

`parseEpub` segue a mesma ordem do PDF:

1. **EPUB do app:** com `ap:pacote` no OPF, devolve o pacote com fidelidade total (`origem: pacote`).
2. **EPUB de outras fontes:** lê o `container.xml`, o OPF e os capítulos na ordem do `spine` (sem o sumário `nav`), extrai o texto visível com quebras entre blocos e o trata como texto livre, como um PDF externo: pode ser ouvido, estudado como frases ou ter as palavras extraídas. O título vem de `dc:title`.
   - **Sumário como capítulo:** livros convertidos de MOBI (por exemplo, pelo Calibre) costumam ter o sumário como um capítulo comum da leitura. O capítulo apontado como sumário no `guide` (EPUB 2) ou nos `landmarks` (EPUB 3) fica de fora, desde que seja só sumário: links e, fora deles, no máximo um título curto. Cópias desse sumário deixadas pela conversão (só links, com o mesmo título) também saem. Um sumário no meio de um capítulo com texto nunca faz o texto sumir.
   - **Idioma:** o `dc:language` (por exemplo, `en` vira `en-US`) é conferido com o idioma detectado no texto (`js/text/language.js`). Se forem o mesmo idioma, vale o declarado, o que preserva variantes como `pt-PT`. Se forem diferentes, vale o do texto, porque a declaração costuma estar errada em livros convertidos (um livro em português marcado como `en`). Sem detecção segura, vale o declarado.
3. Só os arquivos de texto do ZIP são descompactados (imagens e fontes ficam de fora).

Erros tratados, com mensagem no idioma da interface: arquivo que não é EPUB, ZIP corrompido, estrutura não reconhecida, EPUB com DRM (`META-INF/encryption.xml` com `EncryptedData`) e EPUB sem texto legível (só imagens).

## Estrutura do arquivo

```text
mimetype                    application/epub+zip (primeira entrada, sem compressão)
META-INF/container.xml      aponta para OEBPS/content.opf
OEBPS/content.opf           metadados, pacote do app, manifesto e ordem de leitura (spine)
OEBPS/nav.xhtml             sumário (EPUB 3 nav)
OEBPS/estilo.css            estilo simples, adaptável à tela do leitor
OEBPS/conteudo.xhtml        capítulo do material
OEBPS/traducao.xhtml        capítulo da tradução (somente se houver tradução)
```

## Metadados

São os mesmos do PDF (`generatePdfDocument`, em `js/pdf/exporter.js`):

| EPUB                           | Valor                                                   | Equivalente no PDF    |
| ------------------------------ | ------------------------------------------------------- | --------------------- |
| `dc:identifier`                | `urn:aprendendo-palavras:<id do pacote>`                | id dentro do pacote   |
| `dc:title`                     | título do material                                      | `title`               |
| `dc:language`                  | idioma de origem do material                            | —                     |
| `dc:creator`                   | `Aprendendo Palavras`                                   | `author`              |
| `dc:contributor`               | `Aprendendo Palavras <versão>`                          | `creator`             |
| `dc:subject`                   | `Aprendendo Palavras - <tipo>` no idioma da interface   | `subject`             |
| `dc:date` e `dcterms:modified` | data e hora da geração, em UTC (`AAAA-MM-DDThh:mm:ssZ`) | data de criação       |
| `ap:pacote`                    | pacote de dados codificado                              | propriedade do pacote |

Cada capítulo declara o próprio idioma (`xml:lang`): o material usa o idioma de origem e a tradução usa o idioma de destino. O sumário usa o idioma da interface.

## Conteúdo

O capítulo do material tem as mesmas partes do PDF, na mesma ordem:

- **Cabeçalho:** título, linha "TIPO · Idioma" e a faixa "Gerado em · Conteúdo · Revisar em".
- **Legenda** dos destaques "Revisar", quando houver.
- **Texto:** parágrafos, com títulos de seção (`looksLikeTitle`, a mesma regra do PDF) em `<h2>`, menos em Letra, Poema, Roteiro, Receita, Anotação e Diário (`hasSectionTitles`, Decisão 113), e trechos marcados destacados com a etiqueta "REVISAR". Com tradução alinhada, cada trecho aparece seguido da tradução, como no PDF bilíngue.
- **Versos** (Decisão 113; [`js/text/verse.js`](../js/text/verse.js)): nesses seis tipos, cada linha é um `<p>`, e a primeira depois de uma linha em branco leva `class="estrofe"`, com um espaço maior antes. Uma Letra com linhas de acordes é uma cifra: cada linha leva `class="cifra"` (largura fixa, `white-space: pre-wrap`, com os espaços no texto), e a de acordes, também `acordes`, que não se separa da linha seguinte na quebra de página. O estilo (`VERSE_STYLESHEET`) só entra no livro que tem um desses tipos. Numa tela estreita, uma linha longa ainda pode quebrar.
- **Frases e palavras:** lista numerada na ordem original, com contexto, significado, nota, última revisão e nível. Itens fracos ou vencidos ficam destacados e os favoritos aparecem numa seção própria. No EPUB do Caderno, o item já estudado num conteúdo mais antiga (P5f) leva `class="repetida"` e, por último, o aviso `<p class="detalhe repetida"><a href="sessao-N.xhtml">Palavra já estudada no Conteúdo N</a></p>`, com o link para o capítulo do conteúdo de origem (ver `FORMATO-CADERNO.md`).
- **Fonte** com link, **checklist** de estudo, **dica** de reabertura ("…selecione este EPUB.") e **rodapé** com o app e a versão.
- **Conteúdo avulso** com `tipoConteudo` (3.44.0, como no PDF): a linha do cabeçalho traz o nome do tipo ("DIÁRIO · Português"), e o título do capítulo também; os campos preenchidos vêm antes do corpo, em `<div class="campos">` com um `<p class="detalhe">Data: 2026-12-18</p>` por campo; o checklist não aparece; a dica passa a "Como abrir este arquivo", com "escolha "Abrir conteúdo salvo"".
- **Tradução (opcional):** capítulo à parte, com título "Tradução (Idioma)", uma descrição e a lista ou os parágrafos traduzidos ("—" para item sem tradução).

Os rótulos seguem o idioma da interface gravado no pacote (`idiomaInterface`), como no PDF.

### Marcas dos itens e seções numeradas (Prompt 26, feito)

`buildNotebookEpubFiles` aceita a opção `marcarItens`, desligada por padrão. Com ela (só no visualizador do Gerenciar Caderno (EPUB)), cada item leva o índice dele: `data-item="N"` no `<li>` de Palavras e Frases e `data-paragrafo="N"` no primeiro elemento de cada parágrafo do Texto (no texto com trechos "Revisar", o primeiro `<p>` do parágrafo; no texto alinhado, o primeiro `<div class="par">` dele). Os índices são os do mapa de páginas do PDF, e o visualizador põe a marca "Seção N" antes do primeiro item de cada página do mapa: as seções numeradas do EPUB são as páginas do PDF, com os mesmos itens (ver "Seções no EPUB" em [`FORMATO-CADERNO.md`](FORMATO-CADERNO.md)).

O EPUB baixado sai sem as marcas e sem as seções: o arquivo é o mesmo de antes do Prompt 26 (feito), e nenhum campo do formato mudou.

## Segurança e caracteres

- Todo o conteúdo do usuário passa pela template tag `html` de `js/core/dom.js`, que escapa `&`, `<`, `>`, `"` e `'`. Marcação colada pela pessoa aparece como texto e nunca é interpretada.
- Caracteres proibidos no XML 1.0 (controles como `U+0000`–`U+0008`, `U+000B`, `U+000C`, `U+000E`–`U+001F`, `U+FFFE`, `U+FFFF` e substitutos UTF-16 soltos) são removidos com `cleanXml`. Acentos, emoji, CJK, cirílico, grego, árabe e hebraico são mantidos.
- O texto é gravado em UTF-8.
- Na leitura, scripts, estilos, SVG e MathML dos capítulos são ignorados; só o texto é aproveitado.
- O visualizador do Gerenciar Caderno (EPUB) desenha só o EPUB gerado pelo app a partir do Caderno validado, nunca o arquivo enviado, e reconstrói cada capítulo por uma lista do que é permitido, sem scripts, estilos inline, quadros, formulários nem atributos de evento (ver `docs/ARQUITETURA.md`, "PWA, cache e segurança").

## Biblioteca: comparação e escolha

Um EPUB é um ZIP com regras fixas. A biblioteca escolhida só precisa compactar e descompactar o ZIP; o XHTML é montado e lido pelo próprio app.

| Critério    | **fflate 0.8.3** (escolhida)                | jszip 3.10               | epub-gen-memory 1.1                           |
| ----------- | ------------------------------------------- | ------------------------ | --------------------------------------------- |
| ES modules  | Nativo (`esm/browser.js`)                   | UMD/CommonJS             | CommonJS com 13 dependências                  |
| Tamanho     | ~8 KB minificado para `zipSync`/`unzipSync` | ~95 KB minificado        | Centenas de KB (ejs, htmlparser2, jszip etc.) |
| Leitura     | Sim (`unzipSync` com filtro)                | Sim                      | Não (só gera)                                 |
| Licença     | MIT                                         | MIT ou GPL-3.0           | MIT                                           |
| Manutenção  | Ativa (publicação em 2026)                  | Ativa                    | Sem atualização desde 2024                    |
| Privacidade | Só processa dados locais                    | Só processa dados locais | Baixa imagens remotas com `node-fetch`        |

**Por que o fflate:** é pequeno, nativo em ES modules, tem licença MIT simples, é mantido e faz as duas pontas (gerar e reabrir). Ele permite gravar o `mimetype` sem compressão (`level: 0`) como primeira entrada, que é o principal requisito do OCF, e descompactar só os arquivos de texto. Com isso, o controle do XHTML fica no app, o que garante o escape do conteúdo e a validade da estrutura.

**Carregamento:** a URL fica fixada em `CDN.fflate` (`js/config.js`), no jsDelivr, que já está liberado na Content-Security-Policy. O módulo só é importado quando a pessoa exporta ou abre um EPUB. O service worker guarda o arquivo no cache de bibliotecas (`CDN_FILES`). A mesma versão está fixada em `devDependencies`, e um teste confere se as duas versões coincidem.

## Validação

- `tests/epub-exporter.test.js` abre o ZIP gerado e confere: `mimetype` como primeira entrada, sem compressão e sem campo extra; `container.xml`; OPF com os metadados obrigatórios e o pacote; manifesto e spine consistentes; sumário (`nav`); XHTML bem formado; e o conteúdo equivalente ao PDF em cada modo.
- `tests/epub-importer.test.js` confere a ida e volta do pacote, EPUBs de outras fontes (caminhos relativos, HTML não estrito, idioma, sumário fora do texto) e os erros (não EPUB, corrompido, sem OPF, DRM, sem texto).
- `tests/review-screen-epub.test.js` confere a área de EPUB, o aviso para EPUB na área de PDF, o MP3 ignorado e o EPUB combinado.
- Arquivos de exemplo (texto com marcações e fonte, texto bilíngue alinhado, frases com progresso, palavras com favoritos e um texto com 3.000 parágrafos) passaram no [EPUBCheck](https://github.com/w3c/epubcheck) 5.4.0 sem erros nem avisos, e todos voltaram ao app com o pacote idêntico.

## Limitações

- Não há `toc.ncx` (EPUB 2). Leitores muito antigos, que só entendem EPUB 2, podem não mostrar o sumário.
- A aparência final depende do leitor; o layout se adapta à tela, enquanto o PDF tem página fixa.
- EPUBs com DRM não podem ser abertos. EPUBs só com imagens não têm texto para estudar.
- A edição do EPUB em outro programa pode remover o `ap:pacote`; nesse caso ele é lido como texto de outra fonte.

## Matriz de preservação (Estabilização 12b)

Os campos do pacote (título, corpo, camadas, tradução, revisão, tipo e campos do conteúdo avulso) estão na [matriz do pacote](FORMATO-PDF.md#matriz-de-preservação-estabilização-12b), com a coluna do EPUB. Os campos do Caderno (notas, etiquetas, modo de revisão, campos personalizados) estão na [matriz do Caderno](FORMATO-CADERNO.md#matriz-de-preservação-estabilização-12b). Esta matriz cobre o que é só do EPUB: onde cada dado fica no ZIP, o que o app lê de volta e o que se perde. Os nomes dos arquivos e das propriedades são os serializados. `sessao-N.xhtml` e os ids `sessaoN` do OPF continuam assim até o rebrand (Prompt 32), e as funções que os escrevem estão em `js/epub/exporter.js` e `js/epub/notebook.js`. Os testes são arquivos de `tests/`, sem o `.test.js`.

| Parte                                                                       | Onde                                         | Obrigatório                               | Ao reabrir pelo app                                                                                        | Ao refazer o Caderno                                                                                                                                                                  | Testes                                                                                                        |
| --------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `mimetype`                                                                  | Primeira entrada, sem compressão             | Sim (OCF)                                 | Sem ele, o ZIP não é reconhecido como EPUB                                                                 | Não usado                                                                                                                                                                             | `epub-exporter`, `epub-importer`                                                                              |
| `META-INF/container.xml`                                                    | Aponta para `OEBPS/content.opf`              | Sim                                       | Sem ele, "estrutura não reconhecida"                                                                       | Sem ele, o arquivo não é reconhecido                                                                                                                                                  | `epub-importer`, `notebook-recovery-epub-limits`                                                              |
| `ap:pacote`                                                                 | `<meta>` do OPF, prefixo `ap:`               | Sim nos materiais e no conteúdo avulso    | Devolve o pacote inteiro (`origem: pacote`), sem perda                                                     | Não se aplica                                                                                                                                                                         | `epub-importer`, `export-epub`, `content-standalone-epub`                                                     |
| `ap:caderno`                                                                | `<meta>` do OPF                              | Sim no Caderno                            | `leve`: pede o `.shn` ou o JSON; `completo`: confere a soma e abre `caderno.json`; outra versão é recusada | Sem o marcador, vale a identificação visível do painel (`painel-id`)                                                                                                                  | `notebook-copy`, `notebook-epub`                                                                              |
| `OEBPS/caderno.json`                                                        | Fora da ordem de leitura, `application/json` | Só no completo, gerado até a 3.55.0       | Volta idêntico se a soma SHA-256 bate; sem ele ou com a soma diferente, cópia quebrada                     | Ignorado: a recuperação lê só as páginas                                                                                                                                              | `notebook-copy`, `notebook-broken-copy`, `notebook-recovery`                                                  |
| `dc:identifier`                                                             | OPF                                          | Sim                                       | Não lido (o id está no pacote)                                                                             | Não usado (o id vem da identificação visível)                                                                                                                                         | `epub-exporter`                                                                                               |
| `dc:title`                                                                  | OPF                                          | Sim                                       | Só nos EPUBs de outras fontes (o título do texto livre)                                                    | Não usado (o título vem da capa)                                                                                                                                                      | `epub-exporter`, `epub-importer`                                                                              |
| `dc:language` e `xml:lang`                                                  | OPF e cada capítulo                          | Sim                                       | Só nos EPUBs de outras fontes, conferido com a detecção                                                    | O `xml:lang` do conteúdo vale quando a linha "Idioma: …" não é reconhecida                                                                                                            | `epub-importer`, `notebook-recovery`                                                                          |
| `dc:creator`, `dc:contributor`, `dc:subject`, `dc:date`, `dcterms:modified` | OPF                                          | Sim                                       | Não lidos                                                                                                  | Não usados                                                                                                                                                                            | `epub-exporter`                                                                                               |
| `conteudo.xhtml`                                                            | Capítulo do material                         | Sim nos materiais                         | Lido só sem o pacote, como texto livre                                                                     | Não se aplica                                                                                                                                                                         | `epub-exporter`, `epub-importer`                                                                              |
| `traducao.xhtml`                                                            | Capítulo da tradução                         | Só com tradução                           | Lido só sem o pacote                                                                                       | Não se aplica (no Caderno, a tradução fica no capítulo do conteúdo)                                                                                                                   | `epub-exporter`                                                                                               |
| `nav.xhtml`                                                                 | Sumário                                      | Sim                                       | Fica de fora do texto livre                                                                                | Lê as marcas "Fora do estudo" (`readOutOfStudy`); sem elas, `LOSSES.outOfStudy`                                                                                                       | `epub-exporter`, `review-mode-files`                                                                          |
| `capa.xhtml` e a imagem `cover-image`                                       | Caderno                                      | Capa sempre; imagem só com `imagemCapa`   | Não lida (a capa está no JSON)                                                                             | Título, criador, idioma, tipo e a imagem (PNG, JPEG ou WebP até o orçamento da capa); a imagem que falta, `LOSSES.epubCover`                                                          | `notebook-epub`, `notebook-recovery-epub-limits`                                                              |
| `painel.xhtml`                                                              | Caderno, entre a capa e o sumário            | Sim no Caderno                            | Não lido                                                                                                   | Datas, `versaoConteudo`, última revisão, modo de revisão, tipo, número de notas, a identificação e o calendário (dias de estudo)                                                      | `notebook-epub`, `notebook-copy`, `review-mode-files`, `notebook-recovery`                                    |
| `sessao-N.xhtml`                                                            | Um capítulo por conteúdo do Caderno          | Sim no Caderno                            | Não lido                                                                                                   | "CONTEÚDO N", "Título:", "Tipo:" (ou o rótulo antigo), cabeçalho de revisão, idioma, campos, etiquetas, o corpo e a Nota (pelo `<h1>` "Nota"); capítulo ausente, `LOSSES.epubChapter` | `notebook-epub`, `notebook-types-files`, `notebook-recovery`, `notebook-recovery-labels`, `content-note-epub` |
| `notas.xhtml`                                                               | Depois do último conteúdo                    | Só com a seção ligada e ao menos uma nota | Não lido                                                                                                   | Cada nota, pela estrutura; com a seção desligada, `LOSSES.notesHidden`                                                                                                                | `notes-files`                                                                                                 |
| `estilo.css`                                                                | Folha de estilo                              | Sim                                       | Ignorada                                                                                                   | Ignorada: a leitura não depende das classes                                                                                                                                           | `epub-exporter`, `notes-files`                                                                                |
| `data-item`, `data-paragrafo` e "Seção N"                                   | Só no visualizador do Gerenciar              | Não: o EPUB baixado não os leva           | Não se aplica                                                                                              | Não se aplica                                                                                                                                                                         | `notebook-epub-sections`, `epub-viewer`                                                                       |

**Limites ao ler:** só os arquivos de texto do ZIP são descompactados; a recuperação tem o teto de 120 MiB e o orçamento da capa descritos em "Limites ao refazer o Caderno". DRM (`encryption.xml`), ZIP corrompido e EPUB só com imagens são recusados com mensagem (`epub-importer`, `notebook-recovery`).

**Perdas aceitas no EPUB:** reaberto pelo pacote ou pela cópia íntegra, nada se perde. Ao refazer o Caderno pelas páginas, valem as perdas de `ALWAYS_LOST` e as do arquivo (capa e capítulos), sem as perdas que só o PDF tem (sinais tipográficos e texto em imagem). A fidelidade medida é de 48 dos 49 campos nos 8 idiomas da interface ([`FORMATO-CADERNO.md`](FORMATO-CADERNO.md#refazer-o-caderno-a-partir-dos-conteúdos-prompt-11-feito)).
