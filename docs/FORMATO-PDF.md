# Formato dos PDFs

Na orientação final dos materiais de Idiomas, **Ler** abre a escolha do formato. Selecione **PDF** e o arquivo para estudar. Para os demais tipos avulsos, **Abrir conteúdo salvo** leva ao editor. Os dois formatos usam `reopenTip` de `js/study/content-file.js`.

## Pacote de dados (versão 3)

Todo PDF gerado pelo app guarda, no campo **Keywords** das propriedades do documento, o texto:

```text
aprendendo-palavras:v3:<JSON em UTF-8 codificado em Base64>
```

O Base64 mantém o campo em ASCII puro, então acentos e escritas não latinas sobrevivem intactos. O JSON tem esta forma:

```jsonc
{
  "app": "aprendendo-palavras",
  "versao": 3,
  "id": "5f0c…",                  // identifica o material ao reexportar o documento
  "tipo": "palavras",             // "palavras" | "frases" | "texto"
  "titulo": "Inglês — Conteúdo 3",
  "idioma": "en-US",              // código BCP-47 suportado pelo app
  "criadoEm": "2026-10-18T14:00:00.000Z",
  "itens": ["apple", "banana"],   // para palavras e frases
  "contextos": [                  // opcional: frase de origem de cada palavra, na mesma ordem
    "I ate an apple after lunch.",
    "The banana is ripe."
  ],
  "significados": ["maçã", "banana"], // opcional, na ordem dos itens
  "notas": ["fruta", ""],             // opcional, na ordem dos itens
  "progresso": [                      // opcional, na ordem dos itens
    { "revisadoEm": "2026-10-18", "revisarEm": "2026-10-21", "nivel": "fraca" },
    null
  ],
  "texto": "…",                   // para textos
  "traducao": "…",                // opcional: tradução para o português — texto (textos)
                                  //   ou lista com uma tradução por item, na mesma ordem
  "nivel": "iniciante",           // opcional: metadado de versões anteriores
  "fonte": {                      // opcional: origem do conteúdo (atribuição exigida pela licença)
    "nome": "Wikipédia",
    "titulo": "Economics",
    "url": "https://simple.wikipedia.org/wiki/Economics",
    "licenca": "CC BY-SA 4.0"
  },
  "tipoConteudo": "diario",       // opcional (3.44.0): o tipo do catálogo do conteúdo avulso
  "campos": { "data": "2026-12-18" }, // opcional (3.44.0): os campos desse tipo
  "revisao": {                    // opcional
    "etapa": 1,                   // posição em [1, 3, 7, 14, 30, 60] dias
    "intervaloDias": 3,
    "revisarEm": "2026-10-21",    // data local AAAA-MM-DD
    "historico": ["2026-10-18"]   // revisões concluídas
  }
}
```

Implementação: [`js/contracts/package.js`](../js/contracts/package.js). A tela Revisar ainda importa arquivos JSON de materiais legados no formato `{ "app": "aprendendo-palavras", "materiais": [ … ] }`. Essa leitura é temporária e será removida (ver "Mudanças de formato").

### Conteúdo avulso (3.44.0; Prompt 3, parte 1b; Decisões 81a e 83f a 83h)

Todo conteúdo nasce avulso: no editor geral, **Salvar avulso** baixa o pacote v3 em JSON, PDF ou EPUB, e **Abrir conteúdo salvo** (em "Continuar", na tela inicial) o reabre no editor. É o mesmo pacote, com dois campos opcionais, sem subir a versão (exceção aprovada da Decisão 81):

| Campo          | Formato                                                                                                                                                     | Inválido                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `tipoConteudo` | um tipo do catálogo (`LESSON_TYPE_CATALOG`) cujo modo é o `tipo` do pacote e diferente dele (`diario`, `receita`…)                                          | descartado; vale o modo, como antes                                |
| `campos`       | objeto com chaves de `LESSON_FIELDS`, nas regras do conteúdo do Caderno: texto de 1 a 200 caracteres, ano inteiro de 1 a 9999, data `AAAA-MM-DD` que existe | só o campo inválido é descartado; sem nenhum válido, o objeto some |

