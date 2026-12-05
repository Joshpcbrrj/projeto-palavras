# Formato do Caderno de Estudos (JSON)

O Caderno de Estudos reúne várias lições de um mesmo assunto, com revisão espaçada por lição. O JSON é a fonte dos dados. O PDF e o EPUB do Caderno (fase P4) vão ser gerados a partir dele, cada um com uma cópia do JSON embutida, então qualquer um dos três arquivos pode ser reenviado ao app para revisar, incrementar ou gerenciar o Caderno. O site não guarda o Caderno: os arquivos só existem no aparelho da pessoa.

**Termo:** a interface, o PDF e o EPUB chamam cada parte do Caderno de **lição** (Decisão 10). Os nomes internos continuam com "sessão" até o rebrand (fase Q2): o campo do JSON é `sessoes`, as funções são `incrementarSessao` e semelhantes, e os capítulos do EPUB são `sessao-N.xhtml`. O formato não mudou com a troca do nome.

Implementação: modelo em [`js/study/caderno.js`](../js/study/caderno.js), montagem do conteúdo em [`js/study/caderno-conteudo.js`](../js/study/caderno-conteudo.js), PDF em [`js/pdf/caderno.js`](../js/pdf/caderno.js) e EPUB em [`js/epub/caderno.js`](../js/epub/caderno.js). Os botões de criar, incrementar e revisar vêm nas fases P5 a P8; a geração e a reabertura já existem (P4).

## Estrutura (versão 1)

```jsonc
{
  "app": "aprendendo-palavras", // obrigatório, igual a APP.id
  "formato": "caderno", // obrigatório
  "versao": 1, // versão do formato; só a atual é aceita
  "versaoConteudo": 3, // começa em 1 e soma 1 a cada incremento
  "id": "…", // identificador do Caderno (crypto.randomUUID quando disponível)
  "titulo": "Inglês básico", // obrigatório, até 200 caracteres
  "idioma": "en-US", // obrigatório, um dos idiomas de IDIOMAS
  "criador": "Ana", // opcional, até 200 caracteres
  "imagemCapa": "data:image/png;base64,…", // opcional: PNG, JPEG ou WebP em data URL, até 2 MB
  "dataCriacao": "2026-12-03", // AAAA-MM-DD
  "dataAtualizacao": "2026-12-05", // AAAA-MM-DD, muda a cada incremento
  "sessoes": [
    {
      "id": "…", // único dentro do Caderno
      "modo": "palavras", // palavras, frases ou texto; igual a conteudo.tipo
      "titulo": "Viagem",
      "dataCriacao": "2026-12-03",
      "dataRevisao": "2026-12-04", // próxima revisão
      "etapaRevisao": 0, // índice em ETAPAS_REVISAO
      "conteudo": {
        // o mesmo pacote do PDF e do EPUB (docs/FORMATO-PDF.md, versão 3),
        // com "revisao": null, porque a revisão fica na lição
      },
    },
  ],
}
```

- **Datas:** sempre `AAAA-MM-DD`, na data local, sem horário e sem fuso.
- **Conteúdo:** o `conteudo` é o pacote de `js/pdf/format.js` (itens ou texto, contextos, significados, notas, favoritos, marcações, tradução e `progresso` por item). Não existe um segundo modelo de material.
- **Ordem das lições:** é a ordem do array `sessoes`.
- **Fácil e difícil:** o nível de cada item fica em `conteudo.progresso[k].nivel`: `forte` = fácil, `fraca` = difícil.
- **Imagem de capa:** só data URL de imagem, para não carregar nada de outro site.
- **Limites:** arquivo JSON até 20 MB e até 500 lições.

## Relação entre JSON, PDF e EPUB

| Arquivo | Papel                                                                    | Fase |
| ------- | ------------------------------------------------------------------------ | ---- |
| JSON    | Fonte dos dados. Sempre oferecido para download.                         | P3   |
| PDF     | Gerado a partir do JSON, com o JSON inteiro embutido e marcador próprio. | P4a  |
| EPUB    | Gerado a partir do JSON, com o mesmo conteúdo e o JSON embutido.         | P4b  |

O arquivo enviado nunca é alterado: cada incremento, revisão ou edição gera uma versão nova para download, com `versaoConteudo` somado e `dataAtualizacao` atualizada.

O JSON é sempre a fonte: ao revisar ou editar o Caderno, pelo PDF ou pelo EPUB, o app atualiza primeiro o JSON e avisa "JSON de jornada atualizado". O PDF e o EPUB novos são gerados a partir desse JSON, e nunca do arquivo enviado (fase P6).

