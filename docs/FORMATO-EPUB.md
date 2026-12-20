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
- Conteúdo avulso (3.44.0): os campos opcionais `tipoConteudo` e `campos` do pacote, descritos em `FORMATO-PDF.md` ("Conteúdo avulso"), vão no mesmo pacote e voltam iguais ao reabrir em "Abrir conteúdo salvo".

### EPUB do Caderno de Estudos

O EPUB do Caderno (`js/epub/notebook.js`) reaproveita o XHTML, o estilo e o conteúdo dos materiais e acrescenta capa (`capa.xhtml`, com a imagem como `cover-image` quando houver), painel de estudo (`painel.xhtml`, com os mesmos dados e a mesma ordem do PDF, entre a capa e o sumário; a seção de revisões termina com `<li>Modo de revisão: …</li>`, E01; a seção "Sobre o Caderno" tem `<li>Tipo: …</li>`, E03, também na capa), sumário (`nav.xhtml`, também na ordem de leitura) e um capítulo por lição. O painel termina com o calendário de estudo (P9c): uma `<table class="calendario">` sem script, com os dias da semana em `<th scope="col">`, uma linha por semana, o "x" nos dias de estudo, hoje em `<strong>` e o rótulo completo de cada dia em `title`, legível sem cor e sem CSS e com o mesmo período do PDF. No `nav`, cada lição mostra "Conteúdo {n} · Tipo · nome" (o nome do tipo da lição, E03; sem o campo, o nome do modo), "Revisar em <data por extenso>" e as marcas "Atrasada", "Para hoje", "Pendente" e "Fora do estudo" (E01, `class="marca marca-foraDoEstudo"`, só nas lições com `estudar: false`) em `<span>` dentro do link (o `li` continua só com o `a`, como o EPUB exige). Os capítulos começam por `<p class="etiqueta-caderno">CONTEÚDO N</p>`, `<h1>Título: …</h1>` e `<p class="tipo-conteudo">Tipo: Diário</p>` (Decisões 80 e 81c, 3.46.0; antes, "LIÇÃO N · TIPO" e o título sem rótulo, que a recuperação lê até o Prompt 33, só nos rótulos) e, depois da linha do idioma, um `<p class="campo-licao">Rótulo: valor</p>` por campo preenchido do tipo atual e `<p class="etiquetas-licao">Etiquetas: a · b</p>` (E03), mas os arquivos continuam `sessao-N.xhtml` (e os ids do OPF, `sessaoN`): são nomes internos, que a pessoa não vê, e ficam como estão até o rebrand (fase Q2), como o campo `sessoes` do JSON. O marcador do Caderno vai na propriedade `ap:caderno` do OPF (`aprendendo-palavras:caderno:v1:leve:…` ou `…:completo:…`), e o importador o procura antes do pacote de material. No EPUB leve, o marcador só identifica o Caderno, e o app pede o JSON. No completo (P10), o marcador leva também a soma SHA-256, e a cópia do JSON vai no arquivo `OEBPS/caderno.json`, declarado no manifesto como `application/json` e fora da ordem de leitura; o próprio ZIP do EPUB compacta o arquivo, e o importador confere a soma byte a byte antes de abrir. O painel termina com a identificação visível (`aprendendo-palavras · <id> · v<versão> · <data>`) em `<p class="painel-id">`. Estrutura, teto medido e comparação com o PDF em [`FORMATO-CADERNO.md`](FORMATO-CADERNO.md).

#### Limites ao refazer o JSON

A recuperação pelas páginas lê em etapas `META-INF/container.xml`, o OPF indicado e os capítulos do `spine` na ordem declarada. Dispensa a cópia JSON, folhas de estilo e imagens avulsas. O teto acumulado de 120 MiB descompactados reserva espaço para a marcação e o escape do texto. Com 500 conteúdos de 39.000 caracteres, o JSON de 19.790.473 bytes gerou 20.237.805 bytes de estrutura e texto com a letra “a” e 98.237.805 com “&”. O teto limita a extração, sem garantir um máximo de memória para o DOM. Um EPUB muito expandido pode excedê-lo mesmo se o JSON couber.

Apenas a imagem indicada na página de capa (PNG, JPEG ou WebP) tem orçamento separado. O tamanho máximo em bytes é três vezes a parte inteira de (2.097.152 menos o comprimento do prefixo da URL de dados) dividido por quatro, para acomodar o Base64. Uma capa ausente quando referenciada, incompatível ou grande demais entra na lista de perdas, assim como capítulos ausentes. O app recusa um ZIP ilegível, entradas selecionadas duplicadas, tamanhos inconsistentes ou excesso de texto. A recuperação continua parcial e depende de identificar o Caderno e recuperar conteúdo.

#### Seção de notas (E02)

Na exportação, com a seção ligada e pelo menos uma nota, o capítulo `notas.xhtml` vem depois da última lição, no spine e no `nav` (a entrada “Notas”, com uma linha “Nota N · título” para cada nota, em `notas.xhtml#nota-N`). Cada nota é uma `<section id="nota-N">` com a etiqueta, o título em `<h2>`, a linha `<p class="nota-meta">` e o corpo: os títulos do Markdown em `<h3>` a `<h5>`, parágrafos com `<br/>` entre as linhas, `<strong>` e `<em>`, `<ul>`, `<ol start="N">` e a lista de checkbox em `<ul class="tarefas">`, com o marcador `<span class="tarefa">[ ]</span>` em texto (sem `<input>`, que o EPUB não precisa). O link interno aponta para `sessao-N.xhtml` ou `notas.xhtml#nota-N` e leva o rótulo `<span class="nota-destino"> (Conteúdo 3 · Yesterday)</span>` dentro do `<a>`, para a recuperação; o link quebrado e o externo ficam como texto. O estilo da seção (`.nota-meta`, `.nota-destino`, `.tarefas`) só entra no `estilo.css` quando há notas. A recuperação lê o capítulo pela estrutura, não pelas classes.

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
- **Texto:** parágrafos, com títulos de seção (`looksLikeTitle`, a mesma regra do PDF) em `<h2>` e trechos marcados destacados com a etiqueta "REVISAR". Com tradução alinhada, cada trecho aparece seguido da tradução, como no PDF bilíngue.
- **Frases e palavras:** lista numerada na ordem original, com contexto, significado, nota, última revisão e nível. Itens fracos ou vencidos ficam destacados e os favoritos aparecem numa seção própria. No EPUB do Caderno, o item já estudado numa lição mais antiga (P5f) leva `class="repetida"` e, por último, o aviso `<p class="detalhe repetida"><a href="sessao-N.xhtml">Palavra já estudada no Conteúdo N</a></p>`, com o link para o capítulo da lição de origem (ver `FORMATO-CADERNO.md`).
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

## Planejamento de verificação

Na [Estabilização 12](../prompts/estabilizacao/abertos/12-funcionalidades.md), ligar este contrato às funcionalidades e aos testes de preservação. Distinguir dados serializados, representação visível, recuperação e perdas aceitas. Registrar campos inaplicáveis ao formato. Este planejamento mantém a versão e os marcadores atuais.