- O arquivo abre mesmo com um campo inválido (Decisão 83f). Os campos saem na ordem do catálogo.
- O corpo continua em `texto` (os tipos novos são todos do modo Texto), sem campo novo. O conteúdo avulso sai com `revisao: null` (os conteúdos de recordação não entram em revisão, Decisões 50 e 53).
- Tamanho medido: um Diário com a data acrescenta 55 bytes ao JSON e 72 ao Base64 embutido; uma Receita com três campos, 97 e 132.
- O **JSON** do avulso é o próprio pacote (Decisão 83g), lido pelo mesmo leitor do JSON de material (`parseJson`).
- Um conteúdo de **Idiomas** (sem `tipoConteudo`) reaberto no editor mostra o corpo só para leitura (Decisão 83h); "Salvar avulso" devolve o pacote inteiro, só com o título novo, e "Adicionar ao caderno" leva o material inteiro (traduções e progresso), como o "Incrementar ao Caderno".
- Ao virar conteúdo de um Caderno (pelo editor ou pelo "Criar Caderno" de um material aberto), `tipoConteudo` e `campos` passam para o `tipo` e os `campos` do conteúdo (`lessonFromMaterial`) e saem do corpo.
- "Abrir conteúdo salvo" recusa, com o caminho certo, um Caderno ("use Abrir Caderno"), um Marcador ("use Abrir marcador") e um arquivo sem o pacote ("use o cartão Ler").

## Revisão espaçada

- Ao exportar, o usuário escolhe a próxima revisão (a etapa recomendada vem pré-selecionada).
- Ao concluir o estudo de um material aberto a partir de um PDF, a revisão avança uma etapa em memória. Baixar um novo PDF grava a nova data no documento.
- Listas podem guardar significado, nota e progresso por item (`revisadoEm`, `revisarEm`, `nivel`: `fraca` ou `forte`). Esses campos viajam no pacote e aparecem no PDF; sem exportar um novo arquivo, não são mantidos.
- A tela de revisão filtra itens fracos/vencidos e monta a fila “Para hoje” usando apenas os PDFs abertos nesta visita.
- Não há agenda local entre visitas; ao reabrir um documento, a data salva nele é a referência.

## Leitura (ordem de tentativas)

1. Pacote nas propriedades (`Keywords`, depois `Subject`).
2. Formatos das versões 1 e 2, reconstruídos a partir do texto extraído ([`js/files/legacy.js`](../js/files/legacy.js)):
   - listas numeradas (`1. casa 2. carro …`) com o bloco `=== METADADOS DO ESTUDO ===`;
   - textos entre `=== CONTEUDO ===` e `=== FIM CONTEUDO ===`, com `DATA_REVISAR` opcional.
3. Texto livre, tratado como um texto para leitura.

## Layout visível

