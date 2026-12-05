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
  "ultimaRevisao": null, // AAAA-MM-DD da última revisão concluída no app, ou null
  "diasEstudo": ["2026-12-03", "2026-12-05"], // dias de estudo, em ordem e sem repetição
  "sessoes": [
    {
      "id": "…", // único dentro do Caderno
      "modo": "palavras", // palavras, frases ou texto; igual a conteudo.tipo
      "titulo": "Viagem",
      "dataCriacao": "2026-12-03",
      "horaCriacao": "18:56", // HH:MM, hora local da criação da lição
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

- **Datas:** sempre `AAAA-MM-DD`, na data local, sem horário e sem fuso. A única hora do formato é a `horaCriacao` de cada lição (`HH:MM`, hora local, de 00:00 a 23:59).
- **Conteúdo:** o `conteudo` é o pacote de `js/pdf/format.js` (itens ou texto, contextos, significados, notas, favoritos, marcações, tradução e `progresso` por item). Não existe um segundo modelo de material.
- **Ordem das lições:** é a ordem do array `sessoes`.
- **Fácil e difícil:** o nível de cada item fica em `conteudo.progresso[k].nivel`: `forte` = fácil, `fraca` = difícil.
- **Imagem de capa:** só data URL de imagem, para não carregar nada de outro site.
- **Limites:** arquivo JSON até 20 MB, até 500 lições e até 3650 dias em `diasEstudo`.
- **Campos do histórico (P9b):** `ultimaRevisao`, `diasEstudo` e `horaCriacao` são obrigatórios na versão 1. Entraram antes da criação de Cadernos no app (Prompt 12), dentro da janela da Decisão 13; ver "Histórico de estudo" abaixo.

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
2. **Painel de estudo** (P9b), antes do sumário, montado uma vez em `montarPainel`:
   - "Situação em <data de geração por extenso>", com a nota de que o arquivo não se atualiza sozinho: tudo vale para essa data.
   - **Sobre o Caderno:** criado em, atualizado em, versão do conteúdo, criador (se houver), idioma e número de lições (também na capa).
   - **Estudo:** última revisão no app (ou "Nenhuma revisão concluída no app"), sequência atual, recorde, total de dias de estudo e "Estudo interrompido em", quando a sequência está zerada, com a nota "Aberturas do arquivo fora do app não são registradas.".
   - **Revisões:** status do caderno, lições atrasadas, para hoje, próxima revisão futura e, quando o fluxo que gerou o arquivo informa o evento (lição nova ou editada, Prompts 12 e 13), o aviso de revisões pendentes. Sem o evento, o aviso não aparece: o JSON não diz se uma lição acabou de ser editada.
   - **Calendário de estudo** (P9c), a última seção, logo antes do sumário: as últimas 12 semanas completas (a última com a data de geração), um quadrado por dia, montadas uma vez em `montarCalendario`. Cada linha é uma semana, com o mês na primeira linha e na linha em que um mês começa (com o ano na primeira linha e em janeiro), e o cabeçalho com os dias da semana, começando no primeiro dia do idioma da interface. Os dias de estudo levam um "x" (texto Latin-1, legível impresso e sem cor, e lido pela recuperação do Prompt 11); hoje fica em destaque (borda grossa e número em negrito); os dias que ainda não chegaram ficam sem marca. Acima, "Período: de <início> a <fim>"; abaixo, a legenda "x = dia de estudo · em destaque = hoje". As revisões agendadas não entram na grade: as datas ficam no sumário.
   - As datas saem por extenso, com o dia da semana, no idioma da interface. As seções ficam numa lista: a identificação e os avisos dos arquivos (Prompt 10) entram antes do calendário.
   - No PDF, o painel é uma página própria depois da capa, e o calendário ocupa a página seguinte, sozinho, então a grade nunca se divide; no EPUB, o painel e o calendário (uma tabela simples, com o rótulo completo de cada dia em `title`) ficam no capítulo `painel.xhtml`, entre a capa e o sumário na ordem de leitura e com uma entrada no `nav`.
3. **Sumário** (P9c): cada lição com "Lição {n} · Modo · nome" (a chave `Lição {n}` respeita a ordem de cada idioma, como "第 1 课") e, abaixo, "Revisar em <dia da semana, data completa>". As lições atrasadas e as de hoje, na data de geração, levam uma marca colorida com texto ("Atrasada" ou "Para hoje"), e as duas levam também "Pendente" quando há dia de estudo registrado hoje (`diasEstudo`) e `ultimaRevisao` não é hoje: o dia veio de uma lição nova ou editada, sem revisão. A classificação vem de `marcasRevisao`, que usa `situacaoRevisoes`. A data de criação fica só no cabeçalho de cada lição. No PDF, cada linha é um link interno para a página inicial da lição e mostra o número da página, e as marcas são etiquetas com fundo colorido e o texto em maiúsculas; no EPUB, é o `nav` do livro, com as marcas em `<span class="marca marca-…">` dentro do link, com borda e texto, legíveis sem cor.
4. **Lições:** cada uma começa numa página nova (PDF) ou num capítulo próprio (EPUB), com "Lição N · Modo", título e o cabeçalho "Criado em", "Revisar em", "Etapa" (N/6) e "Intervalo". O conteúdo usa o mesmo desenho dos materiais avulsos (itens com significado, contexto, nota e destaque "Revisar", texto com marcações, favoritos, fonte e tradução). Quando há itens destacados, a legenda é "Revisar: itens destacados precisam de atenção na próxima revisão.", a mesma dos materiais avulsos.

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

Seis EPUBs de exemplo passaram no [EPUBCheck](https://github.com/w3c/epubcheck) 5.4.0 sem erros nem avisos: Caderno completo com imagem de capa (palavras com favoritos, fonte e tradução, frases e texto com marcações), Caderno em japonês sem capa e Caderno com 61 lições, cada um com rótulos em português e em japonês. No sumário (`nav`), o modo, a data de revisão e as marcas de cada lição ficam dentro do link, como o padrão EPUB exige.

## Reabrir

A tela Revisar reconhece o Caderno pelo marcador (PDF e EPUB, cada um na sua área) ou por `formato: "caderno"` (JSON) e o mostra numa lista própria, "Cadernos abertos", separada dos materiais avulsos: título, número de lições, versão do conteúdo, idioma, arquivo e a próxima revisão. Cada Caderno mostra também, calculados com a data de hoje (e não com a data em que o arquivo foi gerado): "Hoje você precisa revisar X lições", com as atrasadas incluídas ("3 lições, 1 delas atrasada"), ou "Hoje não tem nada para revisar"; a sequência atual, o recorde e o status do caderno. Logo abaixo, sempre visível enquanto o Caderno está aberto, fica o calendário de estudo (P9c), com as mesmas 12 semanas do PDF e do EPUB calculadas com a data de hoje, e "Próxima revisão: <data>". Cada dia tem um rótulo para leitores de tela ("quinta-feira, 3 de dezembro de 2026: estudou" ou "não estudou"; hoje com `aria-current="date"`), o calendário usa os tokens de `css/base.css` (tema escuro) e cabe na largura do celular. Os textos do calendário já saem no idioma da interface e o bloco é redesenhado quando o idioma muda. Por enquanto a lista só mostra as informações; consultar e revisar vêm na fase P6. Abrir o mesmo Caderno de novo (mesmo `id`) substitui o anterior na lista.

## Histórico de estudo (P9b)

O histórico fica só dentro do Caderno, nos arquivos que a pessoa baixa. O site não guarda dias de estudo nem sequência.

- **`diasEstudo`:** lista de datas `AAAA-MM-DD`, em ordem crescente e sem repetição, com pelo menos um dia (o da criação) e no máximo 3650. Contam como dia de estudo (Decisão 9): revisão concluída de ao menos uma lição, lição nova acrescentada e conteúdo de uma lição editado. As operações do Gerenciar não contam. Ao passar de 3650 dias, o mais antigo sai, e o total e o recorde passam a contar só os dias guardados.
- **`ultimaRevisao`:** data da última revisão concluída no app, ou `null` enquanto não houver revisão. Não dá para derivar de `diasEstudo`, que mistura dias de revisão, de lição nova e de edição, nem das lições, que só guardam a próxima data (Decisão 21). Aberturas do arquivo fora do app não são registradas.
- **`horaCriacao`:** com a `dataCriacao`, decide qual lição é a mais antiga (Decisão 19); no empate, vale a que vem antes no Caderno.

### Cálculos

As funções puras de [`js/study/caderno-estudo.js`](../js/study/caderno-estudo.js) recebem o Caderno validado e a data `hoje`. No PDF e no EPUB, `hoje` é a data de geração do arquivo; no app, a data do aparelho.

| Função                   | Resultado                                                                                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sequenciaAtual`         | Dias consecutivos de estudo terminando hoje ou ontem. Um dia inteiro sem estudo zera. Dias depois de `hoje` (relógio adiantado) não contam.                                                        |
| `recordeSequencia`       | Maior sequência do histórico.                                                                                                                                                                      |
| `totalDiasEstudo`        | Número de dias em `diasEstudo`.                                                                                                                                                                    |
| `estudoInterrompidoEm`   | Com a sequência zerada, o último dia de estudo (aviso "Estudo interrompido em <data>"); senão, `null`.                                                                                             |
| `classificarRevisao`     | `atrasada` (data de revisão antes de `hoje`), `hoje` (igual) ou `futura` (depois).                                                                                                                 |
| `situacaoRevisoes`       | Lições atrasadas, para hoje e futuras, na ordem do Caderno, e a próxima revisão futura. É a única classificação do app: o sumário com datas, a revisão e o Gerenciar a reutilizam.                 |
| `revisoesPendentes`      | Número de lições atrasadas ou para hoje.                                                                                                                                                           |
| `statusCaderno`          | Um dos seis textos abaixo.                                                                                                                                                                         |
| `avisoRevisoesPendentes` | Depois de lição nova ou editada, com pendentes: "Lição nova adicionada, mas falta revisar X lições" ou "Lição editada, mas falta revisar X lições" ("1 lição" no singular); sem pendentes, `null`. |
| `marcasRevisao`          | Marcas de cada lição no sumário (P9c): `atrasada` ou `hoje`, pela classificação de `situacaoRevisoes`, mais `pendente` quando hoje é dia de estudo e `ultimaRevisao` não é hoje. Futuras: nenhuma. |
| `calendarioEstudo`       | As últimas 12 semanas completas (`SEMANAS_CALENDARIO`), a última com `hoje`; cada dia com a data, se houve estudo, se é hoje e se ainda não chegou. O primeiro dia vem de `PRIMEIRO_DIA_SEMANA`.   |

O primeiro dia da semana segue o idioma da interface, numa tabela fixa (`PRIMEIRO_DIA_SEMANA`), porque `Intl.Locale#weekInfo` não existe em todos os navegadores: domingo em português, inglês e japonês; segunda-feira em espanhol, francês, chinês, russo e italiano. O calendário não muda o JSON: é calculado a partir de `diasEstudo`.

Status do Caderno (as atrasadas têm prioridade sobre as de hoje):

| Estudou no dia | Atrasadas                                        | Só para hoje                                     | Nada pendente                                       |
| -------------- | ------------------------------------------------ | ------------------------------------------------ | --------------------------------------------------- |
| Sim            | Dia de estudo adicionado, mas revisões em atraso | Dia de estudo adicionado, mas revisões para hoje | Dia de estudo adicionado e zero lições para revisar |
| Não            | Sem estudo hoje e com revisões em atraso         | Sem estudo hoje e com revisões para hoje         | Sem estudo hoje e zero lições para revisar          |

As datas por extenso, com o dia da semana, usam `formatarDataExtenso` de `js/core/utils.js` (`Intl.DateTimeFormat` no idioma da interface). O painel de estudo do PDF e do EPUB e as mensagens ao abrir o Caderno no app usam estes cálculos (ver "Arquivos visíveis" e "Reabrir").

## Funções

| Função                                                     | O que faz                                                                                                                                                                  |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `criarNovoCaderno(metadados, sessaoAtual, { hoje })`       | Cria o Caderno com a primeira lição na etapa 0 e a primeira revisão em 1 dia. `versaoConteudo` começa em 1, `diasEstudo` com o dia da criação e `ultimaRevisao` em `null`. |
| `incrementarSessao(caderno, sessaoAtual, { hoje })`        | Devolve um Caderno novo com a lição acrescentada no fim. Soma 1 em `versaoConteudo`, atualiza `dataAtualizacao` e registra o dia de estudo.                                |
| `registrarDiaEstudo(caderno, { hoje })`                    | Devolve um Caderno novo com o dia em `diasEstudo`, sem repetir. Não muda `versaoConteudo` nem `dataAtualizacao`.                                                           |
| `calcularProximaRevisao(etapaAtual, acertou, dataRevisao)` | Devolve `{ etapaRevisao, dataRevisao }` a partir da data da revisão feita.                                                                                                 |
| `validarCaderno(objetoOuTexto)`                            | Valida e devolve uma cópia normalizada, ou recusa com `ErroCaderno` e uma mensagem clara.                                                                                  |
| `serializarCaderno(caderno)`                               | Valida e gera o texto JSON para download.                                                                                                                                  |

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
6. Datas do Caderno, inclusive `ultimaRevisao` (data ou `null`).
7. Histórico `diasEstudo`: de 1 a 3650 datas válidas, em ordem crescente e sem repetição.
8. Lições (`sessoes`): pelo menos uma e no máximo 500; para cada uma, `id` único, `modo`, `titulo`, datas, `horaCriacao`, `etapaRevisao` e `conteudo` (mesmo `app`, `tipo` igual ao `modo`, pacote na versão 3 e válido).

Qualquer falha recusa o Caderno inteiro, sem corrigir dados em silêncio. O conteúdo é tratado como dado: quando aparecer na tela, será exibido com a template tag `html` de `js/core/dom.js` e nunca executado.

## Versão

Não há compatibilidade com outras versões. Uma mudança incompatível aumenta `versao`, e os arquivos de outras versões são recusados com a mensagem "Este Caderno foi salvo por outra versão do app e não pode ser aberto.", sem migração. O mesmo vale para um `conteudo` com pacote de outra versão.
