# Plano de evolução do SkillHNotes

Plano vivo da nova visão (Decisão 48). Criado pelo planejamento 03 ([prompts/planejamento/03-arquitetura-e-principios.md](prompts/planejamento/03-arquitetura-e-principios.md)) em 10/12/2026. O planejamento 04 preencheu "Próximas etapas", e cada ciclo 05 atualiza este arquivo com o que se aprendeu. O raciocínio completo, o impacto do rebrand e os riscos estão em [prompts/planejamento/saidas/03-arquitetura.md](prompts/planejamento/saidas/03-arquitetura.md).

Este plano não muda regra nenhuma: onde ele propõe algo que ainda não é decisão, está escrito "proposta". Valem o `CLAUDE.md` e o `DECISOES.md`.

## Princípios

Valem para todas as etapas (E01 em diante) e para os prompts antigos conferidos nos ciclos 05.

1. **O Caderno é a estrutura central.** Tudo o que a pessoa estuda ou guarda vive num Caderno, e cada Caderno é um arquivo próprio. A biblioteca é um ZIP de Cadernos, não um arquivo maior (Decisões 44 e 58).
2. **O JSON é a fonte; o PDF e o EPUB saem dele e andam juntos.** Tudo o que entra no modelo aparece nos dois formatos no mesmo PR, a partir da mesma montagem (`caderno-conteudo.js`) (Decisões 1, 4 e 11).
3. **Os tipos ativam recursos; não criam apps paralelos.** Toda lição tem o mesmo esqueleto e um corpo que as telas de estudo já sabem ler. O tipo do Caderno e o da lição mudam os campos, os valores iniciais e a apresentação, nunca o fluxo de estudo (Decisões 50 e 55).
4. **Estudar é uma escolha.** Até o Prompt 7 vale a Decisão 53. No Prompt 7 o Caderno define só o padrão inicial. “Estudar esta lição” controla a pausa independentemente do modo individual (Decisão 79). Só lições ativas em modo de revisão entram na fila e no jardim, inclusive em Caderno com padrão nenhum. A única escada é `REVIEW_STEPS`.
5. **Nada fica guardado no site.** O conteúdo e o progresso só existem nos arquivos da pessoa. Depois de instalado, o app funciona sem rede, com os limites escritos, a partir do Prompt 40 (Decisões 33-A2, 54 e 61b).
6. **A pessoa traz o conteúdo.** Imagens só do aparelho; o app não busca letras, discografias, capas nem textos na internet (Decisões 37, 38, 56 e 61b).
7. **O formato muda com cuidado.** Até o Prompt 32, o Caderno v1 só ganha campos opcionais, e a ausência de cada um reproduz o comportamento de hoje. O Prompt 32 fecha o formato (v2) e converte a v1. Depois dele, cada mudança traz a migração da versão anterior (Decisões 13, 51 e 33-A3).
8. **Cada etapa entrega algo usável e testado.** Os dois lados de cada condição, ida e volta do JSON idêntica, PDF e EPUB, os 8 idiomas da interface, uma validação manual curta e o ciclo 05 no fim (Decisões 48 e 49c).
9. **Todas as culturas, em todos os tipos.** As camadas do texto (forma latina em cima, tradução embaixo de cada linha) valem para letra, poema, roteiro e trecho de livro, como valem no estudo de idiomas (Decisões 41, 42 e 59).
10. **Nenhuma dependência sem necessidade.** O Markdown é renderizado por uma função própria. Biblioteca nova só com versão fixa no objeto `CDN`, CSP atualizada, lugar no cache do `sw.js` e no pacote da extensão (Decisões 57c e 60; `CLAUDE.md`).

## Arquitetura-alvo

A base não muda: PWA estático, ES modules sem etapa de build, lógica pura fora de `js/screens/`, HTML pela tag `html` de `js/core/dom.js`. Os nomes abaixo seguem a tabela do Prompt 16 (feito) (`prompts/nomes.md`); onde ela ainda não existe, o nome é provisório.

| Peça                             | Hoje                                                                                                                                                                                                                                                                                                                                                                | Proposta                                                                                                                                                                           | Etapa provável              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Modelo e validação do Caderno    | `js/study/caderno.js` (`validarCaderno`, `calcularProximaRevisao`)                                                                                                                                                                                                                                                                                                  | Os campos novos entram no validador, que hoje **monta o objeto campo a campo e descarta o que não conhece**. Sem isso, um campo novo some no primeiro download                     | E01, E02, E03               |
| Modo de revisão                  | Só a escada, dentro de `calcularProximaRevisao`                                                                                                                                                                                                                                                                                                                     | Módulo puro novo (provisório: `js/study/review-mode.js`): próxima data pelo modo do Caderno, quem entra na fila (`estudar` e modo "nenhum") e os valores iniciais por tipo         | E01                         |
| Tipos de Caderno e de lição      | Feito na E03: catálogo em `js/config.js` (`NOTEBOOK_TYPE_CATALOG`, `LESSON_TYPE_CATALOG`, `LESSON_FIELDS`), regras puras em `js/study/notebook-types.js` (desde a E11, o que cada tipo aceita: `acceptedLessonTypes`) e, nas telas, `js/study/lesson-details.js` (puro) e `js/ui/lessonDetailsForm.js`                                                              | Catálogo congelado em `js/config.js` (tipos, campos de cada tipo, ícone, valor inicial de "Estudar") e regras puras num módulo de tipos (provisório: `js/study/notebook-types.js`) | E03                         |
| Notas e Markdown                 | Feito na E02: `js/study/notebook-notes.js` (operações puras), `js/core/markdown.js` (analisador próprio), `js/pdf/notes.js` (desenho no PDF), `js/epub/notebook.js` (`notas.xhtml`), `js/ui/notebookNotes.js` (painel e editor)                                                                                                                                     | O Prompt 13 põe a nota entre as lições e o Prompt 10 completo o Markdown, nos mesmos módulos                                                                                       | E02 (feita), Prompts 13, 10 |
| Links internos                   | Feito na E02: `js/study/internal-links.js` (resolve pelo id e, sem ele, pelo número e pelo título)                                                                                                                                                                                                                                                                  | Links a partir das lições e links externos ficam no horizonte                                                                                                                      | E02 (feita)                 |
| Discografia                      | Não existe                                                                                                                                                                                                                                                                                                                                                          | Estrutura no Caderno, módulo puro para o índice por gênero e a ligação de cada faixa com a lição da letra                                                                          | Depois da E03               |
| Montagem do PDF e do EPUB        | `js/study/notebook-content.js`, `js/pdf/notebook.js`, `js/epub/notebook.js`                                                                                                                                                                                                                                                                                         | A mesma montagem ganha o rótulo do tipo, os campos, o bloco monoespaçado das cifras (horizonte), a seção de notas e o índice por gênero. Nada é desenhado num formato só           | E02, E03                    |
| Recuperação a partir das páginas | `js/*/notebook-recovery.js` (lições e, desde a E02, notas)                                                                                                                                                                                                                                                                                                          | Ler também o tipo de cada lição, ou pôr esses dados na lista de perdas (`LOSSES`), com teste                                                                                       | E02, E03                    |
| Telas                            | A tela inicial usa `js/study/home-actions.js` e `js/ui/chooseNotebook.js`. O calendário saiu de `js/ui/openNotebooks.js` (776 linhas) para `js/ui/notebookCalendar.js`. A lição escrita usa `js/study/written-lesson.js` e `js/ui/writtenLesson.js`. A mudança de tipo usa `js/study/notebook-type-change.js`, `js/ui/editNotebook.js` e `js/ui/restrictedType.js`. | Preservar a seleção por ID no Gerenciar (`js/screens/ManageNotebookScreen.js`, 1006 linhas). Reutilizar o calendário no Prompt 4.                                                  | Prompts 2, 4 e 43           |
| Conversão da v1                  | Não existe; `js/pdf/legacy.js` lê formatos antigos dos materiais                                                                                                                                                                                                                                                                                                    | Registro de migrações do Prompt 31 com a função pura v1 → v2 e os arquivos de referência                                                                                           | 65, 46                      |
| Biblioteca                       | ZIP só para baixar os arquivos de um Caderno                                                                                                                                                                                                                                                                                                                        | ZIP com vários Cadernos, aberto de uma vez, com o fflate que já existe                                                                                                             | Depois da E03               |
| Porta de plataforma              | Não existe                                                                                                                                                                                                                                                                                                                                                          | `js/platform/` (Decisão 31c, Prompt 43). Os módulos novos são puros e não tocam em rede, então não precisam dela                                                                   | 57                          |