## Arquivos visíveis (PDF e EPUB)

A montagem dos dados (`montarConteudoCaderno`) é a mesma nos dois formatos, então as informações e a ordem são iguais:

1. **Capa:** "Caderno de Estudos", imagem (ou capa padrão com o título), título, criador, idioma, datas de criação e de atualização, `versaoConteudo`, número de lições ("Lições: N") e o link do app (`homepage` do package.json).
2. **Sumário:** número, título, modo, data de criação e data de revisão de cada lição. No PDF, cada linha é um link interno para a página inicial da lição e mostra o número da página; no EPUB, é o `nav` do livro.
3. **Lições:** cada uma começa numa página nova (PDF) ou num capítulo próprio (EPUB), com "Lição N · Modo", título e o cabeçalho "Criado em", "Revisar em", "Etapa" (N/6) e "Intervalo". O conteúdo usa o mesmo desenho dos materiais avulsos (itens com significado, contexto, nota e destaque "Revisar", texto com marcações, favoritos, fonte e tradução). Quando há itens destacados, a legenda é "Revisar: itens destacados precisam de atenção na próxima revisão.", a mesma dos materiais avulsos.

No PDF, a numeração "Página X de N" é aplicada depois da geração completa, e o texto em latim continua selecionável. Russo, japonês, chinês e coreano são desenhados como imagem pelas fontes do sistema (`js/pdf/raster.js`), como nos PDFs avulsos; os dados exatos ficam no JSON embutido. O EPUB guarda todo o texto em XHTML, com `xml:lang` de cada lição.

`gerarDocumentoCaderno` também devolve o mapa de páginas de cada lição (`{ id, numero, inicio, fim }`), que o Gerenciar Caderno (fase P8) vai usar.

O nome dos arquivos é `caderno_<título>_<AAAA-MM-DD>_<HHhMM>.pdf` ou `.epub` (`nomeBaseCaderno`).

### Imagem da capa

A capa só aceita imagem embutida (data URL PNG, JPEG ou WebP, até 2 MB). Por isso a geração nunca faz requisição a outro site, e nenhum conteúdo do Caderno sai do navegador. Se a imagem estiver corrompida (base64 inválido ou bytes que não correspondem ao formato declarado), o arquivo é gerado com a capa padrão e a geração devolve um aviso; a falha da imagem nunca impede o PDF ou o EPUB.

## JSON embutido

- **PDF:** nas propriedades do documento (Keywords), como o pacote dos materiais.
- **EPUB:** no OPF, na propriedade `ap:caderno` (ao lado de onde os materiais usam `ap:pacote`).

Nos dois, o valor é `aprendendo-palavras:caderno:v1:` seguido do JSON em base64 (`codificarCaderno`). O marcador é diferente do dos materiais (`aprendendo-palavras:v3:`), então um Caderno nunca é confundido com um material avulso. Ao reabrir (`decodificarCaderno`), um marcador de outra versão é recusado com a mensagem de versão, sem migração, e o conteúdo passa por `validarCaderno`.

### Teto medido

Medição em Node (jsPDF 4.2.1, pdf.js e fflate dos testes), com lições de texto longo em inglês:

| Caderno                  | JSON    | PDF     | Páginas | Gerar PDF | Reabrir PDF | EPUB   | Reabriu igual |
| ------------------------ | ------- | ------- | ------- | --------- | ----------- | ------ | ------------- |
| 50 lições × 20 mil car.  | 1,0 MB  | 1,7 MB  | 405     | 1,3 s     | 0,3 s       | 0,1 MB | PDF e EPUB    |
| 50 lições × 80 mil car.  | 3,9 MB  | 6,6 MB  | 1.455   | 4,5 s     | 0,8 s       | 0,1 MB | PDF e EPUB    |
| 200 lições × 80 mil car. | 15,5 MB | 26,4 MB | 5.814   | 20,7 s    | 3,7 s       | 0,4 MB | PDF e EPUB    |
| 500 lições × 38 mil car. | 18,5 MB | 31,7 MB | 7.033   | 25,7 s    | 4,7 s       | 0,8 MB | PDF e EPUB    |

