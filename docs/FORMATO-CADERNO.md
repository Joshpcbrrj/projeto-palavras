# Formato do Caderno de Estudos (JSON)

O Caderno de Estudos reúne conteúdos com revisão opcional por conteúdo. O JSON descrito aqui é a fonte dos dados. Desde a 3.55.0, o **arquivo principal** é o [`.shn`](FORMATO-SHN.md), que leva dentro este mesmo JSON com as imagens à parte; o JSON sozinho continua disponível e, de imagem, guarda só a capa (Decisão 110). O PDF e o EPUB são gerados a partir dos dados, para ler e estudar, e saem **leves**: sem a cópia dos dados, para baixar junto com o `.shn` ou o JSON. Até a 3.55.0 também saía o **completo**, com a cópia do JSON compactada e protegida por soma de verificação. O app não o gera mais (3.56.0, Decisão 110), mas abre os já baixados até a 4.0.0. O site não guarda o Caderno: os arquivos só existem no aparelho da pessoa.

**Termo:** a interface, o PDF e o EPUB chamam cada parte do Caderno de **Conteúdo** desde a 3.46.0 (Decisões 80 e 81). O corpo é o **Texto**. Até o Prompt 33 a recuperação aceita também o rótulo antigo “Lição”. Os nomes internos continuam com "sessão" até o rebrand (fase Q2): o campo do JSON é `sessoes`, as funções são `appendLesson` e semelhantes, e os capítulos do EPUB são `sessao-N.xhtml`. O formato não mudou com a troca do nome.

Implementação: modelo em [`js/study/notebook.js`](../js/study/notebook.js), montagem do conteúdo em [`js/study/notebook-content.js`](../js/study/notebook-content.js), cópia embutida (leve ou completa) em [`js/study/notebook-copy.js`](../js/study/notebook-copy.js), PDF em [`js/pdf/notebook.js`](../js/pdf/notebook.js) e EPUB em [`js/epub/notebook.js`](../js/epub/notebook.js). Criar, converter e incrementar (P5, Prompt 12 (feito)) ficam em [`js/study/notebook-material.js`](../js/study/notebook-material.js), com a leitura do Caderno enviado em [`js/services/uploaded-notebook.js`](../js/services/uploaded-notebook.js) e as telas em [`js/ui/notebookActions.js`](../js/ui/notebookActions.js) e [`js/ui/addToNotebook.js`](../js/ui/addToNotebook.js). A revisão pelas telas de estudo (P6, Prompt 22 (feito)) fica em [`js/study/lesson-review-flow.js`](../js/study/lesson-review-flow.js) e [`js/ui/lessonReview.js`](../js/ui/lessonReview.js); o Gerenciar Caderno (P8, Prompts 24 a 26 (feitos)), em [`js/study/notebook-manage.js`](../js/study/notebook-manage.js) e [`js/study/manage-session.js`](../js/study/manage-session.js), com as telas do PDF e do EPUB.

## Estrutura (versão 1)

```jsonc
{
  "app": "aprendendo-palavras", // obrigatório, igual a APP.id
  "formato": "caderno", // obrigatório
  "versao": 1, // versão do formato; só a atual é aceita
  "versaoConteudo": 3, // começa em 1 e soma 1 a cada incremento
  "id": "…", // identificador do Caderno (crypto.randomUUID quando disponível); A-Z, a-z, 0-9, ".", "-" e "_", até 100 caracteres
  "titulo": "Inglês básico", // obrigatório, até 200 caracteres
  "idioma": "en", // obrigatório: só o idioma-base (IDIOMAS_BASE), escolhido ao criar e fixo depois (Decisão 22)
  "tipo": "musica", // opcional (E03): tipo do Caderno (NOTEBOOK_TYPES); sem o campo, "idiomas"
  "criador": "Ana", // opcional, até 200 caracteres
  "imagemCapa": "data:image/png;base64,…", // opcional: PNG, JPEG ou WebP em data URL, até 2 MB
  "revisao": { "modo": "intervalo", "dias": 7 }, // opcional (E01): modo de revisão; sem o campo, a escada
  "dataCriacao": "2026-12-03", // AAAA-MM-DD
  "dataAtualizacao": "2026-12-05", // AAAA-MM-DD, muda a cada incremento
  "ultimaRevisao": null, // AAAA-MM-DD da última revisão concluída no app, ou null
  "diasEstudo": ["2026-12-03", "2026-12-05"], // dias de estudo, em ordem e sem repetição
  "recuperadoEm": "2026-12-05", // opcional: AAAA-MM-DD em que o JSON foi refeito a partir dos conteúdos (Prompt 11, feito)
  "copiaQuebradaEm": "2026-12-05", // opcional: AAAA-MM-DD do registro da cópia quebrada (Prompt 11, feito)
  "avisosCopiaQuebrada": 2, // opcional: downloads que ainda mostram o aviso (0 a 3); exige copiaQuebradaEm
  "notasAtivas": false, // opcional (E02): seção "Notas" no PDF e no EPUB; sem o campo, ligada
  "notas": [
    // opcional (E02): notas pessoais, na ordem de criação; sem o campo, nenhuma
    {
      "id": "…", // mesmo padrão do id do Caderno; único entre as notas
      "titulo": "Diário", // obrigatório, até 200 caracteres
      "markdown": "Hoje revisei [a viagem](#licao:… \"Conteúdo 1 · Viagem\").", // até 10.000 caracteres
      "dataCriacao": "2026-12-10",
      "dataEdicao": "2026-12-11", // não anterior à dataCriacao
      "edicoes": 2, // inteiro, 0 ou mais
    },
  ],
  "sessoes": [
    {
      "id": "…", // único dentro do Caderno
      "modo": "palavras", // palavras, frases ou texto; igual a conteudo.tipo
      "titulo": "Viagem",
      "dataCriacao": "2026-12-03",
      "horaCriacao": "18:56", // HH:MM, hora local da criação do conteúdo
      "dataRevisao": "2026-12-04", // próxima revisão
      "etapaRevisao": 0, // índice em ETAPAS_REVISAO
      "tipo": "letra", // opcional (E03): tipo do conteúdo (LESSON_TYPES), compatível com o modo; sem o campo, o próprio modo
      "estudar": false, // opcional (E01): "Estudar este conteúdo"; sem o campo, vale true
      "etiquetas": ["violão", "anos 60"], // opcional (E03): até 20, de 1 a 40 caracteres
      "campos": { "artista": "The Beatles", "ano": 1965 }, // opcional (E03): campos do catálogo (LESSON_FIELDS)
      "notaConteudo": "Levar **avental**.", // opcional (3.50.0): a Nota do conteúdo, em Markdown simples, até 10.000 caracteres
      "conteudo": {
        // o mesmo pacote do PDF e do EPUB (docs/FORMATO-PDF.md, versão 3),
        // com "revisao": null, porque a revisão fica no conteúdo;
        // "idioma": "en-GB" é a variante do conteúdo (IDIOMAS), com a base do Caderno
      },
    },
  ],
}
```

- **Datas:** sempre `AAAA-MM-DD`, na data local, sem horário e sem fuso. A única hora do formato é a `horaCriacao` de cada conteúdo (`HH:MM`, hora local, de 00:00 a 23:59).
- **Conteúdo:** o `conteudo` é o pacote de `js/contracts/package.js` (itens ou texto, contextos, significados, notas, favoritos, marcações, tradução e `progresso` por item). Não existe um segundo modelo de material.
- **Ordem dos conteúdos:** é a ordem do array `sessoes`.
- **Idioma (Decisão 22):** o `idioma` do Caderno guarda só o idioma-base (`"en"`, `"pt"`, `"es"`… de `BASE_LANGUAGES`, em `js/config.js`), escolhido ao criar e que não muda depois. Cada conteúdo guarda a variante em `conteudo.idioma` (`"en-US"`, `"en-GB"`, `"pt-BR"`, `"pt-PT"`), e, no Caderno de Idiomas (ou sem `tipo`), a base dela precisa ser o `idioma` do Caderno (nos outros tipos, cada conteúdo tem o próprio idioma, Decisão 64; ver "Tipos de Caderno e de conteúdo"): `validateNotebook` recusa um conteúdo de outra base ("O idioma de um conteúdo não é o idioma do Caderno.") e `appendLesson` recusa o material ("Este material está em espanhol; este Caderno é de inglês. Crie outro Caderno para ele."). A mudança entrou na v1 dentro da janela da Decisão 13, com o Prompt 12 (feito); um Caderno com `idioma` de variante (`"en-US"`) é recusado como idioma não suportado.
- **Nível por item (Decisão 23):** o nível de cada item fica em `conteudo.progresso[k].nivel`: `forte` = "Entendi", `fraca` = "Revisar", os mesmos termos do estudo avulso. A sessão de erros (Decisão 108) muda só esse nível, ou as `marcacoesTexto` no Texto, e mantém as datas.
- **Imagem de capa:** só data URL de imagem, para não carregar nada de outro site.
- **Limites:** arquivo JSON até 20 MB, até 500 conteúdos e até 3650 dias em `diasEstudo`.
- **Identificador:** o `id` só aceita letras latinas sem acento, números, ponto, hífen e sublinhado, até 100 caracteres (P10). Ele sai como texto visível no PDF e no EPUB, que precisa continuar texto em qualquer idioma. A regra entrou dentro da janela da Decisão 13, antes da criação de Cadernos no app.
- **Cópia quebrada (Prompt 11, feito):** `copiaQuebradaEm` e `avisosCopiaQuebrada` são opcionais e só aparecem depois que um arquivo do Caderno com a cópia do JSON quebrada foi aberto junto com os dados. Entraram na v1 dentro da janela da Decisão 13; ver "Cópia quebrada" abaixo.
- **Caderno refeito (Prompt 11, feito):** `recuperadoEm` é opcional e só aparece no Caderno refeito a partir dos conteúdos do PDF ou do EPUB. Entrou na v1 dentro da janela da Decisão 13; ver "Refazer o Caderno a partir dos conteúdos" abaixo.
- **Modo de revisão e "Estudar este conteúdo" (E01, Decisão 53):** `revisao` e `estudar` são opcionais (Caderno v1, só campos opcionais desde o Prompt 12 (feito)). Ver "Modo de revisão e Estudar este conteúdo" abaixo.
- **Notas pessoais (E02, Decisão 57):** `notasAtivas` e `notas` são opcionais. Ver "Notas pessoais" abaixo.
- **Tipos, campos e etiquetas (E03, Decisões 55, 64 e 69):** `tipo` do Caderno e `tipo`, `etiquetas` e `campos` do conteúdo são opcionais. Ver "Tipos de Caderno e de conteúdo" abaixo.
- **Nota de cada conteúdo (Prompt 3, parte 2b; Decisão 101):** `notaConteudo` do conteúdo é opcional. Ver "Nota de cada conteúdo" abaixo.
- **Campos do histórico (P9b):** `ultimaRevisao`, `diasEstudo` e `horaCriacao` são obrigatórios na versão 1. Entraram antes da criação de Cadernos no app (Prompt 12, feito), dentro da janela da Decisão 13; ver "Histórico de estudo" abaixo.

## Relação entre JSON, PDF e EPUB

| Arquivo              | Papel                                                                                                            | Fase    |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- | ------- |
| `.shn`               | Arquivo principal: os dados, as imagens e o progresso ([formato](FORMATO-SHN.md)).                               | 4c      |
| JSON                 | Os dados num arquivo de texto. De imagem, só a capa. Sempre oferecido para download.                             | P3, P10 |
| PDF ou EPUB          | Para ler e estudar. Só a identificação do Caderno (leve); para revisar no app, abre-se o `.shn` ou o JSON junto. | P10     |
| PDF ou EPUB completo | Só leitura, até a 4.0.0: os baixados até a 3.55.0, com a cópia do JSON compactada e a soma SHA-256.              | P4, P10 |

**O que guardar:** o `.shn` ou o JSON. Um PDF ou EPUB sozinho não guarda o Caderno. Quem tem só um completo antigo deve abri-lo e usar "Salvar meu Caderno" antes da 4.0.0.

O arquivo enviado nunca é alterado: cada incremento, revisão ou edição gera uma versão nova para download, com `versaoConteudo` somado e `dataAtualizacao` atualizada. Conteúdo nova, edição e recuperação somam dentro da própria operação (uma ação, um download). A revisão e o Gerenciar usam a regra única `newNotebookVersion` (ver "Revisar um conteúdo"): a versão nova é a do arquivo enviado + 1, uma vez por download.

O JSON é sempre a fonte: ao revisar ou editar o Caderno, pelo PDF ou pelo EPUB, o app atualiza primeiro o JSON e avisa "JSON de jornada atualizado". O PDF e o EPUB novos são gerados a partir desse JSON, e nunca do arquivo enviado (fase P6).

## Arquivos visíveis (PDF e EPUB)

A montagem dos dados (`buildNotebookContent`) é a mesma nos dois formatos, então as informações e a ordem são iguais:

1. **Capa:** "Caderno de Estudos", imagem (ou capa padrão com o título), título, criador, idioma (o nome do idioma-base, como "Inglês"), tipo ("Tipo: Música", com " · Misto" quando calculado; sempre presente, inclusive "Tipo: Idiomas"), datas de criação e de atualização, `versaoConteudo`, número de conteúdos ("Conteúdos: N") e o link do app (`homepage` do package.json).
2. **Painel de estudo** (P9b), antes do sumário, montado uma vez em `buildDashboard`:
   - "Situação em <data de geração por extenso>", com a nota de que o arquivo não se atualiza sozinho: tudo vale para essa data.
   - **Sobre o Caderno:** criado em, atualizado em, versão do conteúdo, criador (se houver), idioma (o nome do idioma-base), tipo (a mesma linha da capa) e número de conteúdos (também na capa).
   - **Estudo:** última revisão no app (ou "Nenhuma revisão concluída no app"), sequência atual, recorde, total de dias de estudo e "Estudo interrompido em", quando a sequência está zerada, com a nota "Aberturas do arquivo fora do app não são registradas.".
   - **Revisões:** status do caderno, conteúdos atrasados, para hoje, próxima revisão (a data mais próxima entre os conteúdos na revisão, atrasadas e de hoje incluídas; Prompt 20 (feito)), "Modo de revisão" (E01: "Escada", "A cada N dias" ou "Sem revisão", sempre presente e por último) e, quando o fluxo que gerou o arquivo informa o evento (conteúdo novo ou editado, Prompts 12 e 13 (feitos)), o aviso de revisões pendentes. Sem o evento, o aviso não aparece: o JSON não diz se um conteúdo acabou de ser editada.
   - **Calendário de estudo** (P9c), a última seção, logo antes do sumário: as últimas 12 semanas completas (a última com a data de geração), um quadrado por dia, montadas uma vez em `buildCalendar`. Cada linha é uma semana, com o mês na primeira linha e na linha em que um mês começa (com o ano na primeira linha e em janeiro), e o cabeçalho com os dias da semana, começando no primeiro dia do idioma da interface. Os dias de estudo levam um "x" (texto Latin-1, legível impresso e sem cor, e lido pela recuperação do Prompt 11 (feito)); hoje fica em destaque (borda grossa e número em negrito); os dias que ainda não chegaram ficam sem marca. Acima, "Período: de <início> a <fim>"; abaixo, a legenda "x = dia de estudo · em destaque = hoje". As revisões agendadas não entram na grade: as datas ficam no sumário.
   - **Arquivos do Caderno** (P10), no rodapé da área de metadados, logo antes do calendário: a nota de que o arquivo é só para ler e de que o Caderno fica no `.shn` ou no JSON, e "Para revisar no app, abra o .shn ou o JSON deste Caderno.". Depois de uma cópia quebrada (Prompt 11, feito), o aviso reforçado vem primeiro: "Na última vez, a cópia do seu JSON de progresso foi quebrada. Evite abrir ou converter o arquivo fora do app para impedir o problema.". A seção termina com a **identificação visível**, sem rótulo traduzido e só com caracteres latinos: `aprendendo-palavras · <id> · v<versaoConteudo> · <AAAA-MM-DD> · <leve|completo>` (data de geração e modo do arquivo; o app só grava `leve`, e `completo` está nos arquivos de até a 3.55.0, com uma cópia a perder). No PDF ela continua texto em qualquer idioma da interface (o texto fora do Latin-1 é desenhado como imagem), e o texto de página sobrevive a "imprimir como PDF" e a conversões: o Prompt 11 (feito) usa essa linha para reconhecer o Caderno quando a cópia embutida se perdeu.
   - As datas saem por extenso, com o dia da semana, no idioma da interface. As seções ficam numa lista, na ordem: Sobre o Caderno, Estudo, Revisões, Arquivos do Caderno e Calendário de estudo.
   - No PDF, o painel é uma página própria depois da capa, e o calendário ocupa a página seguinte, sozinho, então a grade nunca se divide; no EPUB, o painel e o calendário (uma tabela simples, com o rótulo completo de cada dia em `title`) ficam no capítulo `painel.xhtml`, entre a capa e o sumário na ordem de leitura e com uma entrada no `nav`.