**Dependências externas:** as etapas E01 a E03 não precisam de nenhuma. A tipografia nova usa arquivos de fonte do próprio site (`font-src 'self'` já permite), não uma CDN. O KaTeX (Matemática, Decisão 60) fica no horizonte; a biblioteca de tablaturas e partituras é escolhida no Prompt 11 (Decisão 69c).

**Plataformas:** cada arquivo novo em `js/` ou `css/` entra em `ARQUIVOS_APP` (teste existente) e sobe a versão (Decisão 62), e quem tem o app instalado recebe a mudança pelo `sw.js`. Os módulos puros entram no pacote da extensão sem ajuste. As fontes entram no cache e no pacote. Nenhuma etapa proposta exige mudança na porta `js/platform/`.

## Modelo de dados

### Estrutura

- **Caderno:** metadados de hoje + `tipo` + `revisao` (modo) + três seções: **lições** (sempre), **discografia** (só no tipo Discografia) e **notas** (opcional, depois das lições).
- **Lição:** o esqueleto de hoje (id, título, datas, etapa) + `tipo` + `estudar` + `etiquetas` + `campos` do tipo + o **corpo** (`conteudo`), que continua sendo o pacote de `js/pdf/format.js`. É o corpo que as telas de estudo leem, então qualquer lição pode ser estudada, ouvida e lida com as camadas.
- **Idioma (Decisão 64):** no tipo Idiomas, a Decisão 22 continua (um idioma-base para todas as lições). Nos outros tipos, cada lição tem o próprio idioma no `conteudo.idioma`, e o idioma do Caderno é só o padrão das lições novas.

### Tipos

| Tipo do Caderno (Decisões 55 e 69)         | Tipos de lição sugeridos                   | "Estudar" ao criar (Decisão 53b) | Campos próprios (no catálogo da E03)                             |
| ------------------------------------------ | ------------------------------------------ | -------------------------------- | ---------------------------------------------------------------- |
| Idiomas                                    | `palavras`, `frases`, `texto` (os de hoje) | marcada                          | nenhum (as origens dos Prompts 19 a 21 viram campos, ver abaixo) |
| Música                                     | `letra` (`cifra` reservada, Decisão 69c)   | desmarcada                       | artista, título da música, álbum, ano                            |
| Discografia (modelo de Música, Decisão 56) | `letra` (tipo reservado até a etapa dela)  | desmarcada                       | a estrutura da discografia fica no Caderno, não na lição         |
| Poesia                                     | `poema`                                    | desmarcada                       | autor, obra, ano                                                 |
| Roteiro                                    | `roteiro`                                  | desmarcada                       | obra, cena                                                       |
| Livro                                      | `trecho`                                   | desmarcada                       | autor, livro, ano, capítulo, páginas                             |
| Frases                                     | `frases`                                   | desmarcada                       | autor, obra                                                      |
| Anotações                                  | `anotacao`                                 | desmarcada                       | nenhum                                                           |
| Culinária (Decisão 69a)                    | `receita`                                  | desmarcada                       | cozinha, rendimento, tempo de preparo, autor, obra               |
| Misto (Decisão 69b)                        | todos                                      | desmarcada                       | os de cada tipo de lição                                         |

- O corpo de `letra`, `poema`, `roteiro`, `trecho`, `receita` e `anotacao` é um pacote de modo `texto`; o de `frases`, de modo `frases`. As cifras são escritas em Markdown, e as tablaturas e partituras viram blocos de música no editor (Prompt 11, Decisão 69c). O roteiro reconhece as falas marcadas ("NOME: fala") por cálculo, sem campo novo.
- **Caderno misto (Decisão 69b, que revê a proposta anterior de não ter o tipo):** o tipo `misto` aceita todos os tipos de lição. Num Caderno de tipo fixo, qualquer lição pode ter outro tipo, e a marca " · Misto" é calculada (alguma lição fora das sugeridas), nunca gravada; o tipo `misto` não leva a marca.
  - **Consequências:** o sumário, a etiqueta da lição e o card mostram sempre o nome do tipo da lição; o valor inicial de "Estudar" vem do tipo do Caderno, não da lição; as palavras repetidas (Prompt 14, feito) comparam lições do mesmo modo e do mesmo idioma-base, sem olhar o "Estudar".
- **Trocar o tipo** (Decisão 55d): os `campos` que o tipo novo não usa ficam guardados. O validador aceita qualquer campo do catálogo, de qualquer tipo. A E03 (1/2) mediu o efeito no tamanho do JSON: pequeno, os campos continuam guardados (Decisão 69e; tabela em `docs/FORMATO-CADERNO.md`).
- **Etiquetas** (Decisão 55e): lista de textos livres por lição, sem repetição (maiúsculas, minúsculas e a forma Unicode não contam), até 20 por lição, de 1 a 40 caracteres.
- **Campos criados pela pessoa** (Decisão 69d): etapa própria (Prompt 12) antes do Prompt 32, sobre os modelos prontos.
- **Origem dos materiais** (Decisão 55f): os campos de origem dos Prompts 19 a 21 (Artista e Música, Autor e Livro, Direção e Filme…) passam a ser `tipo` + `campos`, para não existirem duas listas de tipos.

### Lado a lado: Caderno v1 de hoje, v1 com os campos opcionais e v2

**v1 hoje** (resumo de `docs/FORMATO-CADERNO.md`):

```jsonc
{
  "app": "aprendendo-palavras", "formato": "caderno", "versao": 1, "versaoConteudo": 3,
  "id": "…", "titulo": "Inglês básico", "idioma": "en",
  "dataCriacao": "2026-12-03", "dataAtualizacao": "2026-12-05", "ultimaRevisao": null,
  "diasEstudo": ["2026-12-03"],
  "sessoes": [
    { "id": "…", "modo": "texto", "titulo": "Viagem", "dataCriacao": "2026-12-03", "horaCriacao": "18:56",
      "dataRevisao": "2026-12-04", "etapaRevisao": 0, "conteudo": { /* pacote v3 */ } }
  ]
}
```

**v1 com os campos opcionais das etapas E01 a E03** (proposta; sem o campo, vale o valor entre parênteses, que é o comportamento de hoje):

```jsonc
{
  "app": "aprendendo-palavras", "formato": "caderno", "versao": 1, "...": "metadados de hoje",
  "tipo": "musica",                              // E03 (idiomas)
  "revisao": { "modo": "intervalo", "dias": 15 }, // E01 (escada); modo: escada | intervalo | nenhum
  "notasAtivas": true,                           // E02 (true)
  "notas": [                                     // E02 ([])
    { "id": "n1", "titulo": "Acordes difíceis", "markdown": "Ver [a letra](#licao:l7 \"Lição 3 · Yesterday\")",
      "dataCriacao": "2026-12-12", "dataEdicao": "2026-12-14", "edicoes": 4 }
  ],
  "sessoes": [
    { "id": "l7", "modo": "texto", "titulo": "Yesterday", "...": "datas e etapa de hoje",
      "tipo": "letra",                           // E03 (igual ao modo)
      "estudar": false,                          // E01 (true)
      "etiquetas": ["violão", "anos 60"],        // E03 ([])
      "campos": { "artista": "The Beatles", "musica": "Yesterday", "ano": 1965 }, // E03 ({})
      "conteudo": { "tipo": "texto", "idioma": "en-GB", "texto": "…", "traducaoAlinhada": ["…"] } }
  ]
}
```