- Os dois formatos guardaram e devolveram o JSON inteiro em todos os casos, até perto do limite do próprio formato do Caderno (20 MB de JSON). O teto efetivo é esse limite, e não o PDF ou o EPUB.
- O EPUB comporta mais com folga: é compactado (o texto repetido do teste comprime muito; texto real comprime menos), enquanto no PDF o JSON vai em base64 sem compressão e o arquivo cresce cerca de 1,7 vez o JSON.
- `codificarCaderno` e `serializarCaderno` recusam um Caderno acima de 20 MB, para que todo arquivo gerado possa ser reaberto. A mensagem na tela e o download do JSON nesse caso entram com os botões da fase P5 (aviso de P7).
- Em celulares, a geração de um Caderno de milhares de páginas pode ser lenta ou esgotar a memória; isso ainda não foi medido em aparelhos reais.

### Validação do EPUB

Seis EPUBs de exemplo passaram no [EPUBCheck](https://github.com/w3c/epubcheck) 5.4.0 sem erros nem avisos: Caderno completo com imagem de capa (palavras com favoritos, fonte e tradução, frases e texto com marcações), Caderno em japonês sem capa e Caderno com 61 lições, cada um com rótulos em português e em japonês. No sumário (`nav`), o modo e as datas de cada lição ficam dentro do link, como o padrão EPUB exige.

## Reabrir

A tela Revisar reconhece o Caderno pelo marcador (PDF e EPUB, cada um na sua área) ou por `formato: "caderno"` (JSON) e o mostra numa lista própria, "Cadernos abertos", separada dos materiais avulsos: título, número de lições, versão do conteúdo, idioma, arquivo e a próxima revisão. Por enquanto a lista só mostra as informações; consultar e revisar vêm na fase P6. Abrir o mesmo Caderno de novo (mesmo `id`) substitui o anterior na lista.

## Funções

| Função                                                     | O que faz                                                                                                         |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `criarNovoCaderno(metadados, sessaoAtual, { hoje })`       | Cria o Caderno com a primeira lição na etapa 0 e a primeira revisão em 1 dia. `versaoConteudo` começa em 1.       |
| `incrementarSessao(caderno, sessaoAtual, { hoje })`        | Devolve um Caderno novo com a lição acrescentada no fim. Soma 1 em `versaoConteudo` e atualiza `dataAtualizacao`. |
| `calcularProximaRevisao(etapaAtual, acertou, dataRevisao)` | Devolve `{ etapaRevisao, dataRevisao }` a partir da data da revisão feita.                                        |
| `validarCaderno(objetoOuTexto)`                            | Valida e devolve uma cópia normalizada, ou recusa com `ErroCaderno` e uma mensagem clara.                         |
| `serializarCaderno(caderno)`                               | Valida e gera o texto JSON para download.                                                                         |

`sessaoAtual` tem a forma `{ titulo?, conteudo }`, em que `conteudo` recebe os mesmos campos de `criarPacote`. Nenhuma função altera os objetos recebidos.

## Revisão espaçada

A escada é `ETAPAS_REVISAO` de `js/config.js`: 1, 3, 7, 14, 30 e 60 dias. A unidade de revisão é a lição inteira.

- Lição nova: etapa 0, revisão em 1 dia.
- Acerto: avança uma etapa. Na última (60 dias), permanece nela.
- Erro: volta para a etapa 0, com revisão em 1 dia.
- A nova data conta a partir da data em que a revisão foi feita, não da data agendada.

Exemplo, com revisão feita em 2026-12-03: acerto na etapa 0 → etapa 1, revisão em 2026-12-06; acerto na etapa 4 → etapa 5, revisão em 2027-02-01; erro em qualquer etapa → etapa 0, revisão em 2026-12-04.

## Validação

A ordem é:

1. Tamanho do texto (até 20 MB).
2. JSON válido.
3. Identificação: `app` e `formato`.
4. Versão: `versao` igual a 1.
5. Metadados: `versaoConteudo`, `id`, `titulo`, `idioma`, `criador` e `imagemCapa`.
6. Datas do Caderno.
7. Lições (`sessoes`): pelo menos uma e no máximo 500; para cada uma, `id` único, `modo`, `titulo`, datas, `etapaRevisao` e `conteudo` (mesmo `app`, `tipo` igual ao `modo`, pacote na versão 3 e válido).

Qualquer falha recusa o Caderno inteiro, sem corrigir dados em silêncio. O conteúdo é tratado como dado: quando aparecer na tela, será exibido com a template tag `html` de `js/core/dom.js` e nunca executado.

## Versão

Não há compatibilidade com outras versões. Uma mudança incompatível aumenta `versao`, e os arquivos de outras versões são recusados com a mensagem "Este Caderno foi salvo por outra versão do app e não pode ser aberto.", sem migração. O mesmo vale para um `conteudo` com pacote de outra versão.