3. **Sumário** (P9c): cada conteúdo com "Conteúdo {n} · Tipo · nome" (o nome do tipo do conteúdo, como "Letra"; sem o campo `tipo`, o nome do modo) (a chave `Conteúdo {n}` respeita a ordem de cada idioma, como "内容 1"; até a 3.45.0, "Lição {n}", Decisão 80) e, abaixo, "Revisar em <dia da semana, data completa>". Os conteúdos atrasados e os de hoje, na data de geração, levam uma marca colorida com texto ("Atrasada" ou "Para hoje"), e as duas levam também "Pendente" quando há dia de estudo registrado hoje (`diasEstudo`) e `ultimaRevisao` não é hoje: o dia veio de um conteúdo novo ou editado, sem revisão. Como `ultimaRevisao` é do Caderno (e `recordLessonReview` a preenche), uma revisão concluída hoje tira o "Pendente" de todos os conteúdos, inclusive dos que continuam atrasados ou para hoje. O conteúdo com `estudar: false` (E01) leva só a marca "Fora do estudo", em qualquer modo, e nenhuma de atrasada ou de hoje. A classificação vem de `reviewMarks`, que usa `reviewSummary`. A data de criação fica só no cabeçalho de cada conteúdo. No PDF, cada linha é um link interno para a página inicial do conteúdo e mostra o número da página, e as marcas são etiquetas com fundo colorido e o texto em maiúsculas; no EPUB, é o `nav` do livro, com as marcas em `<span class="marca marca-…">` dentro do link, com borda e texto, legíveis sem cor.
4. **Conteúdos:** cada um começa numa página nova (PDF) ou num capítulo próprio (EPUB), com a etiqueta "CONTEÚDO N", a linha "Título: …" e a linha "Tipo: …" (o nome do tipo do conteúdo, como no sumário; até a 3.45.0, a etiqueta "LIÇÃO N · TIPO" e o título sem rótulo), o cabeçalho "Criado em", "Revisar em", "Etapa" (N/6) e "Intervalo" (no modo intervalo, os dias do Caderno) e, logo abaixo, a variante do conteúdo ("Idioma: Inglês (Reino Unido)", Decisão 22), seguida dos campos preenchidos do tipo atual ("Artista: The Beatles", na ordem do catálogo) e da linha "Etiquetas: violão · anos 60" (E03). O sumário não mostra a variante. O conteúdo usa o mesmo desenho dos materiais avulsos (itens com significado, contexto, nota e destaque "Revisar", texto com marcações, favoritos, fonte e tradução). Quando há itens destacados, a legenda é "Revisar: itens destacados precisam de atenção na próxima revisão.", a mesma dos materiais avulsos. Os itens já estudados num conteúdo anterior levam a marca das palavras repetidas (ver "Palavras repetidas entre conteúdos").

No PDF, a numeração "Página X de N" é aplicada depois da geração completa, e o texto em latim continua selecionável. Russo, japonês, chinês e coreano são desenhados como imagem pelas fontes do sistema (`js/pdf/raster.js`), como nos PDFs avulsos; os dados exatos ficam no JSON (e na cópia do Caderno completo). A identificação visível do painel é só latina e continua texto em qualquer idioma. O EPUB guarda todo o texto em XHTML, com `xml:lang` de cada conteúdo.

`generateNotebookDocument` também devolve, para cada conteúdo, a página de início e de fim no PDF e o mapa de páginas do conteúdo (ver "Gerenciar Caderno").

### O nome dos arquivos

Regra da E10 (Decisão 70), em [`js/study/notebook-name.js`](../js/study/notebook-name.js). O JSON, o PDF, o EPUB e o ZIP do mesmo download têm sempre o mesmo nome-base (`nomeBase` em `generateNotebookFile` e `generateNotebookZip`):

- **Caderno aberto de um arquivo** (card "Cadernos abertos" da tela Revisar, Gerenciar Caderno e "Adicionar ao caderno"): o nome do arquivo aberto, sem a extensão (`meu-ingles.json` → `meu-ingles.json`, `.pdf`, `.epub` e `.zip`), para a pessoa reconhecer e substituir o arquivo que já tem. O sufixo que o navegador acrescenta a cópias (`meu-ingles (1).json`) e os pontos e espaços do fim saem. Com o PDF ou o EPUB completo aberto junto com o JSON da mesma versão, vale o nome do JSON, o arquivo principal (Decisão 11; `openedFileName`).
- **Caderno novo** (criar ou converter) **ou renomeado no app:** `caderno_<título>` (`notebookBaseName`), com o título reduzido por `slug` (até 30 caracteres; título só em escrita não latina vira `estudo`), **sem data nem hora**. O `versaoConteudo` e as datas continuam dentro do arquivo.
- **Nome aberto que não serve** cai em `caderno_<título>`: sem a extensão `.json`, `.pdf` ou `.epub` (alguns seletores de arquivo do celular dão um nome genérico; hoje esses arquivos já são recusados antes, pelo tipo), vazio, com mais de 200 caracteres, com caractere que o sistema recusa (`<>:"/\|?*` e controles) ou reservado do Windows (`CON`, `NUL`, `COM1`…).

O nome do arquivo aberto é dado da sessão da tela e **nunca vai para o JSON**: o Caderno não ganhou campo. Os materiais avulsos (PDF, EPUB e MP3 fora do Caderno) continuam com o padrão `<prefixo>_<título>_<AAAA-MM-DD>_<HHhMM>`.

**"Renomear"** (Decisão 70c), desde a E12 dentro do **"Editar Caderno"** (Decisão 73): botão no card de cada Caderno aberto e no Gerenciar (PDF e EPUB), que abre o diálogo "Editar Caderno" (`js/ui/editNotebook.js`, por `openDialog`, com o título, o criador e o tipo) com o título atual e a validação de `renameNotebook` (vazio ou com mais de 200 caracteres é recusado, com a mensagem no próprio diálogo). Não conta como dia de estudo; a versão nova sai uma vez por download (`newNotebookVersion`). No card, o Caderno ganha o selo "Editado" até o JSON ser baixado (`applyOpenNotebookEdit`); no Gerenciar, a alteração "Caderno renomeado: <título>" (ou "Caderno editado: <título> · tipo <tipo>", quando o tipo ou o criador também mudam) entra na lista e no "Desfazer", e desfazer volta ao nome do arquivo aberto. Depois de renomear, os downloads saem como `caderno_<título novo>`.

### Imagem da capa

A capa só aceita imagem embutida (data URL PNG, JPEG ou WebP, até 2 MB). Por isso a geração nunca faz requisição a outro site, e nenhum conteúdo do Caderno sai do navegador. Se a imagem estiver corrompida (base64 inválido ou bytes que não correspondem ao formato declarado), o arquivo é gerado com a capa padrão e a geração devolve um aviso; a falha da imagem nunca impede o PDF ou o EPUB.

## Cópia embutida (P10)

Implementação em [`js/study/notebook-copy.js`](../js/study/notebook-copy.js). O marcador fica:

- **PDF:** nas propriedades do documento (Keywords), como o pacote dos materiais.
- **EPUB:** no OPF, na propriedade `ap:caderno` (ao lado de onde os materiais usam `ap:pacote`).

```text
aprendendo-palavras:caderno:v1:leve:<id>:<versaoConteudo>:<AAAA-MM-DD>
aprendendo-palavras:caderno:v1:completo:<id>:<versaoConteudo>:<AAAA-MM-DD>:<sha256>[:<base64>]
```

- **Leve:** só a identificação (id, `versaoConteudo` e data de geração). Ao reabrir, o app reconhece o Caderno e pede o `.shn` ou o JSON correspondente.
- **Completo no PDF (só leitura, até a 3.55.0):** o JSON compacto do Caderno, compactado com o deflate do fflate (nível 9) e em base64, depois da soma SHA-256 (hexadecimal, pelo `crypto.subtle`) do JSON sem compactação.
- **Completo no EPUB (só leitura, até a 3.55.0):** o marcador leva a identificação e a soma, e o JSON vai como arquivo `OEBPS/caderno.json` (declarado no manifesto como `application/json`, fora da ordem de leitura), que o ZIP do EPUB já compacta.

A leitura dos completos é conferida com arquivos reais da 3.55.0 (`tests/fixtures/caderno-completo-3.55.0.*`) e com os que `tests/helpers/notebook-copy.js` monta.

O marcador é diferente do dos materiais (`aprendendo-palavras:v3:`), então um Caderno nunca é confundido com um material avulso.

| Função                                              | O que faz                                                                                                     |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `lightCopy(caderno, { hoje })`                      | O marcador do PDF e do EPUB gerados: `{ modo, identificacao, marcador }`.                                     |
| `readNotebookMarker(texto)`                         | Lê o marcador, sem abrir a cópia. `null` sem marcador.                                                        |
| `openNotebookCopy(marcador, { json, inflateSync })` | Leve: devolve só a identificação. Completo: descompacta, confere a soma e a identificação e valida o Caderno. |
| `decodeNotebook(texto, opcoes)`                     | `readNotebookMarker` e `openNotebookCopy` de uma vez.                                                         |
| `identificationText` e `readVisibleIdentification`  | Escrevem e leem a identificação visível do painel, com o modo do arquivo.                                     |

**Reabertura:**

- Marcador de outra versão: recusado com a mensagem de versão, sem migração.
- Soma diferente (cópia editada ou corrompida), identificação que não bate com o JSON da cópia ou cópia ausente (marcador completo sem os dados ou sem a soma, EPUB sem `caderno.json`, ou arquivo sem marcador mas com a identificação visível de um Caderno completo, como um PDF impresso de novo ou um EPUB convertido): é a **cópia quebrada** (ver abaixo). O arquivo não é recusado.
- Arquivo sem marcador com a identificação visível de um Caderno leve: continua leve ("Aguardando o Caderno"), porque não havia cópia a perder. Uma identificação sem o modo (arquivo anterior ao Prompt 11 (feito)) conta como completo.
- Uma cópia que descompacta para mais de 20 MB é recusada sem esgotar a memória (o deflate escreve num espaço fixo de 20 MB).
- Caderno leve sozinho: entra na lista "Cadernos abertos" como "Aguardando o Caderno", com o aviso "Este arquivo é só para ler. Para revisar, abra também o .shn ou o JSON deste Caderno.". Quando o `.shn` ou o JSON do mesmo `id` é aberto, antes ou depois, o leve deixa de aguardar e fica registrado como um dos arquivos daquele Caderno (`js/study/open-notebooks.js`).

### Cópia quebrada (Prompt 11, feito)

Quando a cópia do JSON embutida num Caderno completo foi quebrada (o arquivo foi convertido ou editado fora do app), o importador devolve uma entrada própria (`arquivo: "quebrado"`, com `motivo` `copiaAlterada` ou `copiaAusente`) em vez de recusar o arquivo:

- **Na hora:** o app avisa "A cópia do JSON deste Caderno foi quebrada: provavelmente o arquivo foi convertido ou editado fora do app. Abra o .shn, o JSON ou outro Caderno íntegro com o mesmo id.". Sem os dados, o arquivo aparece em "Cadernos abertos" com o selo "Cópia do JSON quebrada", esperando como o Caderno leve.
- **Com os dados:** quando o arquivo quebrado e o JSON (ou outro Caderno completo íntegro) do mesmo `id` se encontram, em qualquer ordem, o Caderno ganha `copiaQuebradaEm` (data do registro) e `avisosCopiaQuebrada: 3` (`recordBrokenCopy`). A pessoa estuda e revisa normalmente. O registro não muda `versaoConteudo` nem `dataAtualizacao`.
- **Aviso reforçado:** enquanto `avisosCopiaQuebrada` for maior que zero, o cartão do Caderno e o painel de download mostram, antes do download, "Na última vez, a cópia do seu JSON de progresso foi quebrada. Evite abrir ou converter o arquivo fora do app para impedir o problema.". O mesmo texto vai na seção "Arquivos do Caderno" do PDF e do EPUB baixados.
- **Quando o aviso some:** cada versão baixada desconta um aviso (`consumeBrokenCopyNotice`; o `.shn`, o JSON, o PDF e o EPUB da mesma versão, com o mesmo nome-base, contam uma vez e levam o mesmo contador). Os três downloads seguintes à quebra levam o aviso no arquivo (contador 2, 1 e 0); no quarto, o campo `avisosCopiaQuebrada` sai e o aviso deixa de aparecer. O aviso também some antes se a pessoa abrir um Caderno completo íntegro do mesmo `id`, sem arquivo quebrado aberto junto (`dismissBrokenCopyNotice`). `copiaQuebradaEm` fica como registro.
- **Conversões:** a leitura da identificação tolera espaços a mais em volta do "·" e quebras de linha no meio da linha (o Calibre, ao passar o EPUB para PDF, chegava a partir uma palavra, por causa do antigo `word-break: break-all`, trocado por `overflow-wrap: break-word`). Conferido com o Calibre 8: EPUB completo convertido para EPUB e para PDF vira cópia quebrada; o leve continua leve. Um EPUB que o Calibre gera a partir do PDF completo leva o marcador do PDF no OPF, com a cópia íntegra, e reabre como completo.
- **Caderno leve sozinho:** não é uma cópia quebrada (o leve nunca leva a cópia) e não grava `copiaQuebradaEm`.

### Refazer o Caderno a partir dos conteúdos (Prompt 11, feito)

Para quem não tem mais o `.shn`, o JSON nem outro Caderno íntegro: no Caderno com a cópia quebrada e no Caderno leve aberto sozinho, a tela Revisar oferece "Refazer o Caderno a partir dos conteúdos" (até a 3.56.0, "Refazer o JSON"). [Verificar arquivo](funcionalidades/file-check.md) oferece o mesmo, na tela inicial. O leitor lê só o que a página mostra, com os rótulos do idioma da interface em que o arquivo foi gerado (detectado pelos próprios rótulos), sem OCR:

- **EPUB** (`epub/notebook-recovery.js`): percorre a ordem de leitura do OPF e a estrutura do XHTML (títulos, parágrafos, listas, tabelas), sem depender das classes de CSS, que outros programas podem trocar. A capa volta se for a imagem do capítulo da capa (até 2 MB).
- **PDF** (`pdf/notebook-recovery.js`): lê o texto de cada página com o pdf.js, com a posição e o tamanho de cada trecho, e reconhece os papéis pelo desenho do gerador. As medidas são calibradas pela etiqueta "CONTEÚDO N" (ou a antiga "LIÇÃO N · MODO", lida até o Prompt 33; tamanho 9, na margem de 18 mm), então outra escala ou margem, como num "imprimir como PDF", não atrapalha. Só conta a etiqueta no lugar dela: a primeira linha da página, com o título de 18 pt logo abaixo (a razão entre os tamanhos não muda com a escala). Essa etiqueta abre o conteúdo, calibra as medidas e, com a primeira linha da capa, dá o idioma da interface; o texto da pessoa no topo de uma página de continuação ("CONTEÚDO 9", "Sumário") continua no conteúdo, e painel, calendário e sumário só são lidos antes do primeiro conteúdo (3.49.6). Os dias do calendário saem da posição de cada "x" na grade. A capa (`pdf/cover-recovery.js`, 3.57.0) é a imagem desenhada no lugar dela, na primeira página: um JPEG volta com os mesmos bytes; PNG e WebP, que o PDF guarda como pixels, são regravados em PNG ou, acima de 2 MB, em JPEG, com qualidade e depois tamanho menores, até caber.
- **Montagem** (`study/notebook-recovery.js`, `buildRecoveredNotebook`): mesmo `id`, `versaoConteudo` somado (o Caderno refeito é uma nova versão), `dataAtualizacao` e `recuperadoEm` com a data do dia, ids novos para os conteúdos, os pacotes e as notas, `criadoEm` do pacote com o momento da montagem e `horaCriacao` 00:00. Os dias de estudo são os do calendário mais os que o Caderno garante: o dia da criação, o de cada conteúdo e o da última revisão no app. A etapa de revisão vem de "Etapa N/6" e a data, de "Revisar em"; ilegíveis, valem a primeira etapa e hoje, e entram na lista de perdas (`reviewStep` e `reviewDate`). Um conteúdo sem a data de criação legível não entra (o cabeçalho não foi reconhecido). Com a cópia quebrada, o Caderno também ganha `copiaQuebradaEm` (`recordBrokenCopy`); no leve sozinho, não.
- **Confirmação:** antes de abrir o Caderno refeito, o app mostra quantos conteúdos, itens e dias de estudo voltaram e a lista exata das perdas, no idioma da interface atual, com o que volta com diferença separado do que não volta.