**Caderno de discografia** (depois da E03; estrutura do Caderno, Decisão 56):

```jsonc
"discografia": {
  "artistas": [
    { "id": "a1", "nome": "BTS", "genero": "K-pop",
      "albuns": [
        { "id": "b1", "titulo": "Map of the Soul: Persona", "ano": 2019,
          "faixas": [
            { "numero": 6, "titulo": "Mikrokosmos", "duracao": "3:44", "estrelas": 5,
              "letra": { "id": "l9", "numero": 4, "titulo": "Letra da música: BTS — Mikrokosmos" } }
          ] }
      ] }
  ]
}
```

**v2 no formato final** (Prompt 32; proposta, nomes em inglês conforme a tabela do Prompt 16 (feito)):

```jsonc
{
  "app": "skillhnotes", "format": "notebook", "version": 2, "contentVersion": 4,
  "type": "music", "review": { "mode": "interval", "days": 15 },
  "notesEnabled": true, "notes": [ /* … */ ],
  "lessons": [
    { "id": "l7", "type": "lyrics", "mode": "text", "study": false, "tags": ["violão"],
      "fields": { "artist": "The Beatles", "song": "Yesterday", "year": 1965 },
      "reviewDate": null, "reviewStep": null, "content": { /* pacote v4 */ } }
  ]
}
```

### Links internos (Decisão 57f)

- Nas notas, o link é um link Markdown comum, com o identificador no endereço e o número e o título no título do link: `[a letra](#licao:l7 "Lição 3 · Yesterday")` ou `[a nota](#nota:n1 "Acordes difíceis")`. Assim os três dados ficam num lugar só, e o texto continua legível fora do app.
- Na discografia, a faixa guarda `{ id, numero, titulo }` da lição da letra.
- O app resolve pelo `id`. Se ele não existir (a recuperação do Prompt 11 (feito) cria ids novos), procura pelo número e pelo título e regrava o link no próximo download. Sem nenhum dos dois, o link aparece como texto, com aviso.
- O PDF e o EPUB mostram o número e o título no texto do link, para a recuperação refazer o link a partir da página.

### O que entra no formato final e o que pode vir depois

| Entra antes do Prompt 32, como campo opcional da v1, e fica obrigatório (com valor explícito) na v2                                                                                                                                                                  | Pode entrar depois do Prompt 32, como campo opcional                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tipo` do Caderno e da lição, `revisao`, `estudar`, `etiquetas`, `campos`, `notasAtivas` e `notas`, a estrutura da `discografia`, várias traduções por linha (Prompt 24, Decisão 59) e os campos opcionais já previstos para a v1 (Prompts 15, 16, 19 a 22, 24 e 25) | estilo e "Por que estou estudando" (Prompt 60), meta (Prompt 66), pausas (Prompt 68), posição do último estudo (Prompt 70), histórico de revisões (Prompt 52), parâmetros do FSRS (Prompt 55), modelos criados pela pessoa e mídias (horizonte) |

- **Mudanças só da v2** (proposta para o Prompt 32): `dataRevisao` e `etapaRevisao` aceitam `null` numa lição que nunca foi marcada para estudar; um Caderno pode ter zero lições quando tem notas (Decisão 65b; a v1 exige pelo menos uma lição, então as etapas E01 o Prompt 13 continuam com essa regra).
- **Várias traduções por linha:** na v1, o pacote ganha um campo opcional com as traduções além da primeira (`traducoesAdicionais: [{ idioma, linhas }]`); na v2, as duas se juntam numa lista só (`translations`).
- **Compatibilidade (Decisão 79).** Quando uma operação incompatível puder descartar dados, bloqueá-la e orientar a atualização do app. Definir no Prompt 31 como detectar incompatibilidade e testar com arquivos de referência.

### Compatibilidade (Decisão 51)

- Até o Prompt 32: só campos opcionais, sem migração e sem leitura de outra versão (regra do `CLAUDE.md`). Considerar em cada etapa o risco de perda em versões antigas ainda no cache. Testar a atualização do service worker e a recusa segura.
- No 46: o Caderno v1 é convertido para a v2 por função pura do registro de migrações do Prompt 31, com arquivos de referência. Validar entrada e saída. A conversão preserva tipo, revisão, notas e escolhas de estudo explícitas, inclusive `estudar: false`. Aplica os padrões históricos apenas a campos ausentes, usa os nomes novos e converte também os pacotes v3 **dentro** das lições, mesmo que os pacotes avulsos não sejam migrados.
- Os PDFs, EPUBs e JSONs de progresso avulsos da versão 3 não são convertidos (Decisão 5).

### Imagens e mídias (Decisões 61b e 49d)

A capa continua com imagem local de até 2 MB. No Prompt 9, incorporar a imagem reduzida ao Destaque, sem URL externa. Medir o tamanho por destaque e por Caderno (limite atual do JSON de 20 MB) e conferir posição na tela, no PDF e no EPUB, incluindo layouts fluidos, antes de implementar. O contrato não abrange outras mídias ou imagens nas notas gerais.

## Direção visual

Insumo do Prompt 28 (redesign), a partir de `prompts/planejamento/contexto/04-identidade-visual.md` e das capturas do app atual (claro e escuro, computador e celular). Nada aqui muda o CSS antes do Prompt 28.

**Conceito:** uma biblioteca particular contemporânea. O único elemento marcante é o **marcador de livro**, uma fita vinho com a ponta em V: aparece no ícone do app, no Caderno aberto, na lição marcada para estudar e no item ativo da navegação. O resto fica quieto: neutros quentes, pouca sombra, nenhum gradiente.

### Paleta sobre os tokens de `css/settings/tokens.css`

Contraste medido com a fórmula do WCAG; todo texto pequeno fica acima de 4,5:1.

| Token                              | Claro (marfim)                               | Escuro (carvão)                         | Observação                                                      |
| ---------------------------------- | -------------------------------------------- | --------------------------------------- | --------------------------------------------------------------- |
| `--fundo-app`                      | `#EFEBE3`                                    | `#171719`                               | sem os gradientes radiais de hoje                               |
| `--superficie`                     | `#FBF9F5`                                    | `#1F1E21`                               |                                                                 |
| `--superficie-2`                   | `#F4F0E8`                                    | `#29272B` (grafite)                     |                                                                 |
| `--superficie-3`                   | `#E5E0D6` (marfim)                           | `#332F35`                               |                                                                 |
| `--borda` / `--borda-forte`        | `#D9D2C5` / `#BFB6A6`                        | `#3A363C` / `#4D4850`                   |                                                                 |
| `--texto`                          | `#1F1D21`                                    | `#E5E0D6`                               | 15,9:1 / 12,6:1                                                 |
| `--texto-2`                        | `#4A4549`                                    | `#C2BBB0`                               | 8,9:1 / 8,7:1                                                   |
| `--texto-3`                        | `#605A5E`                                    | `#A39C91`                               | ≥ 4,8:1 em todas as superfícies                                 |
| `--primaria` (vinho)               | `#542D3B`                                    | `#7A4458`                               | botão com texto marfim: 11,0:1 / 6,6:1                          |
| `--primaria-hover`                 | `#43222F`                                    | `#8A5065`                               |                                                                 |
| `--primaria-suave`                 | `#EFE3E7`                                    | `rgba(122, 68, 88, 0.25)`               |                                                                 |
| `--primaria-texto` (links)         | `#6E3A4D`                                    | `#D9A9B8`                               | 8,4:1 / 8,2:1                                                   |
| `--acento` (novo, dourado)         | `#B49A68`                                    | `#B49A68`                               | só traço, fita e indicador; no claro, nunca texto (2,6:1)       |
| `--acento-texto` (novo)            | `#7A6334`                                    | `#C9B07E`                               | quando o dourado precisa ser texto                              |
| sucesso (texto / suave)            | `#2F6B4F` / `#E1EEE6`                        | `#86C9A4` / `rgba(134, 201, 164, 0.14)` |                                                                 |
| aviso                              | `#7A4F0E` / `#F6EBD3`                        | `#E3C27A` / `rgba(227, 194, 122, 0.14)` |                                                                 |
| perigo                             | `#9E2F29` / `#F7E3E0`                        | `#EFA59C` / `rgba(239, 165, 156, 0.14)` |                                                                 |
| info                               | `#2E5A73` / `#E4EEF2`                        | `#9CC6DB` / `rgba(156, 198, 219, 0.14)` |                                                                 |
| `--flashcard`                      | `#542D3B` liso, com fio dourado de 1 px      | `#3A2530` liso, com fio dourado         | sai o gradiente violeta e azul                                  |
| `--destaque-leitura`               | `#F1E2B8`                                    | `rgba(180, 154, 104, 0.28)`             |                                                                 |
| `--sombra-foco`                    | anel de 2 px vinho com 2 px de folga (9,7:1) | anel dourado (6,6:1)                    | o foco atual é um halo violeta translúcido                      |
| `--raio` / `--raio-grande`         | 10 px / 14 px                                | igual                                   | hoje 14 / 20 px                                                 |
| `theme_color` e `background_color` | `#542D3B` / `#EFEBE3`                        | —                                       | no `manifest.json` e no `<meta name="theme-color">` (Prompt 32) |