- Cabeçalho com título, tipo e idioma; faixa com data de geração, quantidade e data de revisão.
- Palavras sem contexto em três colunas; palavras com contexto em cartões legíveis; frases numeradas; ou texto em parágrafos.
- Quando presente, `contextos` acompanha as palavras por posição e é preservado ao reabrir ou combinar PDFs.
- `significados`, `notas` e `progresso` são campos opcionais alinhados item a item, preservados na importação e mesclagem; significados, notas e níveis são impressos junto ao item.
- Nos textos, linhas curtas sem pontuação final (títulos de seção) aparecem em destaque.
- Quando o conteúdo tem `fonte`, uma linha de atribuição (com link) aparece após o texto.
- Logo depois do conteúdo, o quadro “Como revisar este arquivo”.
- Conteúdo avulso com `tipoConteudo` (3.44.0, `js/study/content-file.js`, o mesmo no EPUB): o cabeçalho mostra o nome do tipo (“DIÁRIO · Português”); cada campo preenchido sai numa linha de 9 pt antes do corpo (“Data: 2026-12-18”), como no início do conteúdo do Caderno; o checklist da revisão não aparece; o quadro do fim passa a “Como abrir este arquivo”, com “escolha "Abrir conteúdo salvo"”.
- Com `traducao`: uma página extra no fim, “Tradução (português)”, com a mesma numeração da lista (palavras/frases) ou os mesmos parágrafos e títulos (textos). Uma tradução de lista só é aceita se tiver um item para cada item da lista.
- PDFs das versões 3.3 a 3.5 podem ter um campo `glossario` (tradução antiga); ele é ignorado na leitura enquanto a leitura de formatos antigos existir.
- Rodapé de cada página com o nome do app, a data de geração e “Página X de Y”.
- PDF do Caderno (detalhes em [`FORMATO-CADERNO.md`](FORMATO-CADERNO.md)): o painel termina a seção de revisões com a linha “Modo de revisão: …” (E01), e o sumário mostra a etiqueta “FORA DO ESTUDO”, em texto e com fundo cinza, nos conteúdos com `estudar: false`, no lugar das marcas de atrasada e de hoje.
- Tipos de Caderno e de conteúdo (E03, `js/pdf/notebook.js`): a capa e o painel ganham a linha “Tipo: Música” (com “ · Misto” quando calculado; sempre presente, inclusive “Tipo: Idiomas”); o sumário usa o nome do tipo do conteúdo (“Conteúdo 2 · Letra · Yesterday”) no lugar do nome do modo. Depois da linha do idioma do conteúdo, cada campo preenchido do tipo atual sai numa linha de 9 pt (“Artista: The Beatles”), seguido da linha “Etiquetas: violão · anos 60”; o espaço do cabeçalho é o mesmo de antes quando o conteúdo não tem campos nem etiquetas. O rótulo é sempre texto; o valor fora do Latin-1 vira imagem ao lado do rótulo (`raster.js`), e a recuperação registra a perda. Linhas longas quebram em mais de uma linha, que a recuperação junta.
- Seção “Notas” do Caderno (E02, `js/pdf/notes.js`): depois de todos os conteúdos, com a entrada “Notas” no sumário e uma linha “Nota N · título” por nota, cada uma com link e número da página e cada nota numa página nova: a etiqueta “NOTA N”, o título, a linha “Criada em · Última edição · Edições” e o corpo. O Markdown é desenhado com o jsPDF: títulos em negrito (15, 13,5 e 12,5 pt), parágrafos em 11 pt diagramados palavra por palavra com as quatro fontes da Helvetica, listas recuadas com o marcador em texto (“·”, “N.”, “[ ]” ou “[x]”, que dá para marcar à caneta). Cada palavra vai num conteúdo marcado invisível (`BMC … EMC`) com a ênfase do próprio trecho (`/Span`, `/Strong`, `/Em`, `/StrongEm`; o marcador da lista em `/Lbl`), para a recuperação separar as palavras e ler o negrito e o itálico. O link interno sai na cor primária, sublinhado, com o rótulo “(Conteúdo 3 · Yesterday)” depois do texto, e a anotação de link é criada depois que todas as páginas existem, como no sumário; o link quebrado sai como texto comum. Um bloco com escrita fora do Latin-1 vira imagem inteira (`raster.js`), com um `/Figure` vazio no lugar, e os links dele vão numa linha latina clicável em cima (Decisão 41); a forma latina do texto da nota entra com o Prompt 24. Com a seção desligada, nada de notas nas páginas (a cópia do JSON continua levando as notas).
- Rótulo “Conteúdo” (Prompt 3, parte 2a; Decisões 80 e 81c, 3.46.0): cada conteúdo do Caderno começa pela etiqueta “CONTEÚDO N” (9 pt, negrito, na cor primária), o título na linha “Título: …” (18 pt, negrito) e, logo abaixo, a linha “Tipo: Diário” (12 pt, `TYPE_LINE_SIZE` de `pdf/exporter.js`, na cor suave), antes da faixa das datas. O sumário diz “Conteúdo N · Tipo · título”, e o link das notas, “(Conteúdo 3 · Yesterday)”. Até o Prompt 33, a recuperação lê também o rótulo antigo (“LIÇÃO N · TIPO”, o título sem rótulo, “Lição N · …” no sumário e nos links): o tipo vem da etiqueta no antigo e da linha “Tipo” no novo; sem essa linha, o conteúdo não é lido (`unreadLesson`). Só os rótulos mudam: o JSON embutido e o marcador continuam os mesmos.
- As fontes padrão do PDF cobrem apenas o Latin-1. Textos com outros caracteres (cirílico, CJK…) são desenhados como imagem via canvas com as fontes do sistema; os dados exatos continuam no pacote.