**O que sempre se perde** (`ALWAYS_LOST`), porque não aparece na página: a hora de criação de cada conteúdo; as preferências de estudo e de áudio; o nível do material; as marcas de favorito dos conteúdos sem a seção "Minhas palavras importantes"; o idioma da tradução dos conteúdos sem tradução; as linhas em branco e os espaços extras dos textos; os ids dos conteúdos; a data e a hora internas de criação do pacote de cada conteúdo (`criadoEm`); e os campos guardados de outros tipos de conteúdo. **Conforme o arquivo** (`LOSSES`): os ids das notas, quando o Caderno tem notas; a divisão em parágrafos em volta dos trechos marcados "Revisar" (eles e os vizinhos viram um só parágrafo); os dias de estudo anteriores às 12 semanas do calendário; e conteúdos, itens, títulos ou traduções desenhados como imagem. **Só no PDF:** as aspas curvas, travessões e reticências, que o gerador troca por sinais simples, e a capa, que volta possivelmente recomprimida (`pdfCoverChanged`) e só se perde se a imagem não puder ser lida (`pdfCover`). O modo de revisão e os conteúdos fora do estudo (E01) voltam pela linha do painel e pelas marcas do sumário; sem elas, entram na lista de perdas (ver "Modo de revisão e Estudar este conteúdo"). O idioma volta: o idioma-base pelo nome da capa (um nome de variante, como em arquivos anteriores ao Prompt 12 (feito), dá a base dele) e a variante de cada conteúdo pela linha "Idioma: …" do cabeçalho (no EPUB, a linha vale mais que o `xml:lang`). Sem a linha, vale a detecção no texto, desde que tenha a base do Caderno; senão, a primeira variante da base.

**Recusas** (`RecoveryError`): PDF gerado com a interface em japonês, chinês ou russo (os rótulos saem como imagem; `interfaceSemTexto`); PDF sem texto, digitalizado ou só imagem (`semTexto`); PDF em que todos os conteúdos foram desenhados como imagem (`semLicoes`); e arquivo cujas conteúdos não se reconhecem (`naoReconhecido`). Com a interface em alfabeto latino, os conteúdos de material em japonês, coreano, chinês ou russo perdem o conteúdo no PDF e entram na lista de perdas; o EPUB recupera esses conteúdos.

**Fidelidade medida** (Caderno de teste com as cinco formas de conteúdo: palavras com detalhes, progresso, favoritos, tradução e fonte; frases; texto com trecho marcado e tradução; texto lado a lado; e grade de palavras), contando os 49 campos que aparecem na página (`measureFidelity`, em `tests/helpers/notebook-recovery.js`):

| Arquivo                                                   | Resultado                                           |
| --------------------------------------------------------- | --------------------------------------------------- |
| EPUB gerado pelo app, interface nos 8 idiomas             | 98% (48 de 49)                                      |
| PDF gerado pelo app, interface em pt, en, es, fr ou it    | 98% (48 de 49)                                      |
| PDF com a interface em ja, zh ou ru                       | recusado                                            |
| PDF passado por "imprimir como PDF" (simulado)            | 98% (48 de 49)                                      |
| EPUB convertido para EPUB pelo Calibre 8                  | 98% (48 de 49)                                      |
| EPUB convertido para PDF pelo Calibre 8                   | recusado (outro desenho)                            |
| PDF convertido para EPUB pelo Calibre 8                   | recusado (outro desenho)                            |
| PDF com um conteúdo em ja, ko, zh ou ru, interface latina | o conteúdo se perde e entra na lista; o resto volta |

O campo diferente é sempre a divisão em parágrafos em volta do trecho marcado. Os testes ficam em `tests/notebook-recovery.test.js`, com os arquivos convertidos pelo Calibre em `tests/fixtures/recovery/`, para o Prompt 16 (feito) rodar de novo com os arquivos dos aparelhos reais.

### Teto medido

**P10 (3.19.0), leve e completo** (o app não gera mais o completo). Medição em Node (jsPDF 4.2.1, pdf.js e fflate 0.8.3 dos testes), com os mesmos tamanhos de Caderno do Prompt 5 (feito) e conteúdos de texto em inglês com vocabulário variado (gerado com semente fixa, menos repetitivo que o texto da medição anterior, por isso o número de páginas é maior). A coluna "PDF antes" é o mesmo Caderno com a cópia do formato anterior (JSON inteiro em base64, sem compactação):

| Caderno                     | JSON    | PDF antes | PDF leve | PDF completo | EPUB leve | EPUB completo | Páginas | Gerar PDF (leve / completo) | Reabrir PDF completo |
| --------------------------- | ------- | --------- | -------- | ------------ | --------- | ------------- | ------- | --------------------------- | -------------------- |
| 50 conteúdos × 20 mil car.  | 1,0 MB  | 2,2 MB    | 0,9 MB   | 1,3 MB       | 0,3 MB    | 0,6 MB        | 558     | 2,1 s / 2,2 s               | 0,1 s                |
| 50 conteúdos × 80 mil car.  | 3,9 MB  | 8,7 MB    | 3,5 MB   | 4,9 MB       | 1,1 MB    | 2,2 MB        | 2.058   | 8,0 s / 8,4 s               | 0,4 s                |
| 200 conteúdos × 80 mil car. | 15,6 MB | 34,6 MB   | 13,9 MB  | 19,5 MB      | 4,6 MB    | 8,8 MB        | 8.222   | 51,7 s / 72,1 s             | 4,3 s                |
| 500 conteúdos × 38 mil car. | 18,7 MB | 41,7 MB   | 16,9 MB  | 23,7 MB      | 5,8 MB    | 10,9 MB       | 10.045  | 38,2 s / 62,3 s             | 3,3 s                |

- Nos quatro casos, o PDF e o EPUB completos reabriram com o JSON idêntico, e os leves reabriram pedindo o JSON.
- No teto (500 conteúdos), o PDF completo ficou 43% menor que antes (23,7 MB contra 41,7 MB), e o leve, 59% menor (16,9 MB). A cópia compactada ocupa cerca de 35% do JSON; antes, em base64, ocupava 133%.
- O EPUB completo é cerca do dobro do leve, porque a cópia do JSON repete o texto dos conteúdos; o leve só tem o XHTML.
- O teto efetivo continua sendo o limite do formato do Caderno (20 MB de JSON). `serializeNotebook` recusa um Caderno acima disso, para que todo arquivo gerado possa ser reaberto. Nesse caso, a tela de download mostra a mensagem "O arquivo do Caderno é grande demais (limite de 20 MB)." (P7).
- Em celulares, a geração de um Caderno de milhares de páginas pode ser lenta ou esgotar a memória; isso ainda não foi medido em aparelhos reais.

**P4 (antes da P10), para comparação:** JSON inteiro em base64 no PDF e no OPF do EPUB, com conteúdos de texto longo e repetitivo em inglês.

| Caderno                     | JSON    | PDF     | Páginas | Gerar PDF | Reabrir PDF | EPUB   | Reabriu igual |
| --------------------------- | ------- | ------- | ------- | --------- | ----------- | ------ | ------------- |
| 50 conteúdos × 20 mil car.  | 1,0 MB  | 1,7 MB  | 405     | 1,3 s     | 0,3 s       | 0,1 MB | PDF e EPUB    |
| 50 conteúdos × 80 mil car.  | 3,9 MB  | 6,6 MB  | 1.455   | 4,5 s     | 0,8 s       | 0,1 MB | PDF e EPUB    |
| 200 conteúdos × 80 mil car. | 15,5 MB | 26,4 MB | 5.814   | 20,7 s    | 3,7 s       | 0,4 MB | PDF e EPUB    |
| 500 conteúdos × 38 mil car. | 18,5 MB | 31,7 MB | 7.033   | 25,7 s    | 4,7 s       | 0,8 MB | PDF e EPUB    |

### Validação do EPUB