Os estados desabilitados usam `--texto-3` sobre `--superficie-3`, sem depender só da cor (o cursor e o atributo `disabled` continuam). Os temas seguem a preferência do sistema ao abrir, como hoje, com o botão para trocar.

### Tipografia

- **Títulos:** Spectral (licença OFL), em 600, servida de `fonts/` como a fonte das bandeiras, só latim e cirílico, duas espessuras (cerca de 80 KB no cache). Literária e sóbria, feita para tela.
- **Corpo:** a pilha do sistema de hoje (`system-ui`…). Ela cobre japonês, chinês, coreano e russo sem peso nenhum, o que importa para os 8 idiomas e para o uso sem rede.
- **Japonês e chinês na interface:** os títulos caem na pilha sem serifa do sistema (`:lang(ja)`, `:lang(zh)`), para não misturar uma serifa latina com ideogramas.
- **Monoespaçada:** `ui-monospace, 'Cascadia Mono', 'SF Mono', Menlo, Consolas, monospace` só nas cifras, tablaturas e no Markdown de código.
- **Escala:** 1,25 (16, 20, 25, 31 px), títulos em 600 (hoje 800), corpo com altura de linha 1,55 e linhas de leitura com até 70 caracteres.
- O PDF continua com as fontes do jsPDF; fonte própria nos arquivos baixados é assunto do Prompt 60 (estilo).

### Ícones

- Um conjunto só de ícones de traço em SVG (grade de 24 px, traço de 1,5 px, `currentColor`), dentro do repositório, sem CDN. Os emojis de hoje (🎧 💬 📖 📂 💾 💜) saem da interface; as bandeiras continuam.
- Um ícone por tipo de Caderno: Idiomas (balão com letras), Música (nota), Discografia (disco), Poesia (pena), Roteiro (folhas com fala), Livro (livro aberto), Frases (aspas), Anotações (folha com dobra).
- O símbolo do app: livro fechado com a fita do marcador. A mão em silêncio do documento de identidade fica de fora: não se reconhece a 16 px.
- Os blocos coloridos com gradiente dos cartões de modo saem; o ícone fica em `--texto-2`, e o item ativo em vinho.

### Só ajuste de estilo × mudança estrutural

| Só estilo (tokens e regras de CSS)                                                                                                                                                                                       | Estrutural (HTML, JS, arquivos novos)                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cores claro e escuro, fundo sem gradiente, sombras, raios, foco, flashcard, peso dos títulos; o texto de destaque da tela inicial em caixa normal; o fio colorido à esquerda dos cartões de modo trocado pelo tom neutro | Ícones SVG no lugar dos emojis; fonte Spectral (arquivos em `fonts/`, `ARQUIVOS_APP`); ícone e logo do app (Prompt 32); marca do tipo de Caderno e de "Estudar" (depende da E01 e da E03); editor das notas (E02); tela inicial organizada pelos Cadernos, e não pelos três modos (decisão do Prompt 28) |

O que fica: o tema que segue o sistema, a navegação inferior no celular, o `prefers-reduced-motion`, o link "Pular", o rodapé com a versão, o bloco de apoio com os QR codes num fundo claro também no escuro.

## Horizonte

Etapas prováveis depois das primeiras, sem prompt. Cada ciclo 05 decide o que vira etapa.

- Discografia: estrutura, telas e índice por gênero no PDF e no EPUB, e o tipo Discografia na escolha ao criar (Decisão 56).
- Links a partir das lições e links externos nas notas, se a pessoa pedir (a E02 faz só links internos a partir das notas).
- Reorganização dos materiais com origem (Prompts 19 a 21) sobre os tipos da E03, no ciclo 05 antes do Bloco C, a partir da análise do ciclo 05 da E03 (Decisão 72).
- Biblioteca de Cadernos em ZIP, com o limite decidido por teste no celular (Decisão 58).
- Dois Cadernos lado a lado, depois do redesign (Decisão 58).
- Tailandês com a romanização da pessoa e laosiano como tradução, dentro dos Prompts 23 e 24 (Decisão 59).
- Modo FSRS ao lado da escada e do intervalo fixo, se a prova de conceito aprovar (Prompts 54 e 55, Decisão 53).
- Organização em blocos, como no Notion (Decisão 49d).
- Páginas dentro de páginas e links entre Cadernos diferentes (Decisões 49d e 57).
- Metrônomo (Decisões 49d e 55c); as tablaturas e partituras passaram para o Prompt 11 (Decisão 69c), e os campos criados pela pessoa, para o Prompt 12 (Decisão 69d).
- Caderno de Matemática e Exatas, com LaTeX e calculadora (Decisão 60).
- Imagens e mídias dentro do Caderno (Decisões 49d e 61b).

## Próximas etapas

Escritas pelo planejamento 04 em 10/12/2026 (relatório em [prompts/planejamento/saidas/04-etapas.md](prompts/planejamento/saidas/04-etapas.md)). A posição na lista do [prompts/README.md](prompts/README.md) é a ordem. Cada ciclo 05 confere a próxima etapa antes de ela começar e pode ajustá-la.