## Nome dos arquivos

O PDF segue o formato `<tipo>_<titulo>_<data>_<hora>.pdf`. O prefixo identifica o modo (`texto`, `frases` ou `palavras`), e a data/hora usa o relógio local do dispositivo. Por exemplo: `frases_viagem_2026-10-18_09h05.pdf`. O conteúdo avulso dos tipos com `tipoConteudo` usa o prefixo `conteudo` em JSON, PDF e EPUB (`conteudo_meu-dia_2026-12-18_10h05.json`); o de Idiomas, o prefixo do modo. O MP3 exportado sozinho usa o mesmo padrão e extensão `.mp3`; no kit, ambos compartilham exatamente o mesmo nome-base.

O MP3 usa tags ID3v2.3 (UTF-16) com título, artista/app, tipo e ano; o comentário inclui idioma e, quando escolhida, a data `Revisar em`. A ordem aleatória do áudio de palavras/frases não muda a lista no PDF; quando a opção de numeração está ligada, ela se refere à posição original na lista.

## Mudanças de formato

O app não mantém compatibilidade com arquivos gerados por versões anteriores. Uma mudança incompatível no pacote usa um novo marcador (`…:v4:`) e vale só para os arquivos novos: a versão anterior não é lida nem migrada, e o arquivo antigo é recusado com uma mensagem clara.

A leitura antiga que ainda existe no código é temporária e será removida, como registrado em `PLANO-DE-MELHORIAS.md` ("Remover a leitura de formatos antigos"): os PDFs das versões 1 e 2 (`js/files/legacy.js`), o campo `glossario` e o JSON de materiais legados.

## Matriz de preservação (Estabilização 12b)