Na P10, oito EPUBs de exemplo (leve e completo, com a interface em português, japonês, russo e chinês; o completo com `OEBPS/caderno.json`) passaram no EPUBCheck 5.4.0 sem erros nem avisos. Antes, na P4, seis EPUBs de exemplo passaram no [EPUBCheck](https://github.com/w3c/epubcheck) 5.4.0 sem erros nem avisos: Caderno completo com imagem de capa (palavras com favoritos, fonte e tradução, frases e texto com marcações), Caderno em japonês sem capa e Caderno com 61 conteúdos, cada um com rótulos em português e em japonês. No sumário (`nav`), o modo, a data de revisão e as marcas de cada conteúdo ficam dentro do link, como o padrão EPUB exige.

## Download e avisos (P10, Prompt 21 (feito))

O painel "Baixar arquivos do Caderno" é o mesmo em todos os fluxos que baixam o Caderno: em cada Caderno aberto da tela Revisar (recolhido) e na versão nova de criar, converter, acrescentar e editar (aberto). Desde a 3.30.0 (Decisão 34), ele tem uma ação principal e o resto como secundário, sem mudar os arquivos:

| Lugar no painel               | Botão                       | Arquivo                  |
| ----------------------------- | --------------------------- | ------------------------ |
| Ação principal                | "Salvar meu Caderno (.shn)" | o `.shn`                 |
| Logo abaixo                   | "Salvar em JSON"            | o JSON                   |
| "Versão para ler ou imprimir" | "Baixar PDF", "Baixar EPUB" | o PDF ou o EPUB          |
| Abaixo da versão para ler     | "Baixar tudo (ZIP)"         | o `.shn`, o PDF e o EPUB |

A ação principal leva a frase "Guarda os textos, as imagens e o progresso num arquivo só. Guarde-o para continuar depois." O resumo "O que vai em cada arquivo", recolhido, diz o que o `.shn`, o JSON e o PDF ou EPUB levam deste Caderno e qual deles volta a ser Caderno (`js/study/export-summary.js`, Decisão 110). **Falhas (P7):** se o PDF ou o EPUB falhar, o `.shn`, o JSON e o outro formato continuam com os seus botões, e o erro é informado; o ZIP sai com os arquivos que deram certo (o `.shn` sempre vai) e o app diz qual faltou ("O PDF não pôde ser gerado e ficou fora do ZIP."). Uma falha no próprio `.shn` (Caderno acima do limite) recusa o ZIP, como recusaria o `.shn` sozinho. Todos usam o mesmo nome-base (ver "O nome dos arquivos"), também dentro do ZIP. Os três entram no ZIP sem nova compressão, porque já são compactados. As funções ficam em `js/services/notebook-files.js` e recebem o Caderno e o `evento`, para os fluxos de criar, incrementar, revisar e gerenciar reaproveitarem.

Avisos, só quando há Caderno em uso (materiais avulsos não mostram nenhum):

- lembrete fixo no topo da tela Revisar: o `.shn` é o arquivo principal;
- ao abrir um Caderno completo já baixado: "Para mais segurança e arquivos menores, salve o Caderno em .shn e baixe o PDF ou o EPUB separado." e a oferta de baixar o `.shn` e o Caderno leve (ZIP, no formato do arquivo aberto);
- arquivos do mesmo `id` com `versaoConteudo` diferentes: qual é o mais recente e, se ele for leve, que o Caderno dessa versão não está aberto. O cartão mostra a versão mais recente que tem os dados e, desde a 3.47.0, um botão "Comparar com" para cada outro arquivo com os dados (ver "Cópias do mesmo Caderno");
- arquivos do mesmo `id` e da mesma `versaoConteudo` com dados diferentes (desde a 3.47.0): o cartão fica bloqueado até a escolha (ver "Cópias do mesmo Caderno").

## Cópias do mesmo Caderno (Estabilização 09, 3.47.0)

Duas cópias do mesmo Caderno (mesmo `id`) podem divergir quando a pessoa estuda em dois lugares. O app compara e ajuda a escolher; nada é misturado em silêncio, nada vai para o navegador e o resultado fica em memória até o download. O formato do Caderno não muda.

**Quando aparece.** Na tela Revisar, os arquivos abertos são guardados por nome, um a um (`registerOpenNotebook`, em [`js/study/open-notebooks.js`](../js/study/open-notebooks.js)):

- **Mesma versão, dados diferentes:** a comparação é oferecida na hora. O cartão mostra as cópias A (a primeira aberta) e B, identificadas pela letra e pelo nome do arquivo (não pela cor), e fica bloqueado: revisar, editar, acrescentar e baixar ficam suspensos até a escolha. As saídas são "Comparar e escolher", "Continuar só com A" e "Continuar só com B" (com confirmação quando a cópia descartada tem mudanças pendentes). O Gerenciar e o "Adicionar ao caderno" (do editor e do fim do estudo) recusam o Caderno em conflito com a mesma orientação. Comparar dados iguais não abre conflito (`sameNotebookData`, que ignora a ordem das chaves).
- **Versões diferentes:** sem bloqueio. O aviso de versões continua e ganha "Comparar com" para cada outro arquivo com dados, para a pessoa juntar o que quiser das duas.

**Comparação** (`compareNotebooks`, em [`js/study/notebook-conflicts.js`](../js/study/notebook-conflicts.js)). Os conteúdos são pareados pelo `id`. A comparação mostra, lado a lado: os campos do Caderno (título, criador, tipo, idioma, capa, modo de revisão e notas ativas); por conteúdo, o título, o texto (itens ou texto), os metadados, as etiquetas, os campos personalizados, as traduções, a Nota, a revisão e os outros campos (onde entram os campos opcionais futuros); as notas pessoais; e o que só existe numa das cópias. Duas cópias idênticas dizem isso e não pedem escolha.

**Regras da escolha** (`mergeNotebooks`):

- **Base:** a cópia de `versaoConteudo` maior; no empate, A. Cada diferença começa marcada com a base, e o que só existe numa cópia começa incluído.
- **Revisão acompanha o texto:** quando os itens de um conteúdo diferem, a revisão e as traduções vêm da mesma cópia do texto, sem combinação parcial de progresso.
- **Ambos:** a caixa "Manter as duas cópias deste conteúdo" mantém o de A e acrescenta o de B logo depois, com um `id` novo; nas notas, a opção "Manter as duas" faz o mesmo.
- **Vínculos:** os links internos (`#licao:ID` e `#nota:ID`) das notas e da Nota de cada conteúdo que vêm de B passam para os ids novos (`remapLinks`, em [`js/study/internal-links.js`](../js/study/internal-links.js)). O link que vai apontar para um conteúdo ou nota que ficou de fora aparece no resumo, antes de aplicar.
- **Histórico:** os dias de estudo são a união das duas cópias; a `ultimaRevisao` é a mais recente; a `dataCriacao`, a mais antiga.
- **Ordem:** a da base; o que só existe na outra cópia entra depois do item anterior que ficou.
- **Versão:** o resultado é validado (`validateNotebook`) e sai, no primeiro download, com a maior versão + 1 (`newNotebookVersion`, chamada uma vez por download, a partir da cópia base com a versão maior).

**Fluxo.** O diálogo tem duas fases: as escolhas e o resumo (quantos conteúdos de cada cópia, quantos mantidos em dobro, dias de estudo, a versão que vai sair e os links que vão quebrar). "Voltar" e "Cancelar" funcionam em cada fase sem mudar nada. "Aplicar" troca o Caderno do cartão pelo resultado (`applyCombinedCopies`), com o selo "Cópias combinadas, ainda não baixado" até o download. Os controles são botões de rádio e caixas com rótulo, navegáveis pelo teclado, e cada grupo diz o que está sendo escolhido.

**Comparação por linhas (reservado).** Esta seção compara campo a campo. A comparação linha a linha do texto e das notas é o [complemento previsto](../prompts/estabilizacao/abertos/comparacao-por-linhas.md), depois do Prompt 10 principal; ele entra aqui, sem mudar as regras acima.

## Criar, converter e incrementar (P5)

Os botões ficam na área de exportação das telas Estudo e Texto, junto das opções PDF e EPUB: "Criar Caderno" e "Adicionar ao caderno". Nos dois casos, o Caderno fica em "Cadernos abertos", e "Caderno pronto para baixar" aparece em seguida, com a mesma versão do card (Decisão 124e). Na tela Revisar, cada PDF ou EPUB de material avulso no formato atual tem "Converter em Caderno".

- **Criar (P5a) e converter (P5b):** o material atual (com as mesmas opções do PDF e do EPUB, inclusive o progresso de cada item) ou o arquivo aberto vira o primeiro conteúdo. A pessoa informa o título (o do material, por padrão) e, se quiser, o criador; o idioma do Caderno é o idioma-base do material, mostrado com o aviso de que não muda depois, e a variante do conteúdo pode ser trocada (seletor só em inglês e português). O dia da criação já conta como dia de estudo.
- **Incrementar (P5c):** a pessoa escolhe um Caderno aberto ou abre outro ali mesmo, pelo `.shn`, o JSON, o PDF ou o EPUB (um ou mais arquivos). Cada arquivo é validado antes de qualquer alteração: arquivo de outra versão ou que não é um Caderno é recusado com a mensagem. O Caderno completo enviado sozinho mostra o aviso: "Você enviou um PDF ou EPUB completo, sem o .shn nem o JSON. Use "Salvar meu Caderno" para guardar o Caderno." O Caderno leve sozinho pede o `.shn` ou o JSON correspondente e oferece "Refazer o Caderno a partir dos conteúdos"; a cópia quebrada mostra o aviso do Prompt 11 (feito) com as mesmas ofertas. O conteúdo novo entra inteiro no fim (`appendLesson`, que registra o dia de hoje uma vez); material em outro idioma é recusado. A versão nova sai uma vez por download, mesmo com vários conteúdos acrescentados antes dele. Os itens do conteúdo novo que já estão num conteúdo mais antigo recebem a marca das palavras repetidas (P5f), e a versão nova avisa quantos são.
- **Criar na tela inicial (E11, Decisão 71d):** o botão "Criar Caderno" da tela inicial abre o diálogo sem material: primeiro o tipo do Caderno e o modo de revisão, depois o título (sem ele, o do conteúdo), o criador, o idioma (o idioma-base em Idiomas; o idioma padrão dos conteúdos nos outros tipos) e o primeiro conteúdo, escrito ali (`createWrittenNotebook`, em [`js/study/written-lesson.js`](../js/study/written-lesson.js)). O conteúdo escrito é um pacote dos três modos (`createPackage`), sem formato novo: Palavras e Frases com um item por linha (sem linhas vazias nem repetições), os tipos de texto com o texto inteiro. Sem título, o conteúdo usa a primeira linha (até 80 caracteres). Sem mexer nas opções, o Caderno sai igual ao criado a partir de um material (Idiomas, escada). O Caderno criado abre no card "Cadernos abertos" da tela Revisar, com o aviso "Este Caderno só fica guardado quando você salva o .shn ou o JSON. Nada é guardado no site.", o selo "Editado" e o painel de download aberto; ele sai como `caderno_<título>`.
- **"Novo conteúdo" no card (E11):** o conteúdo escrito no app entra no fim do Caderno aberto (`appendOpenLesson`), com os tipos que o Caderno aceita e o idioma do conteúdo (no Caderno de Idiomas, só as variantes do idioma-base). Ela conta como dia de estudo, como o conteúdo novo de hoje (Decisão 9), e a versão nova sai uma vez por download (`newNotebookVersion`, a partir do arquivo aberto). O Caderno criado no app e ainda não baixado sai na versão 1, mesmo com conteúdos novos e edições antes do primeiro download.
- **Versão nova para download (P5g):** um diálogo mostra o status do caderno (`notebookStatus`), o aviso "Conteúdo novo adicionado, mas falta revisar X conteúdos" quando há conteúdos atrasados ou para hoje, os conteúdos com a variante de cada um e o painel "Baixar arquivos do Caderno", aberto, com "Salvar meu Caderno" (o `.shn`) como ação principal. Todos os arquivos dessa versão usam o mesmo nome-base e o mesmo Caderno de `notebookForDownload` (que consome o aviso da cópia quebrada uma vez), e o PDF e o EPUB saem com `evento: STUDY_EVENTS.licaoNova`, para o painel de estudo mostrar o mesmo aviso. O arquivo enviado nunca é alterado.

## Palavras repetidas entre conteúdos (P5f, Prompt 14 (feito))

Cada conteúdo é independente e nenhuma palavra é retirada. Uma palavra ou frase que já está num conteúdo mais antiga do mesmo Caderno ganha uma marca: outra cor, o aviso escrito "Palavra já estudada no Conteúdo X" ("Frase já estudada no Conteúdo X" em Frases) e um link para esse conteúdo.

- **Mesmo item:** `itemKey` (Decisão 19), a mesma comparação do "Editar": maiúsculas, minúsculas, espaços nas pontas e a forma Unicode (NFC) não contam; acentos contam.
- **Mesmo modo:** Palavras com Palavras, Frases com Frases. Texto fica de fora. O tipo do conteúdo e o "Estudar este conteúdo" não contam.
- **Idioma:** a comparação não olha a variante, só o idioma-base do conteúdo (`conteudo.idioma`). Num Caderno de Idiomas, "water" num conteúdo em en-US e num em en-GB é repetida (Decisão 22); num Caderno de outro tipo, com idioma por conteúdo (Decisão 64), "casa" em português e "casa" em espanhol não são.
- **Conteúdo de origem:** o mais antigo, pela `dataCriacao` e a `horaCriacao`; no empate, o que vem antes no Caderno. A primeira ocorrência não leva marca. A origem pode aparecer depois na ordem do Caderno (quando o Gerenciar, Prompts 24 a 26 (feitos), reordenar os conteúdos), e o link aponta para ele mesmo assim.
- **Sem campo novo:** a marca é calculada na hora, a cada vez que o app mostra ou gera o Caderno (`repeatedWords`, em `js/study/notebook-repeated.js`). O JSON não muda, nem `versaoConteudo`. Se o conteúdo de origem for apagada, o cálculo seguinte aponta para a próxima mais antiga.

Onde a marca aparece:

- **App:** na lista de conteúdos do card "Cadernos abertos" e da versão nova, cada conteúdo lista os itens repetidos, com o item em outra cor e o aviso, que é um botão: ele leva o foco para o conteúdo de origem na mesma lista. No diálogo "Editar", o item repetido fica com outra cor e o aviso escrito (sem link, porque o conteúdo de origem não está no diálogo). Um item que já está noutro conteúdo entra normalmente no "Editar": só a repetição no mesmo conteúdo é recusada. Ao incrementar (P5c), a versão nova mostra "N palavras deste conteúdo já foram estudadas em outros conteúdos", com cada item e o conteúdo dele; o conteúdo entra inteira.
- **PDF:** o aviso é uma linha de detalhe do item, em negrito e em outra cor, e o item também muda de cor. O conteúdo de Palavras com repetidas sai em lista, não em grade, para o aviso caber junto do item. O aviso é um link interno para a página de início do conteúdo de origem; a posição de cada aviso é guardada e o link é criado depois que todos os conteúdos têm página, como no sumário.
- **EPUB:** o item ganha `<li class="repetida">` e o aviso, `<p class="detalhe repetida"><a href="sessao-N.xhtml">…</a></p>`, um link para o capítulo do conteúdo de origem.

O aviso está sempre escrito, além da cor, para funcionar impresso e em leitores sem cor. A recuperação do JSON (Prompt 11, feito) reconhece a linha do aviso nos 8 idiomas e a ignora ao ler os itens: o Caderno refeito é o mesmo de antes.

## Editar um conteúdo (P5d e P5e)

A edição só existe no app. Na tela Revisar, cada conteúdo de um Caderno aberto aparece com a data de criação, a data de revisão e o botão "Editar". O Caderno leve aberto sozinho ("Aguardando o Caderno") não mostra a lista nem o botão.

- **Palavras e Frases (P5d):**
  - editar o significado e a nota de cada item, e o contexto (só Palavras);
  - remover itens, com confirmação ("O arquivo que você já tem continua com eles");
  - acrescentar itens, um por linha. Eles entram no fim, sem progresso, sem tradução e fora dos favoritos.

  Os itens que ficam mantêm o progresso, os favoritos e a tradução. Um item que já está no conteúdo não entra de novo, com o aviso "Essa palavra já está neste conteúdo." ("Essa frase…" em Frases). A comparação segue a Decisão 19 (`sameItem` e `itemKey`, em `js/study/notebook-edit.js`): maiúsculas, minúsculas e espaços nas pontas não contam, e acentos contam. A forma Unicode é normalizada (NFC). O conteúdo não pode ficar vazia.

- **Texto (P5e):** acrescentar parágrafos no fim, separados do texto por uma linha em branco. Os trechos antigos continuam na mesma posição, então as marcações "Revisar" (`marcacoesTexto`) e a tradução alinhada continuam valendo. Se o conteúdo tem tradução alinhada, o diálogo mostra quantos trechos novos os parágrafos criam e pede uma tradução para cada um, uma por linha. Se faltar alguma, a edição é recusada ("Escreva uma tradução para cada trecho novo: N no total, uma por linha.").
- **Nota do conteúdo (3.50.0):** o campo "Nota do conteúdo (opcional)", com a barra de formatação, abaixo dos itens ou dos parágrafos. Mudar só a Nota não conta como dia de estudo. Ver "Nota de cada conteúdo".
- **Variante (Decisão 22):** nos idiomas com mais de uma variante, dá para trocar a variante do conteúdo sem perder o progresso. O idioma-base do Caderno não muda, e uma variante de outro idioma é recusada.

Salvar gera uma versão nova do Caderno:

- `versaoConteudo` sobe 1 e `dataAtualizacao` passa a ser hoje;
- o dia de hoje entra em `diasEstudo` uma vez só (Decisão 9).

Editar não é revisar: o `id`, o título, a `dataCriacao`, a `horaCriacao`, a `etapaRevisao` e a `dataRevisao` do conteúdo continuam iguais. Salvar sem nenhuma mudança é recusado ("Nada foi alterado neste conteúdo.").

A versão nova abre no mesmo diálogo de download de P5g. Se houver conteúdos atrasados ou para hoje, aparece o aviso "Conteúdo editado, mas falta revisar X conteúdos", e o PDF e o EPUB saem com `evento: STUDY_EVENTS.licaoEditada`. Na lista "Cadernos abertos", o Caderno passa a ser a versão editada, com o selo "Editado nesta visita" (o diálogo já ofereceu o download; com a edição pelo editor geral, ainda pendente, o selo é "Editado no app, ainda não baixado" até o JSON). As próximas edições partem dela.

O arquivo enviado nunca é alterado. O formato também não muda: a edição só usa campos que já existem.

## Campos por item

Num conteúdo de Palavras ou Frases, o pacote guarda listas paralelas a `itens`, na mesma ordem: `traducao`, `contextos` (só Palavras), `significados`, `notas`, `progresso` e `favoritos`. A lista única desses campos é `ITEM_FIELDS`, em `js/contracts/package.js`, com o valor de um item sem dado (`''`, `null` no progresso e `false` nos favoritos). Editar, apagar, mover e combinar itens percorrem só essa lista (`js/study/notebook-items.js`): todas as listas continuam alinhadas, e um campo novo por item (a fonética dos Prompts 15 e 16) entra só nela.

## Gerenciar Caderno (Prompt 24 (feito), fase P8a)

As operações do Gerenciar ficam em `js/study/notebook-manage.js`, sem tela; a tela é uma só, com as vistas do PDF (`#/gerenciar-pdf`) e do EPUB (`#/gerenciar-epub`), que fazem as mesmas ações e geram o mesmo JSON. Cada operação recebe um Caderno e devolve um Caderno novo, validado, sem mudar o original. Nenhuma mexe em `versaoConteudo`, `dataAtualizacao` ou `diasEstudo`: o Gerenciar não conta como dia de estudo (Decisão 9), e a versão nova sai uma vez por download, com `newNotebookVersion`. As operações mantêm os campos opcionais (`copiaQuebradaEm`, `avisosCopiaQuebrada`, `recuperadoEm`, `revisao` e `estudar`) e não trocam o idioma do Caderno nem a variante dos conteúdos (Decisão 22).

| Operação                                      | O que faz                                                                                                                                               |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `removeLesson(caderno, id)`                   | Apaga o conteúdo. O último é recusado ("O Caderno precisa ter pelo menos um conteúdo…").                                                                |
| `removeItems(caderno, id, indices)`           | Apaga itens: palavras, frases ou parágrafos de um texto. O conteúdo precisa manter ao menos um.                                                         |
| `moveLesson(caderno, id, posicao)`            | Muda a posição do conteúdo (a partir de 0).                                                                                                             |
| `moveItem(caderno, id, de, para)`             | Muda a posição de um item, com todos os campos dele. Em Texto, a ordem dos parágrafos não muda.                                                         |
| `renameNotebook(caderno, titulo)`             | Troca o título (Decisão 44). Vazio ou com mais de 200 caracteres é recusado. Os arquivos baixados passam a `caderno_<título>` (E10).                    |
| `setReviewDate(caderno, id, data)`            | Muda a `dataRevisao` (`AAAA-MM-DD` válida), sem mudar a etapa. Data no passado é aceita; `reviewDateNotice` dá o aviso de que o conteúdo fica atrasado. |
| `setItemLevel(caderno, id, indices, nivel)`   | Marca itens como "Entendi" (`forte`) ou "Revisar" (`fraca`) no `progresso`, um ou vários de uma vez, mantendo as datas. Só Palavras e Frases.           |
| `setTextMarks(caderno, id, trechos, marcado)` | Marca ou desmarca trechos "Revisar" (`marcacoesTexto`) de um texto, pelo índice do trecho de leitura.                                                   |
| `setReviewMode(caderno, modo)`                | Troca o modo de revisão (escada, intervalo de 1 a 360 dias ou nenhum). A escada tira o campo `revisao`. Nenhuma data é apagada (Decisão 53d).           |
| `setLessonStudy(caderno, id, estudar)`        | Marca ou desmarca "Estudar este conteúdo". Marcada tira o campo `estudar`. As datas e a etapa ficam.                                                    |
| `removePage(caderno, mapa, id, pagina)`       | "Apagar página": apaga os itens da página pelo mapa de páginas. As páginas da tradução e dos favoritos não têm itens próprios.                          |

O status do caderno, a situação das revisões, o sumário e as palavras repetidas são calculados na hora a partir do Caderno, então já saem certos depois de cada operação. Apagar o conteúdo de origem de uma palavra repetida faz o link passar para a próximo conteúdo mais antiga.

**Parágrafos de um texto:** num conteúdo de Texto, o item é o parágrafo, ou seja, cada linha com conteúdo, com os títulos de seção incluídos (`textParagraphs`, em `js/text/extract.js`). Os trechos de leitura nunca atravessam uma linha. Ao apagar parágrafos, cada trecho que fica é ligado ao mesmo trecho no texto antigo (mesma linha, mesma posição e mesmo texto), e as marcações "Revisar" e a tradução alinhada passam para a posição nova; as do parágrafo apagado saem junto. O parágrafo apagado leva a linha em branco que o separava do seguinte (ou do anterior, no fim). A tradução corrida (`traducao` em texto) perde os mesmos parágrafos quando tem o mesmo número de parágrafos do texto; se não tiver, fica como está.

**"Desfazer":** `startHistory`, `pushHistory`, `undoHistory` e `canUndo` guardam a sequência de Cadernos em memória, até 50 passos. Nada é salvo no site.

### Mapa de páginas

`notebookPageMap(caderno, { jsPDF, rasterize, idiomaInterface })`, em `js/pdf/notebook.js`, diz que itens aparecem em cada página de cada conteúdo do PDF do Caderno:

```json
[{ "id": "…", "numero": 1, "paginas": [
  { "pagina": 1, "secao": "itens", "itens": [0, 1, 2] },
  { "pagina": 2, "secao": "favoritos", "itens": [] },
  { "pagina": 3, "secao": "traducao", "itens": [] }
] }]
```

- As páginas são contadas a partir do início de cada conteúdo, e não pela posição no PDF: o painel, o calendário e o sumário mudam de tamanho e não mudam o mapa. O mapa é o mesmo no Caderno leve e no completo.
- Os itens são os índices de `itens` (Palavras e Frases) ou dos parágrafos (Texto). Um parágrafo longo que passa de uma página para a outra aparece nas duas. Num texto com tradução alinhada, o parágrafo aparece nas páginas dos trechos dele.
- As páginas dos favoritos e da tradução ficam sem itens, com a `secao`.
- O mapa depende do desenho: do Caderno, do idioma da interface (os rótulos mudam a altura dos itens) e do rasterizador da escrita não latina, que usa as fontes do aparelho. A numeração muda quando o idioma ou as opções mudam (Decisão 21); depois dos Prompts 16 e 17, também com a fonética e a escrita do japonês. O EPUB (Prompt 26, feito) usa o mesmo mapa, calculado com os mesmos parâmetros, e mostra cada página como seção numerada.

### Seções no EPUB (Prompt 26, feito)

O EPUB não tem página fixa. Na vista do EPUB do Gerenciar Caderno, cada página do mapa vira uma seção numerada dentro do capítulo do conteúdo ("Seção 1", "Seção 2"…), com os mesmos itens; "Apagar seção" chama o mesmo `removePage`, com o mesmo mapa. A marca "Seção N" entra antes do primeiro item da seção que ainda não apareceu numa seção anterior (`sectionStarts`, em `js/study/manage-session.js`); uma seção sem item novo (tradução, favoritos ou o resto de um parágrafo longo) fica sem marca no texto, mas tem o botão dela, e `locateSection` dá os itens de cada uma. As seções existem só no visualizador: o EPUB baixado não muda, sem marcas nem seções (ver [`FORMATO-EPUB.md`](FORMATO-EPUB.md)).

## Reabrir

A tela Revisar reconhece o Caderno pelo marcador (PDF e EPUB) por `formato: "caderno"` (JSON) ou pelo contêiner [`.shn`](FORMATO-SHN.md) e o mostra numa lista própria (o Caderno leve sozinho aparece "Aguardando o Caderno"; ver "Cópia embutida"), "Cadernos abertos", separada dos materiais avulsos: título, número de conteúdos, versão do conteúdo, idioma, arquivo e a próxima revisão. Cada Caderno mostra também, calculados com a data de hoje (e não com a data em que o arquivo foi gerado): "Hoje você precisa revisar X conteúdos", com as atrasadas incluídas ("3 conteúdos, 1 delas atrasada"), ou "Hoje não tem nada para revisar"; a sequência atual, o recorde e o status do caderno. Logo abaixo, sempre visível enquanto o Caderno está aberto, fica o calendário de estudo (P9c), com as mesmas 12 semanas do PDF e do EPUB calculadas com a data de hoje, e "Próxima revisão: <data>" (a mesma regra do card e do painel: a data mais próxima entre os conteúdos na revisão, mesmo atrasada ou de hoje). Cada dia tem um rótulo para leitores de tela ("quinta-feira, 3 de dezembro de 2026: estudou" ou "não estudou"; hoje com `aria-current="date"`), o calendário usa os tokens de `css/settings/tokens.css` (tema escuro) e cabe na largura do celular. Os textos do calendário já saem no idioma da interface e o bloco é redesenhado quando o idioma muda. Cada conteúdo tem os botões "Editar" e "Revisar" (ver "Revisar um conteúdo"). Abrir o mesmo Caderno de novo (mesmo `id`) substitui o anterior na lista.

## Histórico de estudo (P9b)

O histórico fica só dentro do Caderno, nos arquivos que a pessoa baixa. O site não guarda dias de estudo nem sequência.

- **`diasEstudo`:** lista de datas `AAAA-MM-DD`, em ordem crescente e sem repetição, com pelo menos um dia (o da criação) e no máximo 3650. Contam como dia de estudo (Decisão 9): revisão concluída de ao menos um conteúdo, conteúdo novo acrescentado e texto de um conteúdo editado. As operações do Gerenciar não contam. Ao passar de 3650 dias, o mais antigo sai, e o total e o recorde passam a contar só os dias guardados.
- **`ultimaRevisao`:** data da última revisão concluída no app, ou `null` enquanto não houver revisão. Não dá para derivar de `diasEstudo`, que mistura dias de revisão, de conteúdo novo e de edição, nem dos conteúdos, que só guardam a próxima data (Decisão 21). Aberturas do arquivo fora do app não são registradas.
- **`horaCriacao`:** com a `dataCriacao`, decide qual conteúdo é a mais antiga (Decisão 19); no empate, vale a que vem antes no Caderno.

### Cálculos

As funções puras de [`js/study/notebook-study.js`](../js/study/notebook-study.js) recebem o Caderno validado e a data `hoje`. No PDF e no EPUB, `hoje` é a data de geração do arquivo; no app, a data do aparelho.

| Função                 | Resultado                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `currentStreak`        | Dias consecutivos de estudo terminando hoje ou ontem. Um dia inteiro sem estudo zera. Dias depois de `hoje` (relógio adiantado) não contam.                                                                                                                                                                                                                                                                |
| `longestStreak`        | Maior sequência do histórico.                                                                                                                                                                                                                                                                                                                                                                              |
| `totalStudyDays`       | Número de dias em `diasEstudo`.                                                                                                                                                                                                                                                                                                                                                                            |
| `streakBrokenOn`       | Com a sequência zerada, o último dia de estudo (aviso "Estudo interrompido em <data>"); senão, `null`.                                                                                                                                                                                                                                                                                                     |
| `classifyReview`       | `atrasada` (data de revisão antes de `hoje`), `hoje` (igual) ou `futura` (depois).                                                                                                                                                                                                                                                                                                                         |
| `reviewSummary`        | Conteúdos atrasadas, para hoje e futuras, na ordem do Caderno, e a próxima revisão: a data mais próxima entre todos os conteúdos na revisão, atrasadas e de hoje incluídas (Prompt 20, feito). O card, o painel, o sumário com datas, o resumo da revisão e o Gerenciar a reutilizam. O Calendário de revisões, a Fila do dia e a fila do card partem de `reviewCalendar` (`js/study/review-calendar.js`). |
| `pendingReviews`       | Número de conteúdos atrasados ou para hoje.                                                                                                                                                                                                                                                                                                                                                                |
| `notebookStatus`       | Um dos seis textos abaixo.                                                                                                                                                                                                                                                                                                                                                                                 |
| `pendingReviewsNotice` | Depois de conteúdo novo ou editado, com pendentes: "Conteúdo novo adicionado, mas falta revisar X conteúdos" ou "Conteúdo editado, mas falta revisar X conteúdos" ("1 conteúdo" no singular); sem pendentes, `null`.                                                                                                                                                                                       |
| `reviewMarks`          | Marcas de cada conteúdo no sumário (P9c): `atrasada` ou `hoje`, pela classificação de `reviewSummary`, mais `pendente` quando hoje é dia de estudo e `ultimaRevisao` não é hoje. Futuras: nenhuma.                                                                                                                                                                                                         |
| `studyCalendar`        | As últimas 12 semanas completas (`CALENDAR_WEEKS`), a última com `hoje`; cada dia com a data, se houve estudo, se é hoje e se ainda não chegou. O primeiro dia vem de `FIRST_WEEKDAY`.                                                                                                                                                                                                                     |

O primeiro dia da semana segue o idioma da interface, numa tabela fixa (`FIRST_WEEKDAY`), porque `Intl.Locale#weekInfo` não existe em todos os navegadores: domingo em português, inglês e japonês; segunda-feira em espanhol, francês, chinês, russo e italiano. O calendário não muda o JSON: é calculado a partir de `diasEstudo`.

Status do Caderno (os atrasados têm prioridade sobre os de hoje):

| Estudou no dia | Atrasadas                                        | Só para hoje                                     | Nada pendente                                          |
| -------------- | ------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------------ |
| Sim            | Dia de estudo adicionado, mas revisões em atraso | Dia de estudo adicionado, mas revisões para hoje | Dia de estudo adicionado e zero conteúdos para revisar |
| Não            | Sem estudo hoje e com revisões em atraso         | Sem estudo hoje e com revisões para hoje         | Sem estudo hoje e zero conteúdos para revisar          |

As datas por extenso, com o dia da semana, usam `formatLongDate` de `js/core/utils.js` (`Intl.DateTimeFormat` no idioma da interface). O painel de estudo do PDF e do EPUB e as mensagens ao abrir o Caderno no app usam estes cálculos (ver "Arquivos visíveis" e "Reabrir").

## Funções

| Função                                                 | O que faz                                                                                                                                                                     |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createNotebook(metadados, currentSession, { hoje })`  | Cria o Caderno com o primeiro conteúdo na etapa 0 e a primeira revisão em 1 dia. `versaoConteudo` começa em 1, `diasEstudo` com o dia da criação e `ultimaRevisao` em `null`. |
| `appendLesson(caderno, currentSession, { hoje })`      | Devolve um Caderno novo com o conteúdo acrescentado no fim. Soma 1 em `versaoConteudo`, atualiza `dataAtualizacao` e registra o dia de estudo.                                |
| `recordStudyDay(caderno, { hoje })`                    | Devolve um Caderno novo com o dia em `diasEstudo`, sem repetir. Não muda `versaoConteudo` nem `dataAtualizacao`.                                                              |
| `computeNextReview(currentStep, acertou, dataRevisao)` | Devolve `{ etapaRevisao, dataRevisao }` a partir da data da revisão feita.                                                                                                    |
| `validateNotebook(objetoOuTexto)`                      | Valida e devolve uma cópia normalizada, ou recusa com `NotebookError` e uma mensagem clara.                                                                                   |
| `serializeNotebook(caderno)`                           | Valida e gera o texto JSON para download.                                                                                                                                     |

Criar, converter e incrementar a partir de um material (P5, Prompt 12 (feito)), em `js/study/notebook-material.js`:

| Função                                                                      | O que faz                                                                                                                                               |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createNotebookFromMaterial(material, { titulo, criador, variante, hoje })` | O material (campos de `createPackage`, com o progresso) vira o primeiro conteúdo; o idioma-base do Caderno vem da variante do conteúdo.                 |
| `convertToNotebook(material, opcoes)`                                       | O mesmo, para um PDF ou EPUB de material avulso no formato atual (`origem: "pacote"`); formato antigo, texto simples e Caderno são recusados.           |
| `appendLessonFromMaterial(caderno, material, { variante, hoje })`           | Acrescenta o material como conteúdo novo (`appendLesson`): `versaoConteudo` + 1, `dataAtualizacao` e o dia de estudo.                                   |
| `lessonVariant(material, escolhida)` e `selectableVariants(variante)`       | A escolha da pessoa vale mais que a variante do material, só dentro do mesmo idioma-base; o seletor só aparece nos idiomas com mais de uma variante.    |
| `newVersionState(caderno, { hoje, evento })`                                | Status do caderno, revisões pendentes e o aviso do `evento` (conteúdo novo, o padrão, ou conteúdo editado), com o `evento` que vai para o PDF e o EPUB. |
| `notebookErrorMessage(erro, idiomaInterface)`                               | A mensagem do erro no idioma da interface, com os nomes dos idiomas na recusa de outro idioma.                                                          |

Editar um conteúdo (P5d e P5e, Prompt 13 (feito)), em `js/study/notebook-edit.js`:

| Função                                            | O que faz                                                                                                                                                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `editLesson(caderno, lessonId, edicao, { hoje })` | Devolve um Caderno novo e validado, com o conteúdo editado. A `edicao` traz `campos`, `remover` e `acrescentar` (Palavras e Frases), `paragrafos` e `traducaoParagrafos` (Texto) e `variante`. Recusa com `NotebookError`.     |
| `sameItem(a, b)` e `itemKey(texto)`               | Comparação de itens da Decisão 19, reutilizada pelas palavras repetidas.                                                                                                                                                       |
| `repeatedWords(caderno)`                          | Palavras repetidas (P5f, `js/study/notebook-repeated.js`): para cada conteúdo, os itens que já estão num conteúdo mais antiga do mesmo modo, com o conteúdo de origem. `lessonRepeatedSummary` monta o aviso do conteúdo novo. |
| `repeatedItems(existentes, novos)`                | Itens novos que já estão no conteúdo ou que se repetem entre si.                                                                                                                                                               |
| `newPassages(conteudo, paragrafos)`               | Quantos trechos de leitura os parágrafos novos acrescentam a um conteúdo de Texto.                                                                                                                                             |

`currentSession` tem a forma `{ titulo?, conteudo }`, em que `conteudo` recebe os mesmos campos de `createPackage`. Nenhuma função altera os objetos recebidos.

## Revisão espaçada

A escada é `REVIEW_STEPS` de `js/config.js`: 1, 3, 7, 14, 30 e 60 dias. A unidade de revisão é o conteúdo inteira.

- Conteúdo nova: etapa 0, revisão em 1 dia.
- Acerto: avança uma etapa. Na última (60 dias), permanece nela.
- Erro: volta para a etapa 0, com revisão em 1 dia.
- A nova data conta a partir da data em que a revisão foi feita, não da data agendada.

Exemplo, com revisão feita em 2026-12-03: acerto na etapa 0 → etapa 1, revisão em 2026-12-06; acerto na etapa 4 → etapa 5, revisão em 2027-02-01; erro em qualquer etapa → etapa 0, revisão em 2026-12-04.

## Revisar um conteúdo (Prompt 20 (feito), Decisão 23)

Regras puras em [`js/study/lesson-review.js`](../js/study/lesson-review.js); a tela e os arquivos, na 3.31.0 (Prompt 22 (feito), ver "Na tela" abaixo). A pessoa revisa o conteúdo estudando-a nos modos que já existem: em Palavras e Frases, "Entendi" e "Revisar" marcam cada item (`nivel` `forte` e `fraca`); no Texto, valem as marcações "Revisar" dos trechos. Em "Concluir revisão", ela responde para o conteúdo inteira: "Lembrei" ou "Preciso rever".

| Função                                                                 | O que faz                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recordLessonReview(caderno, lessonId, { remembered, content, hoje })` | Recusa o conteúdo que não está no Caderno ("Este conteúdo não está no Caderno."), o conteúdo fora da revisão ("Este conteúdo não está na revisão.") e o conteúdo de outro modo, com outros itens ou outro texto ("O resultado do estudo não corresponde a este conteúdo."). Do resultado do estudo, entram só o `progresso` (Palavras e Frases) ou as `marcacoesTexto` (Texto); o resto do conteúdo continua o do conteúdo. A etapa e a data vêm de `nextReviewByMode`, a partir de hoje, também num conteúdo futuro revisado antes da data. Registra o dia de estudo e `ultimaRevisao` = hoje. Não muda `versaoConteudo`, `dataAtualizacao`, `revisao`, `estudar`, a variante, o título nem as datas de criação. |
| `suggestResult(antes, depois)`                                         | Sugestão para o conteúdo inteira. Palavras e Frases: a proporção de "Entendi" entre os itens estudados nesta revisão (os que têm progresso diferente do de antes); sem item estudado, `null` (sem sugestão). Texto: a proporção de trechos sem "Revisar"; nenhum trecho marcado é 100%. Com `SUGGESTION_THRESHOLD` (80%) ou mais, sugere "Lembrei"; abaixo, "Preciso rever". Quem decide é a pessoa.                                                                                                                                                                                                                                                                                                              |
| `lessonReviewSummary(antes, depois, revisadas, { hoje })`              | `revisadas` é um `Map` do id do conteúdo para a resposta. Devolve os conteúdos revisados (com a data de antes e a nova), quantas com "Lembrei" e com "Preciso rever", as pendentes que sobraram, a próxima revisão, a sequência, o recorde e o status do Caderno. Só contam os conteúdos na revisão; no Caderno de recordação, `null`.                                                                                                                                                                                                                                                                                                                                                                            |
| `newNotebookVersion(caderno, origem, { hoje })`                        | Regra única da versão nova (Decisão 21): `versaoConteudo` = versão do arquivo enviado (`origem`) + 1 e `dataAtualizacao` = hoje. Baixar de novo as mesmas mudanças, ou várias alterações com "Desfazer", não faz a versão pular números. Num Caderno aberto, a origem passa a ser a versão baixada depois de cada download que o guarda (`savedEntry`). Preserva os campos opcionais. Recusa um Caderno de outro `id` ("Este arquivo é de outro Caderno.").                                                                                                                                                                                                                                                       |

Na escada, "Lembrei" avança uma etapa e "Preciso rever" volta para a etapa 0, com revisão em 1 dia. No intervalo fixo, as duas respostas marcam a revisão para hoje + N dias, e `etapaRevisao` não muda (Decisão 53).

### Na tela (Prompt 22, feito)

- **Entrada:** no card "Cadernos abertos" da tela Revisar, cada conteúdo que está na revisão tem o botão "Revisar", ao lado do "Editar", inclusive as futuras. O card ganha "Revisar atrasadas e de hoje (N)" quando há conteúdos até hoje (`lessonQueue`, o dia de hoje de `reviewCalendar`, na ordem do Caderno). O Caderno de recordação não tem nem um nem outro. O Caderno completo, o leve sozinho e a cópia quebrada seguem o tratamento do card (aviso de baixar separados, "Aguardando o Caderno" e "Refazer o Caderno a partir dos conteúdos"); o leve sozinho não mostra a lista nem "Revisar".
- **Estudar o conteúdo:** `lessonStudyParams` abre Palavras e Frases na tela Estudo e Texto na tela Texto, com o conteúdo do conteúdo e a voz da variante (`conteudo.idioma`, Decisão 22). No topo, a faixa "Revisando o Conteúdo N do Caderno <título>" com "Concluir revisão". Durante a revisão, a tela esconde o seletor de idioma, o cartão de exportação (kit, PDF, EPUB, MP3, TSV, salvar progresso, Criar e Incrementar Caderno) e, na tela Estudo, "Novo estudo", os favoritos, o significado e a nota de cada item; na tela Texto, as abas Editar e Ouvir, "Estudar as palavras/frases" e o vocabulário com contexto. "Entendi" e "Revisar" gravam o progresso como no estudo avulso; os itens marcados "Entendi" voltam no intervalo da etapa do conteúdo (`itemInterval`: a etapa na escada, os dias no intervalo fixo). "Estudar de novo" soma as marcações das sessões. No Texto, valem as marcações "Revisar" dos trechos.
- **Concluir:** "Concluir revisão" pergunta "Como foi a revisão deste conteúdo?", com "Lembrei", "Preciso rever" e "Continuar estudando". A sugestão de `suggestResult` vem escrita e é o botão em destaque; sem item marcado, o app convida a marcar os itens. A resposta aplica `recordLessonReview` no Caderno aberto (`applyOpenReview`) e volta para a tela Revisar, ou para a [Fila do dia](funcionalidades/daily-queue.md), se a revisão começou nela. Sair da tela no meio, com o estudo começado, pede confirmação, e nada é registrado nesse conteúdo.
- **Volta:** o Caderno da lista passa a ser a versão revisada, em memória, com o selo "Revisado no app, ainda não baixado", o status, a sequência e o calendário recalculados, o resumo (`lessonReviewSummary`: conteúdos revisados, "Lembrei", "Preciso rever", pendentes, a próxima data de cada conteúdo, sequência e Status do caderno) e o painel de download aberto. Enquanto a fila tiver conteúdos, o card oferece "Revisar a próximo conteúdo". Sair da tela Revisar (ou fechar a página) com um Caderno revisado e não baixado pede confirmação.
- **Versão nova:** o download usa o painel do card (o mesmo dos outros fluxos, Prompt 21 (feito)). No primeiro arquivo, a versão nova é preparada uma vez (`downloadVersion` chama `newNotebookVersion` com o Caderno de antes da primeira revisão guardado em `origin`, depois `consumeBrokenCopyNotice`), e o app avisa "JSON de jornada atualizado". O JSON, o PDF, o EPUB e o ZIP saem desse mesmo Caderno, com o mesmo nome-base; uma revisão nova prepara a versão de novo, com o mesmo número. A edição (Prompt 13, feito) continua somando na própria operação: revisar depois de editar soma mais uma, a partir da versão editada. Baixar o JSON (sozinho ou no ZIP) tira o selo e a confirmação ao sair. A falha do PDF ou do EPUB não impede os outros arquivos (P7), e o arquivo enviado nunca é alterado.

## Modo de revisão e "Estudar este conteúdo" (E01, Decisão 53)

Dois campos opcionais, com as regras puras em [`js/study/review-mode.js`](../js/study/review-mode.js) e as constantes em `js/config.js` (`REVIEW_MODES` e `REVIEW_INTERVAL_DAYS`, ao lado de `REVIEW_STEPS`):

- **`revisao` do Caderno:** `{ "modo": "escada" }`, `{ "modo": "intervalo", "dias": N }` (N inteiro de 1 a 360) ou `{ "modo": "nenhum" }`. Sem o campo, vale a escada, como antes. O intervalo fixo não é outra escada: é um número só.
- **`estudar` do conteúdo:** `true` ou `false`. Sem o campo, vale `true`.
- **Validação:** modo desconhecido, `dias` fora de 1 a 360 ou não inteiro, `dias` fora do modo intervalo, campo a mais ou `estudar` que não é booleano recusam o Caderno ("O Caderno está incompleto ou corrompido."). Campo ausente continua ausente, e a ordem dos campos é a do validador (`revisao` depois de `imagemCapa`; `estudar` depois de `etapaRevisao`), então a ida e volta é idêntica, com e sem os campos. Os campos não mudam `versaoConteudo`.
- **Quem entra na revisão** (`inReview`): o conteúdo entra quando o modo não é "nenhum" e `estudar` não é `false`. Só esses conteúdos contam na fila (`reviewSummary`, `pendingReviews`), nas marcas do sumário, no status, no aviso de pendentes, na mensagem ao abrir e na "revisão mais próxima" do card.
- **Caderno de recordação** (`isKeepsake`, Decisão 53c): modo "nenhum" ou nenhum conteúdo no estudo. Não tem fila, "Próxima revisão", aviso de pendentes nem mensagem ao abrir (`todayReviewsMessage` devolve `null`), e o status é "Caderno de recordação: sem revisões programadas". O calendário de estudo continua.
- **Próxima revisão pelo modo** (`nextReviewByMode`, usada por `recordLessonReview`): escada → `computeNextReview`, sem mudança; intervalo → a data da revisão + N dias, acerte ou erre, sem mexer em `etapaRevisao`; fora da revisão → `null`, sem data nova.
- **Datas guardadas** (Decisão 53d): trocar o modo ou desmarcar o conteúdo não apaga `dataRevisao` nem `etapaRevisao`. Marcada de novo, o conteúdo volta de onde parou; no modo novo, a regra vale a partir da próxima revisão.
- **No PDF e no EPUB:** a linha "Modo de revisão" no painel ("Escada", "A cada N dias", "A cada 1 dia" ou "Sem revisão") e a marca "Fora do estudo" no sumário, só nos conteúdos com `estudar: false`. No app, a mesma linha fica no painel do card, e a marca na lista de conteúdos.
- **Recuperação pelas páginas:** o modo volta pela linha do painel (`readReviewMode`), e o `estudar: false` pela marca do sumário (`readOutOfStudy`). Os padrões (escada e `estudar` ausente) voltam sem o campo, com o mesmo sentido. Sem a linha ou sem as entradas do sumário (arquivo anterior à 3.28.0 ou alterado fora do app), valem os padrões, e a lista de perdas avisa (`LOSSES.reviewMode` e `LOSSES.outOfStudy`).
- **Ainda não há controle no app** para escolher o modo ou desmarcar o conteúdo (Decisão 53e): escolher ao criar fica para a E03; trocar já existe no Gerenciar, nas telas dos Prompts 25 (feito) (PDF) e 26 (EPUB), sobre as operações `setReviewMode` e `setLessonStudy` (Prompt 24, feito). O Caderno de teste com o intervalo e conteúdos desmarcados está em `tests/fixtures/notebook-review-modes.json`.

## Notas pessoais (E02, Decisão 57)

Notas livres em Markdown simples no fim do Caderno, independentes dos conteúdos (o diário pessoal é uma nota, Decisão 50). Modelo e validação em [`js/study/notebook.js`](../js/study/notebook.js), operações em [`js/study/notebook-notes.js`](../js/study/notebook-notes.js), Markdown em [`js/core/markdown.js`](../js/core/markdown.js), links internos em [`js/study/internal-links.js`](../js/study/internal-links.js) e o painel em [`js/ui/notebookNotes.js`](../js/ui/notebookNotes.js).

- **Campos:** `notasAtivas` (booleano; sem o campo, a seção está ligada) e `notas` (lista; sem o campo, vazia), entre `avisosCopiaQuebrada` e `sessoes`. Cada nota tem, nesta ordem, `id`, `titulo`, `markdown`, `dataCriacao`, `dataEdicao` e `edicoes`, sem cópia das versões anteriores. Campo ausente continua ausente, então a ida e volta é idêntica, com e sem as notas.
- **Limites:** até 200 notas (`MAX_NOTES`) e 10.000 caracteres por nota (`MAX_NOTE_SIZE`). No pior caso, 200 notas cheias somam cerca de 2 MB em letras latinas e até 6 MB em escrita de 3 bytes por caractere (japonês, chinês, coreano), dentro dos 20 MB do arquivo, que continuam valendo para o Caderno inteiro.
- **Validação:** id fora do padrão ou repetido, título vazio ou longo, `markdown` que não é texto, datas inválidas ou `dataEdicao` antes de `dataCriacao`, `edicoes` que não é inteiro ≥ 0 ou `notasAtivas` que não é booleano recusam o Caderno ("Uma nota do Caderno está incompleta ou corrompida."); acima dos limites, "A nota passou do limite de 10.000 caracteres." e "O Caderno chegou ao limite de 200 notas.". O Caderno continua exigindo pelo menos um conteúdo.
- **Seção desligada (Decisão 57a):** esconde as notas do PDF e do EPUB sem apagá-las. O `.shn` e o JSON continuam levando as notas, e o painel de estudo mostra "Notas: N (seção desligada)". No app, o card diz "Notas desligadas · N guardadas".
- **Operações** (`createNote`, `editNote`, `deleteNote`, `setNotesEnabled`): criar começa com `edicoes: 0`; editar soma 1 e muda `dataEdicao`; apagar e ligar ou desligar não mexem nas outras notas. Nenhuma delas conta como dia de estudo nem entra na revisão (Decisão 57d). No card "Cadernos abertos", a primeira mudança marca o Caderno como editado, e a versão nova sai uma vez por download, por `newNotebookVersion`.

### Markdown simples (Decisão 57c)

Um analisador próprio (`parseMarkdown`) monta um modelo neutro de blocos e trechos, desenhado de três jeitos: no app (só pela template tag `html`), no PDF (jsPDF) e no EPUB (XHTML). Sem biblioteca.

| Elemento          | Escrita                                 | Modelo                                      |
| ----------------- | --------------------------------------- | ------------------------------------------- |
| Títulos           | `# `, `## `, `### `                     | `{ tipo: "titulo", nivel, trechos }`        |
| Parágrafo         | linhas seguidas                         | `{ tipo: "paragrafo", linhas }`             |
| Negrito e itálico | `**a**`, `*a*`, `_a_`                   | trechos com `negrito` e `italico`           |
| Lista             | `- `, `* `, `+ `                        | `{ tipo: "lista", ordenada: false, itens }` |
| Lista numerada    | `1. ` ou `1) ` (vale o primeiro número) | `{ tipo: "lista", ordenada: true, inicio }` |
| Checkbox          | `- [ ] ` e `- [x] `                     | item com `marcado: false` ou `true`         |
| Link interno      | `[texto](#licao:ID "título")`           | trecho com `link: { destino, id, titulo }`  |

Todo o resto é texto literal: HTML (inclusive `<script>`), imagens, citações, código, tabelas e `\` antes de uma pontuação a mostra como texto. Um link com outro endereço (`https://…`, `mailto:…`) aparece como texto, com o endereço visível entre parênteses, sem ser clicável. `toMarkdown` faz o caminho inverso (usado pela recuperação), e `formatSelection` aplica a barra de formatação do painel ao texto selecionado.

### Links internos (Decisão 57f)

Só `#licao:ID` e `#nota:ID`, para um conteúdo ou outra nota do mesmo Caderno. O título do link guarda o número e o título do destino ("Conteúdo 3 · Yesterday", "Nota 2 · Diário"), no idioma da interface; um título antigo ("Conteúdo 3 · Yesterday") que ainda aponta para o mesmo destino fica como está. `resolveLink` resolve pelo `id`; sem ele (por exemplo, depois da recuperação, que cria ids novos), pelo número e pelo título; sem nenhum dos dois, o link fica quebrado e aparece como texto, com o aviso "Link quebrado: o conteúdo ou a nota não existe mais neste Caderno.". No download, `refreshLinks` regrava os links refeitos e os títulos desatualizados (um título no mesmo sentido, em outro idioma, fica como está); se algo mudou, a versão nova sai. A barra do painel tem "Link para" com a lista dos conteúdos e das notas, para a pessoa não digitar o id.

### No PDF e no EPUB (Decisão 57e)

Seção "Notas" depois de todos os conteúdos, no sumário, com a seção ligada e pelo menos uma nota. Cada nota leva a etiqueta "NOTA N", o título, a linha "Criada em · Última edição · Edições" e o corpo. O link resolvido mostra o rótulo "(Conteúdo 3 · Yesterday)" depois do texto, para a recuperação refazê-lo; o quebrado sai como texto comum. Detalhes de cada formato em [`FORMATO-PDF.md`](FORMATO-PDF.md) e [`FORMATO-EPUB.md`](FORMATO-EPUB.md). O painel de estudo ganha a linha "Notas: N" na seção "Sobre o Caderno" quando há notas.

### Recuperação pelas páginas

Ao refazer o Caderno pelo EPUB, aplicam-se os [limites de extração e de capa](FORMATO-EPUB.md#limites-ao-refazer-o-caderno). O limite do JSON continua em 20 MiB.

`buildRecoveredNotebook` refaz cada nota pelo título, pela linha de datas e pelo corpo (títulos, parágrafos, listas, checkbox, negrito e itálico), com ids novos, e os links pelo rótulo "(Conteúdo N · título)" ou o antigo "(Conteúdo N · título)", mapeado para os conteúdos e notas recuperados. Perdas registradas (`LOSSES`): nota que não pôde ser lida (`noteUnread`), datas ou número de edições ausentes (`noteEdits`, que voltam como a data de criação e 0), link cujo destino não foi recuperado (`noteLink`, vira texto), blocos com escrita fora do alfabeto latino que viraram imagem no PDF (`noteImages`) e seção desligada (`notesHidden`: as notas não estão nas páginas e só a cópia do JSON as guarda). Datas futuras viram a data de hoje. Refeita, a nota pode passar de `MAX_NOTE_SIZE` (escapes do Markdown e títulos dos links): o texto não é cortado, e o resto vai para notas "(continuação)" logo depois (`study/recovery-note-split.js`, `noteSplit`), divididas só entre as linhas ou as palavras, sem quebra nova. As continuações só ocupam os lugares livres de `MAX_NOTES`; o que não couber é citado (`noteCut`). (3.49.7)

## Nota de cada conteúdo (Prompt 3, parte 2b, 3.50.0; Decisões 81d e 101)

Um texto opcional em Markdown simples (o mesmo das notas pessoais) que acompanha um conteúdo e aparece no fim dele, sob o título "Nota". Vale para todos os tipos, inclusive os de Idiomas, e é separado das notas pessoais do Caderno e do campo "Nota" de cada item (`notas` do pacote).

- **Campo:** `notaConteudo`, na própria entrada do conteúdo (`sessoes[i]`), ao lado de `campos` e `etiquetas`. No conteúdo avulso, o campo tem o mesmo nome no pacote v3 ([FORMATO-PDF](FORMATO-PDF.md#conteúdo-avulso-3440-prompt-3-parte-1b-decisões-81a-e-83f-a-83h)). Nunca nos dois: ao entrar num Caderno, a Nota do pacote passa para a entrada do conteúdo (`lessonFromMaterial`, `newLesson`), e um `conteudo.notaConteudo` recusa o Caderno.
- **Vazia:** o campo sai. Sem ele, nada aparece no app, no PDF nem no EPUB, e a ida e volta é idêntica.
- **Limite:** 10.000 caracteres (`MAX_NOTE_SIZE`), depois de tirar as linhas vazias do começo e os espaços do fim (`contentNoteText`). Acima dele, salvar é recusado com o aviso "A nota passou do limite de 10.000 caracteres."; o texto nunca é cortado calado, nem ao colar.
- **Links:** `#licao:ID` e `#nota:ID`, como nas notas pessoais. A barra não tem o botão de link; o link escrito à mão ou refeito pela recuperação é resolvido, regravado no download (`refreshLinks`) e remapeado ao combinar cópias (`remapLinks`). O texto que passaria do limite só por causa do título novo do link fica como está.
- **Editar só a Nota** gera a versão nova e não conta como dia de estudo.
- **No PDF e no EPUB:** a última parte do conteúdo, depois da tradução, dos favoritos e da fonte, no corpo normal, sem caixa nem cor de destaque. O link para uma nota pessoal com a seção "Notas" desligada fica como texto.
- **Recuperação pelas páginas:** cada Nota volta inteira, em parte ou se perde, e as duas últimas entram na lista de perdas: blocos em imagem no PDF (`contentNoteImages`), link sem destino, que vira texto (`contentNoteLink`), e Nota que não voltou, inclusive porque o conteúdo não voltou (`contentNoteLost`). Refeita, a Nota pode passar do limite (escapes e títulos dos links): o começo fica nela, e o resto vai para notas pessoais "título do conteúdo (continuação)", no fim da lista (`contentNoteSplit`), só nos lugares livres das 200 notas (`contentNoteCut` diz o que não coube).

## Tipos de Caderno e de conteúdo (E03, Decisões 55, 64 e 69)

O catálogo fica em `js/config.js` (`NOTEBOOK_TYPE_CATALOG`, `LESSON_TYPE_CATALOG` e `LESSON_FIELDS`), e as regras puras em [`js/study/notebook-types.js`](../js/study/notebook-types.js). Os valores gravados são em português, como os outros campos do formato.

| Tipo de Caderno | Conteúdos sugeridas                | "Estudar" inicial |
| --------------- | ---------------------------------- | ----------------- |
| `idiomas`       | palavras, frases, texto, traduzido | sim               |
| `musica`        | letra                              | não               |
| `poesia`        | poema                              | não               |
| `roteiro`       | roteiro                            | não               |
| `livro`         | trecho                             | não               |
| `frases`        | frases                             | não               |
| `anotacoes`     | anotacao                           | não               |
| `culinaria`     | receita                            | não               |
| `documentacao`  | documentacao                       | não               |
| `diario`        | diario                             | não               |
| `misto`         | todos os tipos de conteúdo         | não               |

| Tipo de conteúdo | Modo do corpo | Campos                                  |
| ---------------- | ------------- | --------------------------------------- |
| `palavras`       | palavras      | —                                       |
| `frases`         | frases        | autor, obra                             |
| `texto`          | texto         | —                                       |
| `traduzido`      | texto         | —                                       |
| `letra`          | texto         | artista, musica, album, ano             |
| `poema`          | texto         | autor, obra, ano                        |
| `roteiro`        | texto         | obra, cena                              |
| `trecho`         | texto         | autor, livro, ano, capitulo, paginas    |
| `receita`        | texto         | cozinha, rendimento, tempo, autor, obra |
| `anotacao`       | texto         | —                                       |
| `documentacao`   | texto         | —                                       |
| `diario`         | texto         | data                                    |
| `livre`          | texto         | —                                       |

- **Reservados:** `discografia` (tipo de Caderno) e `cifra` (tipo de conteúdo) ficam fora do catálogo e são recusados até a etapa deles (Prompt 11 e Decisão 69).
- **Sem o campo:** o Caderno sem `tipo` é de Idiomas, e o conteúdo sem `tipo` tem o tipo igual ao modo. Um Caderno anterior à 3.36.0 abre igual e baixa idêntico.
- **Tipo e modo:** o tipo do conteúdo precisa combinar com o `modo` (uma letra é um texto). O tipo só muda o rótulo e os campos; o corpo continua o pacote de `js/contracts/package.js`.
- **Texto com tradução (`traduzido`, 3.66.0, Decisão 125):** um texto com `traducaoAlinhada` e `idiomaDestino` no pacote, sem campo novo. O trecho ainda sem tradução leva `"…"` na lista; sem nenhuma tradução escrita, a lista não é gravada. Uma versão do app anterior à 3.66.0 recusa o Caderno que tem este tipo.
- **Campos (`campos`):** um objeto com chaves do catálogo, de qualquer tipo de conteúdo: ao trocar o tipo, os campos do tipo anterior ficam guardados (Decisão 55d), mas só os do tipo atual aparecem na tela, no PDF e no EPUB. Texto de 1 a 200 caracteres, sem os espaços das pontas, ano inteiro de 1 a 9999 (`ano`) ou data `AAAA-MM-DD` válida (`data`, do Diário; 3.43.0, Decisão 83e). Na recuperação pelas páginas, uma data inválida vira `null`, como um ano inválido. Saem na ordem do catálogo.
- **Etiquetas (`etiquetas`):** até 20 textos de 1 a 40 caracteres, sem quebra de linha nem " · ", sem repetição (maiúsculas, minúsculas, espaços nas pontas e a forma Unicode não contam; `tagKey`).
- **Idioma por conteúdo (Decisão 64):** no Caderno de Idiomas (ou sem tipo), todo conteúdo continua no idioma-base do Caderno. Nos outros tipos, cada conteúdo tem o próprio idioma, de qualquer base de `LANGUAGES`: `appendLesson`, `editedVariant` e o validador deixam de exigir a base do Caderno, que continua sendo o idioma principal (capa e painel).
- **"Estudar" inicial (Decisão 53b):** o conteúdo novo de um Caderno que não é de Idiomas nasce com `estudar: false` (recordação); a pessoa marca o que quer revisar.
- **O que cada tipo aceita (E11, Decisão 71, regra B):** `acceptedLessonTypes`, uma função única para criar, acrescentar e trocar o tipo de um conteúdo. O Caderno de Idiomas aceita Palavras, Frases, Texto e Texto com tradução; o Misto, todos os tipos; os outros, os conteúdos sugeridos, a Anotação e esses quatro de estudo da língua. Um tipo de outro tema (uma Receita num Caderno de Música) é recusado: "Este tipo de Caderno não aceita conteúdos deste tipo. Para juntar conteúdos de outros temas, use um Caderno Misto." A regra vale nas operações (`createNotebook`, `appendLesson` e `applyLessonDetails`, este só quando o tipo muda) e nas telas; o validador não recusa, e um arquivo de outra versão do app com um conteúdo fora da regra continua abrindo (a edição mostra o tipo dela e o mantém).

  | Tipo de Caderno                                     | Aceita                                                   |
  | --------------------------------------------------- | -------------------------------------------------------- |
  | `idiomas`                                           | palavras, frases, texto, traduzido                       |
  | `musica`, `poesia`, `roteiro`, `livro`, `culinaria` | o sugerido, anotacao, palavras, frases, texto, traduzido |
  | `frases`                                            | frases, anotacao, palavras, texto, traduzido             |
  | `anotacoes`                                         | anotacao, palavras, frases, texto, traduzido             |
  | `documentacao`, `diario`                            | o sugerido, anotacao, palavras, frases, texto, traduzido |
  | `misto`                                             | os 13 tipos (o `livre` só aqui, Decisão 83d)             |

- **Tipo restrito, "Tornar Misto" e "Desfazer" (E12, Decisão 73):** a pessoa pode acrescentar um conteúdo de qualquer tipo em qualquer Caderno. Quando o tipo do Caderno não aceita o do conteúdo (`needsMixed`, em `js/study/notebook-type-change.js`, sobre `acceptsLessonType`), a tela avisa que o tipo é restrito e oferece "Tornar Misto" (`turnMixed`): o Caderno passa a ser `misto` e o conteúdo entra. Sem a escolha, nada muda. O "Desfazer", no "Editar Caderno", volta ao tipo anterior (`changeNotebookType`) e mantém os conteúdos de outros tipos, que ganham a marca " · Misto"; daí em diante, um conteúdo novo fora da regra pede o aviso de novo. O tipo anterior só existe na visita: o Caderno **não ganhou campo**. Trocar para qualquer tipo fixo no "Editar Caderno" segue a mesma regra (os conteúdos ficam); para Idiomas, o campo `tipo` sai e o validador continua exigindo um só idioma-base (`idiomaLicao`). A troca não mexe em `versaoConteudo`, `dataAtualizacao` nem `diasEstudo`; a versão nova sai uma vez por download (`newNotebookVersion`), e o conteúdo que entra junto com o "Tornar Misto" conta o dia, como qualquer conteúdo novo.
- **Misto calculado:** um Caderno de tipo fixo com alguma conteúdo que o tipo não aceita (vinda de um arquivo de outra versão do app ou deixada pelo "Desfazer") mostra " · Misto" depois do nome do tipo (capa, painel e card). Desde a E11, os conteúdos de estudo da língua e a Anotação não tornam um tipo fixo misto. O tipo `misto` aceita todas e nunca leva a marca.
- **Validação:** tipo desconhecido ou que não combina com o modo ("O tipo do Caderno ou de um conteúdo não existe ou não combina com o conteúdo do conteúdo."), campo fora do catálogo, vazio ou longo ("Um campo de um conteúdo não existe, está vazio ou passou de 200 caracteres."), ano fora de 1 a 9999 ("Ano inválido. Use um número inteiro de 1 a 9999."), etiqueta inválida, repetida ou acima de 20 recusam o Caderno. A ordem é a do validador: `tipo` do Caderno depois de `idioma`; no conteúdo, `tipo`, `estudar`, `etiquetas` e `campos` depois de `etapaRevisao`. Os campos não mudam `versaoConteudo`.
- **Nas telas (E03 2/2):** o "Criar Caderno" grava `tipo` e `revisao` só quando não são os padrões (Idiomas e a escada), e o conteúdo só ganha `tipo`, `campos` e `etiquetas` quando a pessoa escolhe algo diferente do tipo do modo ou preenche os campos: sem mexer nas opções, o JSON sai igual ao de antes. Trocar o tipo de um conteúdo no "Editar conteúdo" mantém o objeto `campos` inteiro. A tela oferece primeiro os tipos que o Caderno aceita e, num grupo à parte, os outros, que pedem "Tornar Misto" (E12). Mudar só o tipo, os campos ou as etiquetas não entra em `diasEstudo`; a versão nova sai uma vez (`newNotebookVersion`). O formato não mudou.
- **Recuperação pelas páginas:** o tipo do Caderno volta pela linha "Tipo" do painel; o tipo do conteúdo, pela linha "Tipo: …" depois do título (ou pela etiqueta antiga "Conteúdo N · Tipo", lida até o Prompt 33); os campos e as etiquetas, pelas linhas do início do conteúdo, nos 8 idiomas. Perdas registradas: linha "Tipo" ausente (`LOSSES.notebookType`, vale Idiomas), campos ou etiquetas desenhados como imagem no PDF ou ilegíveis (`LOSSES.lessonFieldsImage`) e, sempre, os campos guardados de outros tipos, que a página não mostra (`ALWAYS_LOST`).

### Tamanho com os campos guardados

Medido com 500 conteúdos curtos (`tests/notebook-types-size.test.js`, Caderno de 0,34 MB sem os campos):

| Cenário                                               | A mais          | Por conteúdo |
| ----------------------------------------------------- | --------------- | ------------ |
| Realista (6 campos e 3 etiquetas)                     | +0,14 MB (0,7%) | 309 B        |
| Todos os 13 campos com textos típicos e 20 etiquetas  | +0,52 MB (2,6%) | 1.090 B      |
| Máximo, alfabeto latino (200 e 40 caracteres)         | +1,8 MB (9%)    | 3.804 B      |
| Máximo, escrita de 3 bytes (japonês, chinês, coreano) | +4,8 MB (24%)   | 10.144 B     |

As porcentagens são do limite de 20 MB. O pior caso é o mesmo das notas da E02 (cerca de 6 MB) e só acontece com todos os campos e etiquetas cheios em todos os conteúdos; o limite de 20 MB continua valendo para o Caderno inteiro, sem mudança.

## Validação

A ordem é:

1. Tamanho do texto (até 20 MB).
2. JSON válido.
3. Identificação: `app` e `formato`.
4. Versão: `versao` igual a 1.
5. Metadados: `versaoConteudo`, `id`, `titulo`, `idioma` (idioma-base de `BASE_LANGUAGES`), `tipo` (opcional), `criador`, `imagemCapa` e `revisao` (opcional).
6. Datas do Caderno, inclusive `ultimaRevisao` (data ou `null`).
7. Histórico `diasEstudo`: de 1 a 3650 datas válidas, em ordem crescente e sem repetição.
8. Conteúdos (`sessoes`): pelo menos um e no máximo 500; para cada um, `id` único, `modo`, `titulo`, datas, `horaCriacao`, `etapaRevisao`, `tipo`, `estudar`, `etiquetas` e `campos` (opcionais) e `conteudo` (mesmo `app`, `tipo` igual ao `modo`, pacote na versão 3 e válido, com a variante `conteudo.idioma` na base do Caderno quando o Caderno é de Idiomas).

Qualquer falha recusa o Caderno inteiro, sem corrigir dados em silêncio. O conteúdo é tratado como dado: quando aparecer na tela, será exibido com a template tag `html` de `js/core/dom.js` e nunca executado.

## Versão

Não há compatibilidade com outras versões. Uma mudança incompatível aumenta `versao`, e os arquivos de outras versões são recusados com a mensagem "Este Caderno foi salvo por outra versão do app e não pode ser aberto.", sem migração. O mesmo vale para um `conteudo` com pacote de outra versão.

## Matriz de preservação (Estabilização 12b)

A matriz liga cada campo do Caderno v1 ao que o PDF e o EPUB mostram, ao que volta ao refazer o Caderno pelas páginas e aos testes (Decisão 93, D06). O `conteudo` de cada conteúdo é o pacote v3, com os campos na [matriz do pacote](FORMATO-PDF.md#matriz-de-preservação-estabilização-12b). Onde cada parte fica dentro do EPUB está na [matriz do EPUB](FORMATO-EPUB.md#matriz-de-preservação-estabilização-12b).

**Como ler:**

- **Campo:** o nome serializado, que é também o nome usado no código do Caderno (`js/study/notebook.js` lê e escreve as chaves em português). A coluna **Regra no código** dá a constante ou a função que decide o limite ou o padrão.
- **Ao reabrir:** o JSON e a cópia do Caderno completo (PDF ou EPUB) voltam **idênticos**, com todos os campos, porque a cópia é o próprio JSON conferido pela soma SHA-256. Os testes dessa ida e volta são `notebook` (JSON), `notebook-copy`, `notebook-pdf` e `notebook-epub` (cópia), além dos testes de cada grupo de campos citados na linha. O Caderno leve não leva dados e pede o JSON.
- **Refazer o Caderno:** o que volta quando o Caderno é recuperado pelas páginas (leve sozinho ou cópia quebrada). As perdas citam as chaves de `ALWAYS_LOST` e `LOSSES` ([`js/study/notebook-recovery.js`](../js/study/notebook-recovery.js)), cujo texto e cujo resumo estão em "Refazer o Caderno a partir dos conteúdos", acima. **Perda não listada** acontece mas não aparece na lista que o app mostra.
- **Testes:** arquivos de `tests/`, sem o `.test.js`.

### Caderno

| Campo                 | Obrigatório e padrão                    | Limites e validação                                                            | Regra no código                        | PDF e EPUB                                                                   | Refazer o Caderno                                                                                                                             | Testes                                                                     |
| --------------------- | --------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `app`, `formato`      | Sim                                     | `aprendendo-palavras` e `caderno`; outro valor recusa                          | `APP.id`, `NOTEBOOK_FORMAT`            | Na identificação visível e no marcador                                       | Gerados                                                                                                                                       | `notebook`                                                                 |
| `versao`              | Sim                                     | Só 1; outra versão recusa, sem migração                                        | `NOTEBOOK_VERSION`                     | No marcador (`caderno:v1`)                                                   | Gerado                                                                                                                                        | `notebook`, `notebook-copy`                                                |
| `versaoConteudo`      | Sim; começa em 1                        | Inteiro ≥ 1; + 1 por operação ou por download                                  | `newNotebookVersion`, `appendLesson`   | Capa, painel e identificação (`v3`)                                          | A lida + 1                                                                                                                                    | `notebook`, `lesson-review`, `notebook-recovery`                           |
| `id`                  | Sim                                     | `A-Z`, `a-z`, `0-9`, `.`, `-`, `_`; até 100 caracteres                         | `validateNotebook`                     | Na identificação visível                                                     | O mesmo                                                                                                                                       | `notebook-copy`, `notebook-recovery`                                       |
| `titulo`              | Sim                                     | Até 200 caracteres                                                             | `MAX_SHORT_TEXT`                       | Capa; fora do Latin-1, imagem no PDF                                         | Volta; em imagem, `LOSSES.notebookTitle`                                                                                                      | `notebook`, `notebook-recovery`, `notebook-recovery-epub-limits`           |
| `idioma`              | Sim; fixo depois de criado (Decisão 22) | Idioma-base de `BASE_LANGUAGES`; variante recusa                               | `validateNotebook`                     | Nome do idioma na capa e no painel                                           | Pelo nome da capa; sem ele, a base do primeiro conteúdo                                                                                       | `notebook`, `notebook-recovery`                                            |
| `tipo`                | Opcional; sem o campo, `idiomas`        | `NOTEBOOK_TYPES` (sem os reservados)                                           | `NOTEBOOK_TYPE_CATALOG`                | "Tipo: …" na capa e no painel, com " · Misto" calculado                      | Pela linha "Tipo"; sem ela, `LOSSES.notebookType` (fica Idiomas)                                                                              | `notebook-types-model`, `notebook-types-files`                             |
| `criador`             | Opcional                                | Até 200 caracteres                                                             | `MAX_SHORT_TEXT`                       | Capa e painel                                                                | Volta                                                                                                                                         | `notebook`, `notebook-recovery`                                            |
| `imagemCapa`          | Opcional                                | Data URL PNG, JPEG ou WebP, até 2 MB; corrompida, capa padrão e aviso          | `MAX_COVER_SIZE`                       | Imagem da capa                                                               | EPUB: volta, dentro do orçamento; senão `LOSSES.epubCover`. PDF: JPEG igual; as outras, `LOSSES.pdfCoverChanged`; ilegível, `LOSSES.pdfCover` | `notebook-pdf`, `notebook-epub`, `notebook-recovery`, `pdf-cover-recovery` |
| `revisao`             | Opcional; sem o campo, a escada         | `{ modo: "intervalo", dias }` de 1 a 360, ou `"nenhum"`; a escada tira o campo | `REVIEW_MODES`, `REVIEW_INTERVAL_DAYS` | "Modo de revisão: …" no painel                                               | Pela linha do painel; sem ela, `LOSSES.reviewMode` (fica a escada)                                                                            | `review-mode`, `review-mode-files`                                         |
| `dataCriacao`         | Sim                                     | `AAAA-MM-DD`                                                                   | `validateNotebook`                     | Capa e painel                                                                | Volta; sem ela, o primeiro dia de estudo                                                                                                      | `notebook`, `notebook-recovery-epub-limits`                                |
| `dataAtualizacao`     | Sim                                     | `AAAA-MM-DD`                                                                   | `newNotebookVersion`                   | Capa e painel                                                                | A data de hoje (nova versão)                                                                                                                  | `notebook`, `notebook-recovery`                                            |
| `ultimaRevisao`       | Sim; `null` sem revisão                 | `AAAA-MM-DD` ou `null`                                                         | `recordLessonReview`                   | "Última revisão no app" no painel                                            | Volta                                                                                                                                         | `notebook`, `notebook-recovery`                                            |
| `diasEstudo`          | Sim; pelo menos o dia da criação        | De 1 a 3650 datas, em ordem e sem repetir; o mais antigo sai no limite         | `recordStudyDay`, `MAX_STUDY_DAYS`     | Calendário de 12 semanas e "total de dias" no painel                         | Os do calendário + criação, conteúdos e última revisão; os mais antigos, `LOSSES.dias`                                                        | `notebook`, `notebook-calendar`, `notebook-recovery`                       |
| `recuperadoEm`        | Opcional                                | `AAAA-MM-DD`                                                                   | `buildRecoveredNotebook`               | Não                                                                          | A data de hoje                                                                                                                                | `notebook-recovery`                                                        |
| `copiaQuebradaEm`     | Opcional                                | `AAAA-MM-DD`                                                                   | `recordBrokenCopy`                     | Não (só o aviso abaixo)                                                      | Gravado de novo quando a recuperação vem de uma cópia quebrada; no leve sozinho, não                                                          | `notebook-broken-copy`, `notebook-recovery`                                |
| `avisosCopiaQuebrada` | Opcional; exige `copiaQuebradaEm`       | Inteiro de 0 a 3; sai no quarto download                                       | `consumeBrokenCopyNotice`              | Aviso reforçado em "Arquivos do Caderno"                                     | 3, junto com `copiaQuebradaEm`                                                                                                                | `notebook-broken-copy`                                                     |
| `notasAtivas`         | Opcional; sem o campo, ligada           | Booleano                                                                       | `setNotesEnabled`                      | Desligada: nenhuma nota nas páginas e "Notas: N (seção desligada)" no painel | Desligada: `notasAtivas: false` e `LOSSES.notesHidden` (as notas não voltam)                                                                  | `notebook-notes`, `notes-files`                                            |
| `notas`               | Opcional; sem o campo, nenhuma          | Até 200 notas; ver a tabela das notas                                          | `MAX_NOTES`                            | Seção "Notas" depois dos conteúdos                                           | Ver a tabela das notas                                                                                                                        | `notebook-notes`, `notes-files`                                            |
| `sessoes`             | Sim                                     | De 1 a 500 conteúdos; a ordem é a do array                                     | `MAX_LESSONS`                          | Um capítulo (EPUB) ou uma página nova (PDF) por conteúdo, na ordem           | Os conteúdos lidos; os ilegíveis, `LOSSES.unreadLesson` ou `LOSSES.imageLesson`                                                               | `notebook`, `notebook-recovery`                                            |
| Arquivo inteiro       | —                                       | JSON até 20 MB; a cópia que descompacta para mais de 20 MB é recusada          | `MAX_NOTEBOOK_SIZE`                    | —                                                                            | O Caderno refeito também cabe em 20 MB                                                                                                        | `notebook`, `notebook-pdf`, `notebook-copy`                                |

### Conteúdo (cada item de `sessoes`)

| Campo          | Obrigatório e padrão                   | Limites e validação                                                                         | Regra no código                       | PDF e EPUB                                                                       | Refazer o Caderno                                                                                                                                                         | Testes                                                                         |
| -------------- | -------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `id`           | Sim                                    | Único no Caderno; mesmo padrão do id do Caderno                                             | `validateNotebook`                    | Não (só nos links internos)                                                      | `ALWAYS_LOST` (ids novos); os links das notas são refeitos pelo número                                                                                                    | `notebook`, `notebook-recovery`, `notes-files`                                 |
| `modo`         | Sim                                    | `palavras`, `frases` ou `texto`; igual a `conteudo.tipo`                                    | `TYPES`                               | O desenho do corpo                                                               | Volta; sem a linha "Tipo: …" no rótulo novo, `LOSSES.unreadLesson`                                                                                                        | `notebook`, `notebook-recovery-labels`                                         |
| `titulo`       | Sim                                    | Até 200 caracteres                                                                          | `MAX_SHORT_TEXT`                      | "Título: …" e o sumário ("Conteúdo N · Tipo · título")                           | Volta; em imagem, `LOSSES.lessonTitle` (fica "Conteúdo N")                                                                                                                | `notebook-pdf`, `notebook-recovery`                                            |
| `dataCriacao`  | Sim                                    | `AAAA-MM-DD`                                                                                | `validateNotebook`                    | "Criado em" no cabeçalho                                                         | Volta; sem ela, o conteúdo não entra (`LOSSES.unreadLesson`)                                                                                                              | `notebook-recovery`                                                            |
| `horaCriacao`  | Sim                                    | `HH:MM`, de 00:00 a 23:59                                                                   | `createNotebook`, `appendLesson`      | Não                                                                              | `ALWAYS_LOST` (fica 00:00)                                                                                                                                                | `notebook`, `notebook-recovery`                                                |
| `dataRevisao`  | Sim                                    | `AAAA-MM-DD`                                                                                | `nextReviewByMode`, `setReviewDate`   | "Revisar em" no cabeçalho e no sumário                                           | Volta; ilegível, vira hoje, com `LOSSES.reviewDate`                                                                                                                       | `notebook-review`, `notebook-recovery`, `notebook-recovery-functions`          |
| `etapaRevisao` | Sim                                    | Índice em `REVIEW_STEPS` (0 a 5)                                                            | `computeNextReview`                   | "Etapa N/6"                                                                      | Pela "Etapa N/6"; ilegível, 0, com `LOSSES.reviewStep`                                                                                                                    | `notebook`, `notebook-recovery-epub-limits`, `notebook-recovery-functions`     |
| `tipo`         | Opcional; sem o campo, igual ao `modo` | `LESSON_TYPES`, compatível com o modo                                                       | `LESSON_TYPE_CATALOG`                 | "Tipo: …" e o nome no sumário                                                    | Pela linha "Tipo" (ou o rótulo antigo, até o Prompt 33)                                                                                                                   | `notebook-types-model`, `notebook-types-files`, `notebook-recovery-labels`     |
| `estudar`      | Opcional; sem o campo, `true`          | Booleano; nasce `false` fora de Idiomas (Decisão 53b)                                       | `setLessonStudy`, `inReview`          | Marca "Fora do estudo" no sumário                                                | Pela marca do sumário; sem ela, `LOSSES.outOfStudy`                                                                                                                       | `review-mode`, `review-mode-files`                                             |
| `etiquetas`    | Opcional                               | Até 20, de 1 a 40 caracteres, sem quebra de linha nem " · ", sem repetir (`tagKey`)         | `MAX_TAGS`, `MAX_TAG_LENGTH`          | "Etiquetas: a · b"                                                               | Volta; em imagem no PDF, `LOSSES.lessonFieldsImage`                                                                                                                       | `notebook-types-model`, `notebook-types-files`                                 |
| `campos`       | Opcional                               | Chaves de `LESSON_FIELDS` de qualquer tipo; texto de 1 a 200, ano de 1 a 9999, data real    | `MAX_FIELD_LENGTH`, `YEAR_LIMITS`     | Uma linha por campo **do tipo atual**, na ordem do catálogo                      | Os do tipo atual voltam; em imagem, `LOSSES.lessonFieldsImage`; os de outros tipos, `ALWAYS_LOST`                                                                         | `notebook-types-model`, `notebook-types-files`                                 |
| `notaConteudo` | Opcional; vazia, o campo sai           | Texto de até 10.000 caracteres; acima dele, vazio ou de outro tipo, recusa                  | `MAX_NOTE_SIZE`, `validateLessonNote` | A última parte do conteúdo, sob o título "Nota"                                  | Volta pela estrutura (`toMarkdown`); `LOSSES.contentNoteImages`, `LOSSES.contentNoteLink`, `LOSSES.contentNoteSplit`, `LOSSES.contentNoteCut` ou `LOSSES.contentNoteLost` | `content-note`, `content-note-pdf`, `content-note-epub`, `content-note-screen` |
| `conteudo`     | Sim                                    | Pacote v3 válido, com `revisao: null`; no Caderno de Idiomas, a variante na base do Caderno | `validatePackage`                     | Ver a [matriz do pacote](FORMATO-PDF.md#matriz-de-preservação-estabilização-12b) | Ver a coluna "No Caderno" da matriz do pacote                                                                                                                             | `notebook`, `notebook-recovery`                                                |

### Nota (cada item de `notas`)

| Campo         | Obrigatório e padrão | Limites e validação                                   | Regra no código                  | PDF e EPUB                                                   | Refazer o Caderno                                                                                                                                                                                                              | Testes                                                           |
| ------------- | -------------------- | ----------------------------------------------------- | -------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `id`          | Sim                  | Mesmo padrão do id do Caderno; único entre as notas   | `createNote`                     | Não (só nos links `#nota:ID`)                                | Ids novos, com `LOSSES.noteIds`; os links são refeitos pelo número                                                                                                                                                             | `notebook-notes`, `notes-files`, `notebook-recovery`             |
| `titulo`      | Sim                  | Até 200 caracteres                                    | `MAX_SHORT_TEXT`                 | "NOTA N" e o título                                          | Volta; sem título ou sem data, `LOSSES.noteUnread`                                                                                                                                                                             | `notebook-notes`, `notes-files`                                  |
| `markdown`    | Sim (pode ser vazio) | Até 10.000 caracteres; Markdown simples (Decisão 57c) | `MAX_NOTE_SIZE`, `parseMarkdown` | O corpo desenhado (títulos, listas, negrito, itálico, links) | Pela estrutura (`toMarkdown`); escrita em imagem no PDF, `LOSSES.noteImages`; link sem destino, `LOSSES.noteLink`; refeita acima do limite, o resto em notas "(continuação)", `LOSSES.noteSplit` (sem lugar, `LOSSES.noteCut`) | `notebook-notes`, `notes-files`, `notebook-recovery-text-labels` |
| `dataCriacao` | Sim                  | `AAAA-MM-DD`                                          | `createNote`                     | "Criada em"                                                  | Volta; data futura vira hoje                                                                                                                                                                                                   | `notes-files`                                                    |
| `dataEdicao`  | Sim                  | `AAAA-MM-DD`, não anterior à `dataCriacao`            | `editNote`                       | "Última edição"                                              | Volta; ilegível, `LOSSES.noteEdits` (fica a data de criação)                                                                                                                                                                   | `notes-files`                                                    |
| `edicoes`     | Sim                  | Inteiro ≥ 0                                           | `editNote`                       | "Edições"                                                    | Volta; ilegível, `LOSSES.noteEdits` (fica 0)                                                                                                                                                                                   | `notes-files`                                                    |

**Campos calculados, que não são gravados:** as palavras repetidas (`repeatedWords`), o status do Caderno, a sequência, o recorde, as marcas do sumário, o " · Misto" e o mapa de páginas. Eles saem nas páginas e são calculados de novo a cada geração, então nunca se perdem. A recuperação ignora as linhas das palavras repetidas (`notebook-repeated-files`).

### Divergências registradas

Nenhuma. As perdas não listadas que a 12b-2 registrou (ids das notas, `dataRevisao` e `etapaRevisao` ilegíveis, `id` e `criadoEm` do pacote) entraram na lista de perdas na Estabilização 14 (3.49.2).