| Etapa                                                                                                                                                       | Entra na fila                       | Entrega                                                                                                                                                                                                                                                                                                                      | Hipótese ou valor                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [E01](prompts/feitos/E01-modo-de-revisao-do-caderno-e-estudar-esta-licao.md) — Modo de revisão e "Estudar esta lição" (**feita**, 3.28.0)                   | Bloco B, entre o 19 e o 20 (feitos) | Campos `revisao` e `estudar`, módulo puro do modo, fila e marcas que os respeitam, exibição no app, no PDF e no EPUB e recuperação. Sem controle para mudar os campos (Decisão 53e)                                                                                                                                          | Testa a hipótese mais arriscada: um campo opcional atravessa validador, JSON, PDF, EPUB e recuperação sem se perder |
| [E02](prompts/feitos/E02-notas-pessoais-markdown-e-links-internos.md) — Notas, Markdown e links internos (**feita**, 3.35.0)                                | Bloco B, depois do 26 (feito)       | Seção de notas, renderizador próprio, editor com barra, links internos a partir das notas, PDF e EPUB, recuperação                                                                                                                                                                                                           | Organizar o que se aprende (Decisão 50); mede o custo do Markdown no PDF                                            |
| [E03 (1/2)](prompts/feitos/E03-tipos-de-caderno-e-de-licao-1-2-modelo-e-arquivos.md) — Tipos: catálogo, modelo, PDF, EPUB e recuperação (**feita**, 3.36.0) | Bloco B, depois da E02              | Catálogo, `tipo`, `campos`, `etiquetas`, idioma por lição fora de Idiomas, "Estudar" inicial pelo tipo, card, PDF e EPUB, mapa de páginas, recuperação, tamanho do JSON medido                                                                                                                                               | Abre o app para música, poesia, roteiro, livro, frases, anotações e culinária sem apps paralelos (princípio 3)      |
| [E10](prompts/feitos/E10-nome-do-caderno-e-dos-arquivos.md) — Nome do Caderno e dos arquivos (**feita**, 3.37.0)                                            | Bloco B, depois da E03 1/2          | Arquivo baixado com o nome do arquivo aberto; Caderno novo ou renomeado como `caderno_<título>`, sem data; "Renomear" no card da tela Revisar e no Gerenciar (Decisão 70)                                                                                                                                                    | A pessoa reconhece e substitui o arquivo que já tem                                                                 |
| [E03 (2/2)](prompts/feitos/E03-tipos-de-caderno-e-de-licao-2-2-telas.md) — Tipos: escolher nas telas (**feita**, 3.38.0)                                    | Bloco B, depois da E10              | Tipo e modo de revisão ao criar; tipo, campos e etiquetas ao acrescentar e editar; troca de tipo que guarda os campos; teste de ponta a ponta                                                                                                                                                                                | A pessoa usa os tipos sem editar o JSON                                                                             |
| [E11](prompts/feitos/E11-criar-caderno-na-tela-inicial.md) — Criar Caderno na tela inicial e o que cada tipo aceita (**feita**, 3.39.0)                     | Bloco B, depois da E03 (ciclo 05)   | Botão "Criar Caderno" na tela inicial com a escolha do tipo e a primeira lição escrita no app; o Caderno criado já aberto, com "Nova lição"; a tabela do que cada tipo de Caderno aceita (Idiomas só Palavras, Frases e Texto), igual em toda parte (Decisão 71)                                                             | O Caderno vira o começo do app, sem precisar de um material antes                                                   |
| [E12](prompts/feitos/E12-editar-caderno-tipo-restrito-e-misto.md) — "Editar Caderno": tipo restrito, "Tornar Misto" e "Desfazer" (**feita**, 3.40.0)        | Bloco B, depois da E11              | "Editar Caderno" na tela; qualquer tipo de lição em qualquer Caderno, com o aviso de que o tipo é restrito e a oferta de "Tornar Misto"; "Desfazer" volta ao tipo anterior, mantém as lições diferentes que já existem e recusa novas (Decisão 73)                                                                           | A pessoa junta o que aprende sem perder o tipo que escolheu                                                         |
| [E13](prompts/feitos/E13-tela-inicial-organizada-pelos-cadernos.md) — Tela inicial organizada pelos Cadernos (**feita**, 3.42.0)                            | Bloco B, depois da E12              | Faixa do manual com links pendentes do Prompt 38. Criar, abrir e editar Caderno, escolher entre os abertos e ir ao Gerenciar. Lições e arquivos, atalhos por tipo, subpágina Idiomas e Apoie no rodapé (Decisão 74)                                                                                                          | O app abre pelo que ele é agora: os Cadernos                                                                        |
| [Prompt 1](prompts/feitos/01-css-dividido-por-area.md) — CSS dividido por área (**feito**, 3.42.1)                                                          | Bloco B, depois da E13              | Divide o css/screens.css em arquivos por área, sem mudar regra, ordem ou visual (Decisão 67)                                                                                                                                                                                                                                 | O redesign (Prompt 28) começa com o CSS organizado                                                                  |
| [Prompt 2](prompts/abertos/02-telas-em-js-divididas-por-responsabilidade.md) — Telas em JS divididas por responsabilidade                                   | Bloco B, depois do Prompt 1         | Divide StudyScreen, TextScreen e ManageNotebookScreen (e ReviewScreen e openNotebooks, se valer) em módulos por responsabilidade, sem mudar o comportamento (Decisão 68)                                                                                                                                                     | O Bloco C e o redesign (Prompt 28) trabalham sobre telas organizadas                                                |
| [Prompt 3](prompts/abertos/03-fluxo-por-conteudo-etapa-base.md) — Fluxo por conteúdo (etapa base)                                                           | Bloco B, depois do Prompt 2         | 1/2 "Criar conteúdo" com um cartão por tipo e "Continuar"; editor geral com rota própria; tipos Documentação, Diário e Conteúdo livre; avulso no pacote v3 e "Adicionar ao caderno"; o "Marcador" (a antiga E20). 2/2 a Nota de cada conteúdo e "Conteúdo" na interface, no PDF, no EPUB e na recuperação (Decisões 80 e 81) | Todo conteúdo nasce avulso, e as etapas seguintes já entram na estrutura nova                                       |
| [Prompt 4](prompts/abertos/04-calendario-de-revisoes.md) — Calendário de revisões                                                                           | Bloco B, depois do Prompt 3         | O que revisar hoje (com os atrasados) e nos próximos dias, dos Cadernos abertos, só com os conteúdos em revisão; faixa em "Continuar" e atalho no card (Decisões 74b e 80c)                                                                                                                                                  | A pessoa planeja a semana de estudo sem guardar nada no navegador                                                   |
| [Prompt 5](prompts/abertos/05-visualizador-de-arquivos.md) — Visualizador de arquivos                                                                       | Bloco B, depois do Prompt 4         | O cartão Ler abre PDF, EPUB, SRT, VTT, TXT e MD numa subtela: ver, escolher o trecho e usar no estudo de idiomas, num conteúdo novo de qualquer tipo ou copiar (Decisão 74f)                                                                                                                                                 | O arquivo da pessoa vira cifra, receita ou conteúdo sem copiar à mão                                                |
| [Prompt 6](prompts/abertos/06-subtelas-da-tela-inicial.md) — Subtelas da tela inicial                                                                       | Bloco B, depois do Prompt 5         | Inventário e demos aprovadas antes do código; depois, em partes, as telas e os diálogos com a mesma organização da tela inicial (Decisão 74c)                                                                                                                                                                                | Cada caminho fala a mesma língua da tela inicial                                                                    |
| [Prompt 7](prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md) — Etiquetas por conteúdo, revisão, limite e "Editar caderno"                      | Bloco B, depois do Prompt 6         | 1/2 etiquetas de funcionalidade com o padrão do tipo, repetição espaçada por conteúdo, limite de conteúdos e "Editar caderno" em dois níveis. 2/2 Tradução embaixo ou ao final e Shadowing no app, no PDF e no EPUB (Decisões 75 e 81g/h)                                                                                    | Cada conteúdo usa os recursos que a pessoa escolhe, e o livro segue a escolha                                       |
| [Prompt 8](prompts/abertos/08-leitura-de-livros-com-narracao-e-destaques.md) — Livros                                                                       | Bloco B, depois do Prompt 7         | 1/2 narração e ferramentas. 2/2 um conteúdo Destaque por trecho, com a Nota e seleção em lote                                                                                                                                                                                                                                | Validação, limite e recuperação para Prompt 9                                                                       |
| [Prompt 9](prompts/abertos/09-quadrinhos-e-mangas-cbz.md) — Quadrinhos                                                                                      | Bloco B, depois do Prompt 8         | 1/2 CBZ no cartão Ler e menu de páginas, CBR condicionado. 2/2 imagens reduzidas incorporadas aos destaques                                                                                                                                                                                                                  | Posição na tela, no PDF e no EPUB                                                                                   |
| [Prompt 10](prompts/abertos/10-editor-markdown-completo.md) — Editor Markdown completo                                                                      | Bloco B, depois do Prompt 9         | Riscado, destaque, código, citação, tabela, listas aninhadas, linha, rodapé e títulos 4 a 6; barra, menu de atalhos e comandos "/"; prévia acompanhando o editor; o modo `markdown` no corpo de Documentação, Diário e Conteúdo livre e na Nota; PDF, EPUB e recuperação (Decisões 66, 80e e 81f)                            | As opções do Joplin nas notas e nos conteúdos de texto                                                              |
| [Prompt 11](prompts/abertos/11-blocos-de-musica-no-editor.md) — Blocos de música no editor                                                                  | Bloco B, depois do Prompt 10        | Comparação das ferramentas (abcjs, VexFlow, alphaTab e outras) com parada para a escolha do dono; depois, o editor Música com blocos de tablatura e partitura, no app, no PDF e no EPUB (Decisão 69c)                                                                                                                        | Música além da letra e da cifra em Markdown                                                                         |
| [Prompt 12](prompts/abertos/12-campos-personalizados-do-caderno.md) — Campos personalizados do Caderno                                                      | Bloco B, depois do Prompt 11        | Campos próprios de cada Caderno sobre os modelos prontos, também no editor geral e no "Editar caderno"; Misto com campos próprios = tipo da pessoa (Decisão 69d)                                                                                                                                                             | O material com a cara de quem estuda (princípio "Estilo")                                                           |
| [Prompt 13](prompts/abertos/13-conteudo-livre.md) — Conteúdo livre                                                                                          | Bloco B, depois do Prompt 12        | Editor do Conteúdo livre com o Markdown e a barra no estilo dos editores de texto, e as regras customizáveis (etiquetas e campos próprios) (Decisão 81e)                                                                                                                                                                     | Um conteúdo para vários fins, com as regras que a pessoa escolhe                                                    |