A matriz liga cada campo do pacote v3 ao que a pessoa vê no PDF e no EPUB, ao que volta ao refazer o JSON de um Caderno pelas páginas e aos testes que mostram isso (Decisão 93, D06). O pacote é o mesmo no PDF, no EPUB, no campo `conteudo` de cada conteúdo do Caderno e no `material` do Marcador. Por isso esta matriz vale para os quatro formatos, e as matrizes do [EPUB](FORMATO-EPUB.md#matriz-de-preservação-estabilização-12b), do [Caderno](FORMATO-CADERNO.md#matriz-de-preservação-estabilização-12b) e do [progresso](FORMATO-PROGRESSO.md#matriz-de-preservação-estabilização-12b) remetem a ela.

**Como ler:**

- **Campo:** o nome serializado no JSON. Na coluna **Código** fica o nome do parâmetro em `createPackage` ([`js/contracts/package.js`](../js/contracts/package.js)). A validação fica em [`js/contracts/validation.js`](../js/contracts/validation.js) e em [`js/contracts/fields.js`](../js/contracts/fields.js).
- **Obrigatório e padrão:** o que `validatePackage` exige e o valor que ele põe quando o campo falta. "Descartado" quer dizer que o campo inválido some sem recusar o pacote. Os pacotes recusados devolvem `null`.
- **PDF e EPUB:** o que aparece na página. O pacote inteiro vai sempre embutido (`Keywords` no PDF, `ap:pacote` no EPUB), e ao reabrir pelo pacote **nenhum campo se perde**. As colunas dizem só o que a pessoa vê.
- **Sem o pacote:** um PDF ou EPUB de material avulso que perdeu o pacote (editado ou convertido em outro programa) abre como texto livre ou, nos PDFs das versões 1 e 2, pela leitura antiga ("Leitura (ordem de tentativas)"). Todos os campos se perdem, menos o texto visível. Não há lista de perdas para o material avulso.
- **No Caderno:** o que volta quando o JSON do Caderno é refeito pelas páginas (`lessonPackage`, em [`js/study/notebook-recovery.js`](../js/study/notebook-recovery.js)). As perdas citam as chaves de `ALWAYS_LOST` e `LOSSES`, cujo texto e cujo resumo estão em [`FORMATO-CADERNO.md`](FORMATO-CADERNO.md#refazer-o-json-a-partir-dos-conteúdos-prompt-11-feito). **Perda não listada** é uma perda que acontece mas que o app não mostra na lista (ver "Divergências registradas").
- **Testes:** arquivos de `tests/`, sem o `.test.js`. **Sem teste** diz que nenhum teste confere essa ida e volta. As lacunas ficam para a [Estabilização 13](../prompts/estabilizacao/abertos/13-consistencia.md) e a [14](../prompts/estabilizacao/abertos/14-regressao.md).

| Campo                | Código               | Obrigatório e padrão                                                                     | Limites e validação                                                                                                              | PDF                                                                        | EPUB                                            | No Caderno, ao refazer o JSON                                           | Testes                                                                                             |
| -------------------- | -------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `app`                | —                    | Sim; outro valor recusa                                                                  | `aprendendo-palavras` (`APP.id`)                                                                                                 | Não                                                                        | Não                                             | Gerado                                                                  | `format`, `package-contract`                                                                       |
| `versao`             | `PACKAGE_VERSION`    | Sem o campo, 3                                                                           | Marcador `aprendendo-palavras:v3:`; outro marcador não é lido                                                                    | Não                                                                        | Não                                             | Gerado                                                                  | `package-contract`                                                                                 |
| `id`                 | `id`                 | Sem o campo, `generateId()`                                                              | Texto não vazio                                                                                                                  | Não                                                                        | Em `dc:identifier`, não na página               | Perda não listada: id novo                                              | `package-contract`, `epub-importer`, `pdf-roundtrip`, `content-standalone`                         |
| `tipo`               | `type`               | Sim; fora de `palavras`, `frases` e `texto`, recusa                                      | `TYPES`                                                                                                                          | Cabeçalho "TIPO · Idioma"; o prefixo do nome do arquivo                    | O mesmo                                         | Volta (linha "Tipo" ou o desenho do corpo)                              | `format`, `pdf-roundtrip`, `epub-importer`                                                         |
| `titulo`             | `title`              | Sem o campo, `defaultTitle` ("Palavras estudadas" e os outros)                           | Cortado em 200 caracteres                                                                                                        | Cabeçalho; fora do Latin-1, imagem                                         | `dc:title` e `<h1>`                             | Volta; desenhado como imagem, `LOSSES.lessonTitle`                      | `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                              |
| `idioma`             | `language`           | Repete `idiomaOrigem` (campo de compatibilidade)                                         | Igual a `idiomaOrigem`                                                                                                           | Como `idiomaOrigem`                                                        | Como `idiomaOrigem`                             | Como `idiomaOrigem`                                                     | `format`                                                                                           |
| `idiomaOrigem`       | `sourceLanguage`     | Sem um idioma de `LANGUAGES`, o de `idioma`; senão, `DEFAULT_LANGUAGE`                   | Código de `LANGUAGES`                                                                                                            | Nome do idioma no cabeçalho                                                | O mesmo; `dc:language` e `xml:lang` do capítulo | Volta pela linha "Idioma: …"; sem ela, detecção no texto (Decisão 22)   | `format`, `notebook-recovery`                                                                      |
| `idiomaDestino`      | `targetLanguage`     | Sem um idioma de `LANGUAGES`, `DEFAULT_TARGET_LANGUAGE`                                  | Código de `LANGUAGES`                                                                                                            | Título "Tradução (Idioma)", só com tradução                                | O mesmo; `xml:lang` do capítulo da tradução     | Volta com a tradução; sem tradução, `ALWAYS_LOST` (idioma da tradução)  | `format`, `pdf-roundtrip`, `epub-importer`                                                         |
| `idiomaInterface`    | `uiLanguage`         | Sem um idioma de `UI_LANGUAGES`, `DEFAULT_UI_LANGUAGE`                                   | Os 8 idiomas da interface                                                                                                        | Idioma dos rótulos                                                         | O mesmo                                         | Vale o idioma da interface em que o arquivo foi gerado                  | `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                              |
| `criadoEm`           | `createdAt`          | Sem o campo, a data e hora atuais (ISO)                                                  | Texto                                                                                                                            | Não (a faixa mostra a data de geração)                                     | Não                                             | Perda não listada: a data de hoje                                       | `epub-importer`, `content-standalone`                                                              |
| `itens`              | `items`              | Sim em Palavras e Frases; lista vazia recusa                                             | Itens aparados; os vazios saem                                                                                                   | Lista numerada, grade de três colunas ou cartões                           | Lista numerada                                  | Volta; itens desenhados como imagem, `LOSSES.imageItems`                | `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                              |
| `texto`              | `text`               | Sim em Texto; texto vazio recusa                                                         | Texto                                                                                                                            | Parágrafos, com os títulos de seção em destaque                            | Parágrafos e `<h2>`                             | Volta; linhas em branco e espaços extras, `ALWAYS_LOST`                 | `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                              |
| `contextos`          | `contexts`           | Opcional, só em Palavras; descartado em outro modo ou com outro tamanho                  | Um por item; 500 caracteres                                                                                                      | Linha "Contexto: …"; com contexto, cartões no lugar da grade               | O mesmo                                         | Volta                                                                   | `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                              |
| `significados`       | `meanings`           | Opcional; descartado com outro tamanho                                                   | Um por item; 1.000 caracteres                                                                                                    | Linha "Significado: …"                                                     | O mesmo                                         | Volta                                                                   | `format`, `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                    |
| `notas`              | `notes`              | Opcional; descartado com outro tamanho                                                   | Um por item; 1.000 caracteres                                                                                                    | Linha "Nota: …"                                                            | O mesmo                                         | Volta                                                                   | `format`, `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                    |
| `progresso`          | `progress`           | Opcional; descartado com outro tamanho                                                   | Um por item ou `null`; datas `AAAA-MM-DD` válidas; `nivel` `fraca` ou `forte`                                                    | "Última revisão", "Revisar em", "Nível de dificuldade"; destaque "Revisar" | O mesmo                                         | Volta                                                                   | `format`, `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                    |
| `favoritos`          | `favorites`          | Opcional; descartado com outro tamanho ou sem nenhum `true`                              | Um booleano por item                                                                                                             | Seção "Minhas palavras importantes", com `incluirFavoritos`                | O mesmo                                         | Volta com a seção; sem ela, `ALWAYS_LOST` (favoritos)                   | `format`, `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                    |
| `incluirFavoritos`   | `includeFavorites`   | Opcional                                                                                 | Booleano                                                                                                                         | Liga a seção dos favoritos                                                 | O mesmo                                         | Volta como `true` quando a seção existe                                 | `pdf-roundtrip`, `epub-importer`                                                                   |
| `marcacoesTexto`     | `textMarks`          | Opcional, só em Texto                                                                    | Índices de trechos de leitura existentes, sem repetição                                                                          | Trechos com a etiqueta "REVISAR"                                           | O mesmo                                         | Volta; a divisão em parágrafos em volta muda, `LOSSES.markedParagraphs` | `format`, `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                    |
| `traducao` (lista)   | `translation`        | Opcional em Palavras e Frases; descartada com outro tamanho                              | Uma por item; 500 caracteres                                                                                                     | Página "Tradução", com a mesma numeração                                   | Capítulo `traducao.xhtml`                       | Volta; desenhada como imagem, `LOSSES.lessonTranslation`                | `pdf-roundtrip`, `epub-importer`, `notebook-recovery`                                              |
| `traducao` (texto)   | `translation`        | Opcional em Texto                                                                        | 100.000 caracteres                                                                                                               | Página "Tradução", nos mesmos parágrafos                                   | Capítulo `traducao.xhtml`                       | Volta                                                                   | `pdf-roundtrip`; EPUB: só o capítulo (`epub-exporter`), ida e volta sem teste                      |
| `traducaoAlinhada`   | `alignedTranslation` | Opcional em Texto; descartada se faltar um trecho                                        | Uma por trecho de leitura; 1.000 caracteres                                                                                      | Pares original e tradução                                                  | `<div class="par">` com os dois `xml:lang`      | Volta (texto lado a lado)                                               | `pdf-roundtrip`, `notebook-recovery`; EPUB: só o capítulo (`epub-exporter`), ida e volta sem teste |
| `fonte`              | `source`             | Opcional; descartada sem `nome` nem `url`, ou com `url` que não é https                  | `nome` 80, `titulo` 200, `url` 500, `licenca` 40 caracteres                                                                      | Linha de atribuição com link                                               | O mesmo                                         | Volta                                                                   | `format`, `pdf-roundtrip` (página), `epub-importer`, `notebook-recovery`                           |
| `nivel`              | `level`              | Opcional; descartado fora de `LEVELS`                                                    | `iniciante`, `intermediario` ou `fluente`                                                                                        | Não                                                                        | Não                                             | `ALWAYS_LOST` (nível do material)                                       | `format`                                                                                           |
| `preferenciasEstudo` | `studyPreferences`   | Opcional; cada opção fora dos limites é descartada sozinha                               | Modo de estudo, velocidade (`SPEECH_RATE`), repetições de 1 a 3, pausas fixas, áudio automático, repetir frase e direção do quiz | Não                                                                        | Não                                             | `ALWAYS_LOST` (preferências de estudo e de áudio)                       | `format`, `pdf-roundtrip`, `epub-importer`                                                         |
| `tipoConteudo`       | `contentType`        | Opcional; descartado se não for do catálogo, se o modo não bater ou se for igual ao modo | `LESSON_TYPE_CATALOG`                                                                                                            | Nome do tipo no cabeçalho ("DIÁRIO · Português")                           | O mesmo                                         | Não se aplica: no conteúdo vira `tipo` (`lessonFromMaterial`)           | `content-standalone`, `content-standalone-files`, `content-standalone-epub`                        |
| `campos`             | `fields`             | Opcional; o campo inválido é descartado sozinho (Decisão 83f)                            | Chaves de `LESSON_FIELDS`; texto de 1 a 200 caracteres, ano de 1 a 9999, data `AAAA-MM-DD` real                                  | Uma linha de 9 pt por campo, antes do corpo                                | `<div class="campos">`                          | Não se aplica: no conteúdo vira `campos` do conteúdo                    | `package-contract`, `content-standalone`, `content-standalone-files`, `content-standalone-epub`    |
| `revisao`            | `review`             | Sem o campo, `createReview()` (primeira revisão); `null`, sem revisão                    | `etapa` de 0 a 5 em `REVIEW_STEPS`; `intervaloDias`; `revisarEm` `AAAA-MM-DD`; `historico` com as últimas 20                     | Faixa "Revisar em"                                                         | O mesmo                                         | Não se aplica: no Caderno é sempre `null`, e a revisão fica no conteúdo | `pdf-roundtrip`, `epub-importer`, `content-standalone`                                             |
| `glossario`          | —                    | Lido e ignorado (PDFs das versões 3.3 a 3.5)                                             | —                                                                                                                                | Não                                                                        | Não                                             | Não se aplica                                                           | `pdf-roundtrip`                                                                                    |

### Divergências registradas

- **Perdas não listadas:** ao refazer o JSON do Caderno pelas páginas, o `id` e o `criadoEm` do pacote de cada conteúdo são criados de novo. A lista `ALWAYS_LOST` cita só os ids dos conteúdos e não diz que a data de criação do pacote se perde. O comportamento não muda nesta etapa: a correção da lista fica para a Estabilização 13 ou 14, com o texto nos oito idiomas (escolha do dono do projeto na 12b-2).
- **Sem teste de ida e volta no EPUB:** a tradução corrida do Texto e a tradução alinhada. Os testes do EPUB conferem o capítulo gerado, e o PDF confere a ida e volta, com o mesmo codificador. A lacuna fica para a Estabilização 13 ou 14.