**Por que esta ordem:** a E01 vem antes do 20 (feito) para o registro da revisão já nascer usando o modo do Caderno; não precisa do `novaVersaoCaderno`, porque não edita nem gera download novo. A E02 e a E03 vêm depois do Gerenciar (24 a 26, feitos), que passa a conhecer os campos novos, e a E03 depende da E01 (valor inicial de "Estudar") e alcança a E02 (notas em todos os tipos). Os controles para trocar o modo e marcar a lição ficam no Gerenciar (24 a 26, feitos), e a escolha do modo ao criar, na E03 (2/2). A E03 foi dividida no ciclo 05 da E02 porque a E02 sozinha deu um PR de cerca de 5.000 linhas: a 1/2 leva o modelo e os arquivos (como a E01, os campos chegam pelo JSON), e a 2/2, as telas; o ciclo 05 vem depois da 2/2. A E10 (Decisão 70) entra entre as duas partes, a pedido do dono do projeto, porque o nome do arquivo e o "Renomear" valem para todos os Cadernos. A E11 (Decisão 71) entra logo depois do ciclo 05 da E03, antes do Prompt 13, a pedido do dono do projeto, porque o foco do app agora é o Caderno e o Prompt 13 trabalha sobre o Caderno que a pessoa já consegue criar e escrever no app. A E12 (Decisão 73) vem logo depois da E11, a pedido do dono do projeto durante ela: o "Editar Caderno" e o "Tornar Misto" completam a regra do que cada tipo aceita antes de o Prompt 13 mexer na ordem das páginas. O Prompt 11 vem depois do Prompt 10 porque os blocos de música usam o editor completo, e o Prompt 12 depois do Prompt 11; o Prompt 12 fecha o bloco. A Decisão 79 antecipa Prompts 1 e 2 para estabilizar a cascata e as responsabilidades antes do calendário. A Decisão 81 (k) põe a etapa base da Decisão 80 (Prompt 3, com a antiga E20) logo depois do Prompt 2, para os Prompts 4, 5, 9 e a antiga E20 não construírem sobre os painéis que a Decisão 80 tira; amplia o Prompt 7 com as etiquetas por conteúdo; e leva o Prompt 13, agora o Conteúdo livre, para o fim do bloco, porque o editor dela depende do Prompt 10 e as regras, do Prompt 12. O Prompt 13 fecha o bloco. Cada E completa requer um ciclo 05 depois do merge.

**Contratos futuros (Decisão 79).** O Prompt 4 consulta a elegibilidade de cada lição. No Prompt 7 o padrão é copiado uma vez e a pausa é independente do modo. Ao trocar de modo, preservar o histórico e recalcular a data. Em Prompts 8 e 9, a anotação do destaque é a Nota do conteúdo Destaque (Decisão 81d), sem duplicação nem perda das notas gerais. Antecipar faltas de vagas e validar imagens, tamanho e posição antes da implementação. Salvar no original depende de autorização e verificação de conflitos, sem etapa definida. Manter download. Antes do rebrand, o Prompt 31 congela referências e separa a validação e a conversão por versão.

### Critérios gerais de conclusão de uma etapa

Valem para toda etapa E, além dos critérios de aceitação de cada prompt:

- `npm run check` passa, e a cobertura não cai.
- O app continua abrindo os Cadernos que deveria abrir: os de hoje, sem os campos novos, se comportam como antes, e a ida e volta JSON → PDF/EPUB → reabrir é idêntica com e sem os campos.
- Conferência no navegador: tema claro, tema escuro e celular.
- Documentação técnica e formato atualizados (`docs/ARQUITETURA.md` e o `docs/FORMATO-*.md` correspondente) e a entrada no CHANGELOG.
- O aprendizado fica registrado no ciclo 05, no "Diário de aprendizado" abaixo.

## Diário de aprendizado

_Preenchido pelos ciclos 05._

### 11/12/2026 — E01, versão 3.28.0 (PR #75)

- **Validação:** `npm run check` na `main` (c3ad850) passa: 1522 testes, cobertura de 99,33% em instruções, 98,33% em ramificações, 98,60% em funções e 99,55% em linhas (antes da E01: 99,32 / 98,30 / 98,58 / 99,55). O PR registra 88 testes de ponta a ponta aprovados (o novo nos 6 perfis, com o axe) e o EPUBCheck sem erros nos 16 EPUBs de exemplo. A conferência no navegador (claro, escuro, celular, PDF e EPUB reabertos) foi feita pelo dono do projeto.
- **O que funcionou:** a hipótese da etapa se confirmou. Os campos opcionais `revisao` e `estudar` atravessam o validador, o JSON, a cópia embutida no PDF e no EPUB e a recuperação pelas páginas sem se perder, e o Caderno sem os campos ficou idêntico ao de antes. O padrão que serve para a E02 e a E03: regras num módulo puro (`js/study/review-mode.js`), os módulos antigos consultam o módulo, e a recuperação lê o campo de volta de uma linha do painel ou de uma marca do sumário, com os padrões e um item em `PERDAS` quando a página não tem a informação.
- **O que surpreendeu:** um teste novo com jsdom quebrou só o job do Node 22 da CI, pela terceira vez; a lista passou a ser detectada sozinha (`vitest.config.js`). A correção da "revisão mais próxima" ficou só no card (`openNotebookSummary`): o painel do PDF e do EPUB e o calendário do app ainda usam `reviewSummary.nextReview`, que olha só as futuras (vai para o Prompt 20). A etapa foi além num ponto: no modo intervalo, o "Intervalo" do cabeçalho da lição mostra os dias do Caderno.
- **O que a arquitetura precisa ajustar:** nada no modelo de dados. Duas notas para os próximos prompts: o nome `notebook-review` já é do teste da tela "Revisar arquivo", e o módulo da revisão do Prompt 20 se chama `js/study/lesson-review.js`; a soma de `versaoConteudo` está em três lugares (`appendLesson`, `editLesson` e a recuperação), e o Prompt 20 cria a regra única.
- **Pendências:** nenhuma da E01. Continuam as do 14 e do 19 (leitores reais e aparelhos reais).
- **Replanejamento:** a ordem não muda. O Prompt 20 foi revisto (nomes atuais, `nextReviewByMode`, correção da próxima revisão onde ela está hoje, `lesson-review.js`). A E02 e a E03 continuam detalhadas à frente, depois do Gerenciar (24 a 26).

### 11/12/2026 — E02, versão 3.35.0 (PR #85)

- **Validação:** `npm run check` na `main` (4835c9c) passa: 1957 testes em 100 arquivos, cobertura de 99,46% em instruções, 98,39% em ramificações, 98,95% em funções e 99,66% em linhas (no ciclo da E01: 99,33 / 98,33 / 98,60 / 99,55). O PR registra o teste de ponta a ponta das notas nos 6 perfis, com o axe (130 aprovados e 14 pulados na suíte inteira, os mesmos de antes), o EPUBCheck sem erros nem avisos em 18 EPUBs (dois novos, com notas) e o Codecov com todas as linhas novas cobertas. A conferência no navegador (claro, escuro, celular, notas, prévia, links, PDF e EPUB) foi feita pelo dono do projeto.
- **O que funcionou:** o padrão da E01 serviu de novo: os campos opcionais `notasAtivas` e `notas` atravessam o validador, o JSON, a cópia embutida e a recuperação, e o Caderno sem notas ficou igual. Um modelo neutro do Markdown (`js/core/markdown.js`) desenha o app, o PDF e o EPUB, sem biblioteca nova e sem `innerHTML`. Para o PDF devolver o negrito e o itálico na recuperação, cada palavra leva uma marca invisível com o estilo; é o caminho para outros dados que a página não mostra.
- **O que surpreendeu:** o custo do Markdown no PDF, que o planejamento 03 apontou como risco: num Caderno de 100 lições, 20 notas cheias levam cerca de 4 s, e 200 notas cheias (o pior caso) 18 s, que eram 38 s antes de guardar as larguras medidas. O uso real trouxe três pedidos durante a etapa: nota como página do livro (Decisão 65, E04), editor completo no estilo do Joplin (Decisão 66, E05) e o `css/screens.css` dividido antes do redesign (Decisão 67, E06).
- **O que a arquitetura precisa ajustar:** nada no modelo de dados (os campos são os do "Lado a lado"). A tabela "Arquitetura-alvo" passa a citar os arquivos reais das notas e os nomes atuais da montagem e da recuperação. Para a E03: as linhas novas no início da lição mudam o mapa de páginas (`notebookPageMap`) e o Gerenciar, que nasceram depois do planejamento 04.
- **Pendências:** nenhuma da E02. O limite do Caderno, que a E02 deixou para este ciclo, fica em 20 MB (escolha do dono): perto dele, o Caderno já passa de 10 mil páginas e bate antes no limite de 500 lições, e o PDF leva cerca de um minuto no computador, sem medição no celular (docs/FORMATO-CADERNO.md, "Teto medido"). A questão volta com as imagens e mídias no Caderno (Decisão 61b), quando o ciclo 05 comparar a data URL no JSON com o ZIP com a pasta de mídias. Links externos nas notas continuam no horizonte, à espera de pedido. Continuam as do 14 e do 19 (leitores reais e aparelhos reais).
- **Replanejamento:** com a decisão do dono, a E03 foi dividida em 1/2 (catálogo, modelo, regra de idioma, card, PDF, EPUB, mapa de páginas e recuperação) e 2/2 (telas de criar, acrescentar e editar), com os nomes atuais do código; o ciclo 05 vem depois da 2/2. O "Editor Markdown completo" saiu do horizonte (é a E05). No mesmo dia, o dono registrou a Decisão 68 (PR #86): as telas maiores em JS divididas por responsabilidade na E07, depois da E06; as duas partes da E03 passam a citar a regra 68(d) (lógica nova num módulo puro de `js/study/`, fora de `js/ui/` e `js/screens/`), para não aumentar o que a E07 vai dividir. Detalhadas à frente: E03 (1/2 e 2/2), E04, E05, E06 e E07.

### 12/12/2026 — E03 (1/2 e 2/2) e E10, versões 3.36.0 a 3.38.0 (PRs #88, #89 e #90)

- **Validação:** `npm run check` na `main` (7067c54) passa: 2180 testes em 109 arquivos, cobertura de 99,49% em instruções, 98,44% em ramificações, 99% em funções e 99,67% em linhas (no ciclo da E02: 99,46 / 98,39 / 98,95 / 99,66). O teste de ponta a ponta do Caderno (`e2e/notebook.spec.js`, com o Caderno de Música da E03, a letra em outro idioma, campos, etiquetas e troca de tipo) passa nos 6 perfis, com o axe: 42 aprovados. Os PRs registram o EPUBCheck sem erros nem avisos em 19 EPUBs (1/2) e a suíte de ponta a ponta inteira com 148 aprovados e 14 pulados, os mesmos de antes (2/2). A conferência manual no navegador (claro, escuro e celular, PDF e EPUB reabertos) ficou para o dono do projeto, como nos PRs.
- **O que funcionou:** o padrão das E01 e E02 serviu pela terceira vez: `tipo`, `campos` e `etiquetas` atravessam o validador, o JSON, a cópia embutida e a recuperação, e o Caderno de antes abre como Idiomas com o JSON idêntico. A divisão da E03 pedida no ciclo anterior deu PRs revisáveis (a 2/2 teve cerca de 1.800 linhas, contra as 5.000 da E02). A regra 68(d) foi seguida: a lógica das telas ficou em `js/study/lesson-details.js`, e `js/ui/lessonDetailsForm.js` só monta e liga.
- **O que surpreendeu:** o uso real trouxe dois pedidos no meio da etapa, que viraram etapas próprias: o nome do arquivo aberto e o "Renomear" (Decisão 70, E10, entre as duas partes) e o Caderno criado na tela inicial, com o que cada tipo aceita (Decisão 71, E11). O tamanho medido dos campos de outros tipos (+0,14 MB a +4,8 MB em 500 lições) não foi significativo, e a Decisão 55 (d) ficou como estava (Decisão 69e). A revisão dos Prompts 34 a 36 mostrou que a E03 já cobre a origem do material (tipo e campos) e que o resto deles (estrofes, exercícios, LRC, tradução) é de outra natureza.
- **O que a arquitetura precisa ajustar:** nada no modelo de dados (os campos são os do "Lado a lado"). A tabela "Arquitetura-alvo" passa a citar os módulos das telas dos tipos e os tamanhos atuais: os Cadernos abertos saíram do `ReviewScreen.js` (agora 705 linhas) para `js/ui/openNotebooks.js` (739), e `js/ui/notebookActions.js` já tem 637 linhas; a E11 acrescenta a criação na tela inicial e a "Nova lição" ali, e deve seguir a regra 68(d) para não aumentar o que a E07 vai dividir.
- **Pendências:** a conferência manual no navegador das E03 e E10 (dono do projeto). Continuam as do 14 e do 19 (leitores reais e aparelhos reais). O Notion não reflete a E03 (2/2), a E11 nem a Decisão 72.
- **Replanejamento:** a ordem não muda: E11 em seguida, depois E04, E05, E08, E09, E06 e E07; a E11 e a E04 estão detalhadas e conferidas com o código (os nomes que a E11 cita existem). Com a escolha do dono do projeto, a revisão dos Prompts 34 a 36 ficou registrada em [prompts/planejamento/saidas/05-ciclo-e03-materiais-com-origem.md](prompts/planejamento/saidas/05-ciclo-e03-materiais-com-origem.md), e a reorganização deles passa para o ciclo 05 antes do Bloco C (Decisão 72): filme, série, vídeo e discurso ficam para os campos da E09, e estrofes, tempo da cena e anotação por linha entram como campos opcionais da v1.

### 12/12/2026 — E11, versão 3.39.0 (PR #92)

- **Validação:** `npm run check` na `main` (af9ff7b) passa: 2250 testes em 113 arquivos, cobertura de 99,49% em instruções, 98,37% em ramificações, 99,02% em funções e 99,68% em linhas (no ciclo da E03: 99,49 / 98,44 / 99 / 99,67; as ramificações caíram 0,07 ponto, dentro da margem do Codecov, que registrou todas as linhas novas cobertas). No ciclo, o teste de ponta a ponta novo (`e2e/create-notebook.spec.js`) e o do Caderno (`e2e/notebook.spec.js`) passam nos 6 perfis, com o axe: 54 aprovados; o da E11 e o do Gerenciar (`e2e/manage.spec.js`) passam no WebKit repetidos 5 vezes: 35 aprovados, nenhuma falha. A conferência manual no navegador (claro, escuro e celular, PDF e EPUB reabertos) fica para o dono do projeto, como nos PRs.
- **O que funcionou:** a etapa não precisou de campo novo: o Caderno criado na tela inicial usa só os campos que já existiam, e a lição escrita no app é um pacote dos três modos. A regra do que cada tipo aceita (regra B) ficou numa função só (`acceptedLessonTypes`), usada pelas operações e pelas telas, e o validador continua sem recusar, para os arquivos de outra versão abrirem. A regra 68(d) foi seguida de novo: `js/study/written-lesson.js` (puro) e `js/ui/writtenLesson.js` (só monta e liga).
- **O que surpreendeu:** o "Ponta a ponta" do WebKit, mais lento na CI, mostrou uma corrida antiga no "Desfazer" do Gerenciar (a prévia atrasada apagava a seleção); foi corrigida no app, sem aumentar tempo limite, e o caminho para investigar ficou no CONTRIBUTING.md e no CLAUDE.md. O uso real trouxe outro pedido no meio da etapa, que virou etapa própria: o "Editar Caderno", com o aviso de tipo restrito, "Tornar Misto" e "Desfazer" (Decisão 73, E12). A troca do tipo do Caderno, que a E11 podia trazer, passou para a E12.
- **O que a arquitetura precisa ajustar:** nada no modelo de dados. A tabela "Arquitetura-alvo" passa a citar a lição escrita no app e a regra do que cada tipo aceita. O `js/ui/openNotebooks.js` cresceu de 739 para 791 linhas com a "Nova lição"; a E12 põe o diálogo do "Editar Caderno" num arquivo próprio de `js/ui/` e a lógica em `js/study/`, para não aumentar o que a E07 vai dividir. Se a E12 guardar o tipo anterior depois do download, o campo novo passa pela regra dos formatos (só campos opcionais) e pede a decisão do dono.
- **Pendências:** a conferência manual no navegador da E11 (dono do projeto). Continuam as do 14 e do 19 (leitores reais e aparelhos reais). O Caderno sem nenhuma lição continua para a v2 (Prompt 46, Decisão 65b). O Notion não reflete a E03 (2/2), a E11, a Decisão 72 nem a 73.
- **Replanejamento:** a ordem não muda: E12 em seguida, depois E04, E05, E08, E09, E06 e E07. A E12 foi conferida com o código (todos os nomes e arquivos que ela cita existem) e ganhou três notas: o `MenuScreen.js` no levantamento, a regra 68(d) com o arquivo próprio do diálogo e o teste de ponta a ponta repetido no WebKit antes do PR. Detalhadas à frente: E12, E04 e E05.

### 12/12/2026 — E12, versão 3.40.0 (PR #95)

- **Validação:** `npm run check` na `main` (4194b14) passa: 2324 testes em 118 arquivos, cobertura de 99,47% em instruções, 98,35% em ramificações, 99,03% em funções e 99,68% em linhas (no ciclo da E11: 99,49 / 98,37 / 99,02 / 99,68; instruções e ramificações caíram 0,02 ponto, dentro da margem do Codecov, que registrou todas as linhas novas cobertas, e `js/study/` continua em 100%). No ciclo, o teste de ponta a ponta novo (`e2e/edit-notebook.spec.js`) e o da E11 (`e2e/create-notebook.spec.js`) passam nos 6 perfis, com o axe: 18 aprovados. No WebKit, repetidos 5 vezes, um arquivo por vez, o da E12 deu 5 de 5 e o do Gerenciar (`e2e/manage.spec.js`), 25 de 25. A conferência manual no navegador (claro, escuro e celular, PDF e EPUB reabertos) fica para o dono do projeto, como no PR.
- **O que funcionou:** a etapa não precisou de campo novo: o dono do projeto escolheu o "Desfazer" só na visita (Decisão 73e), e o formato do Caderno ficou igual. A função única da E11 (`acceptedLessonTypes`) bastou para o aviso de tipo restrito aparecer igual em "Nova lição", "Criar Caderno", "Incrementar ao Caderno" e "Editar lição". A regra 68(d) foi seguida: a lógica em `js/study/notebook-type-change.js` (puro), as telas em `js/ui/editNotebook.js` e `js/ui/restrictedType.js`; o "Renomear" (`js/ui/notebookRename.js`) foi absorvido pelo "Editar Caderno", e o `js/ui/openNotebooks.js` ficou praticamente igual (791 → 795 linhas).
- **O que surpreendeu:** o "Editar Caderno" entrou também no Gerenciar, que passou de 959 para 1029 linhas, o maior arquivo de tela; é mais um motivo para a E07. O uso real trouxe dois pedidos no meio da etapa, que viraram etapas próprias: a tela inicial organizada pelo Caderno, com o manual, o calendário, o visualizador de arquivos e as subtelas (Decisão 74, E13 a E16), e o modo de revisão por lição com o limite de lições (Decisão 75, E17). No WebKit, quatro arquivos de ponta a ponta repetidos juntos fizeram o teste do Gerenciar estourar os 60 s só pela carga (sozinho, passou sempre); a E13 passa a repetir um arquivo por vez.
- **O que a arquitetura precisa ajustar:** nada no modelo de dados. A tabela "Arquitetura-alvo" passa a citar os módulos do "Editar Caderno" e os tamanhos atuais. A E13 mexe na tela inicial e em vários caminhos; ela deve pôr a lógica nova num módulo puro (`js/study/home-actions.js`, provisório) e a escolha do Caderno num arquivo próprio de `js/ui/`, sem aumentar o `openNotebooks.js` nem o `ManageNotebookScreen.js`.
- **Pendências:** a conferência manual no navegador da E12 (dono do projeto). Continuam as do 14 e do 19 (leitores reais e aparelhos reais) e o Caderno sem nenhuma lição para a v2 (Prompt 46, Decisão 65b). O Notion foi atualizado até a E17 durante a E12; não reflete o merge da E12 nem este ciclo.
- **Replanejamento:** a ordem não muda: E13 em seguida, depois E14, E15, E16, E17, E04, E05, E08, E09, E06 e E07. A E13 foi conferida com o código (todos os nomes e arquivos que ela cita existem) e ganhou três notas: o "Editar Caderno" no Gerenciar e o "Desfazer" só na visita, o limite de tamanho do `ManageNotebookScreen.js` e a repetição no WebKit um arquivo por vez. A E13 já propõe a divisão em duas partes, se o plano passar do tamanho de um PR revisável. Detalhadas à frente: E13, E14 e E15.

### 17/12/2026 — E13, versões 3.41.0 e 3.42.0 (PRs [#97](https://github.com/Joshpcbrrj/projeto-palavras/pull/97) e [#99](https://github.com/Joshpcbrrj/projeto-palavras/pull/99))

- **O que funcionou.** A primeira parte reorganizou o início e manteve os endereços antigos. A segunda permitiu escolher o Caderno da visita e levá-lo ao Gerenciar pelo ID, mesmo entre títulos iguais. No merge `9f54335`, passaram 2.424 testes em 123 arquivos e os 15 testes de início e arquivos no Chromium, incluindo SRT e a geração e reabertura de PDF, EPUB e JSON. Nos dois temas, os três cartões apareceram na ordem prevista sem rolagem horizontal em 1280, 390 e 320 px.
- **O que surpreendeu.** O PR #99 também precisou preservar edições feitas durante o download e reservar espaço para a prévia PDF lenta. Uma captura só depois do carregamento não detecta o deslocamento do botão Salvar.
- **Arquitetura.** A escolha e o calendário ganharam módulos próprios. A E14 pode reutilizar o calendário em `[data-home-calendar]`. Os formatos e o modelo de dados continuam iguais.
- **Pendências.** Faltam a comparação visual do dono com a demo e o percurso integral pelo teclado. Continuam as pendências manuais registradas na E12. O Prompt 52 preencherá `MANUAL_GUIDES` e a E15 dará destino próprio a Abrir arquivo. O Notion não foi atualizado neste ciclo. Ficaram sem sincronização os merges da E12 e da E13 e a ordem da Decisão 79.
- **Replanejamento.** Manter E06, E07 e E14 como próximas etapas e o Horizonte sem alterações. A E06 precisa preservar a ordem dos estilos e adaptar a leitura direta de `css/screens.css` no teste do calendário. O próximo ciclo ocorre após o merge da E06.
