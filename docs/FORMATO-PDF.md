# Formato dos PDFs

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
  "titulo": "Inglês — Lição 3",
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
  "revisao": {                    // opcional
    "etapa": 1,                   // posição em [1, 3, 7, 14, 30, 60] dias
    "intervaloDias": 3,
    "revisarEm": "2026-10-21",    // data local AAAA-MM-DD
    "historico": ["2026-10-18"]   // revisões concluídas
  }
}
```

Implementação: [`js/pdf/format.js`](../js/pdf/format.js). A tela Revisar ainda importa arquivos JSON de materiais legados no formato `{ "app": "aprendendo-palavras", "materiais": [ … ] }`; a versão atual não exporta JSON. Essa leitura é temporária e será removida (ver "Mudanças de formato").

## Revisão espaçada

- Ao exportar, o usuário escolhe a próxima revisão (a etapa recomendada vem pré-selecionada).
- Ao concluir o estudo de um material aberto a partir de um PDF, a revisão avança uma etapa em memória. Baixar um novo PDF grava a nova data no documento.
- Listas podem guardar significado, nota e progresso por item (`revisadoEm`, `revisarEm`, `nivel`: `fraca` ou `forte`). Esses campos viajam no pacote e aparecem no PDF; sem exportar um novo arquivo, não são mantidos.
- A tela de revisão filtra itens fracos/vencidos e monta a fila “Para hoje” usando apenas os PDFs abertos nesta visita.
- Não há agenda local entre visitas; ao reabrir um documento, a data salva nele é a referência.

## Leitura (ordem de tentativas)

1. Pacote nas propriedades (`Keywords`, depois `Subject`).
2. Formatos das versões 1 e 2, reconstruídos a partir do texto extraído ([`js/pdf/legacy.js`](../js/pdf/legacy.js)):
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
- Com `traducao`: uma página extra no fim, “Tradução (português)”, com a mesma numeração da lista (palavras/frases) ou os mesmos parágrafos e títulos (textos). Uma tradução de lista só é aceita se tiver um item para cada item da lista.
- PDFs das versões 3.3 a 3.5 podem ter um campo `glossario` (tradução antiga); ele é ignorado na leitura enquanto a leitura de formatos antigos existir.
- Rodapé de cada página com o nome do app, a data de geração e “Página X de Y”.
- PDF do Caderno (detalhes em [`FORMATO-CADERNO.md`](FORMATO-CADERNO.md)): o painel termina a seção de revisões com a linha “Modo de revisão: …” (E01), e o sumário mostra a etiqueta “FORA DO ESTUDO”, em texto e com fundo cinza, nas lições com `estudar: false`, no lugar das marcas de atrasada e de hoje.
- Tipos de Caderno e de lição (E03, `js/pdf/notebook.js`): a capa e o painel ganham a linha “Tipo: Música” (com “ · Misto” quando calculado; sempre presente, inclusive “Tipo: Idiomas”); a etiqueta da lição e o sumário usam o nome do tipo da lição (“LIÇÃO 2 · LETRA”, “Lição 2 · Letra · Yesterday”) no lugar do nome do modo. Depois da linha do idioma da lição, cada campo preenchido do tipo atual sai numa linha de 9 pt (“Artista: The Beatles”), seguido da linha “Etiquetas: violão · anos 60”; o espaço do cabeçalho é o mesmo de antes quando a lição não tem campos nem etiquetas. O rótulo é sempre texto; o valor fora do Latin-1 vira imagem ao lado do rótulo (`raster.js`), e a recuperação registra a perda. Linhas longas quebram em mais de uma linha, que a recuperação junta.
- Seção “Notas” do Caderno (E02, `js/pdf/notes.js`): depois de todas as lições, com a entrada “Notas” no sumário e uma linha “Nota N · título” por nota, cada uma com link e número da página e cada nota numa página nova: a etiqueta “NOTA N”, o título, a linha “Criada em · Última edição · Edições” e o corpo. O Markdown é desenhado com o jsPDF: títulos em negrito (15, 13,5 e 12,5 pt), parágrafos em 11 pt diagramados palavra por palavra com as quatro fontes da Helvetica, listas recuadas com o marcador em texto (“·”, “N.”, “[ ]” ou “[x]”, que dá para marcar à caneta). Cada palavra vai num conteúdo marcado invisível (`BMC … EMC`) com a ênfase do próprio trecho (`/Span`, `/Strong`, `/Em`, `/StrongEm`; o marcador da lista em `/Lbl`), para a recuperação separar as palavras e ler o negrito e o itálico. O link interno sai na cor primária, sublinhado, com o rótulo “(Lição 3 · Yesterday)” depois do texto, e a anotação de link é criada depois que todas as páginas existem, como no sumário; o link quebrado sai como texto comum. Um bloco com escrita fora do Latin-1 vira imagem inteira (`raster.js`), com um `/Figure` vazio no lugar, e os links dele vão numa linha latina clicável em cima (Decisão 41); a forma latina do texto da nota entra com o Prompt 39. Com a seção desligada, nada de notas nas páginas (a cópia do JSON continua levando as notas).
- As fontes padrão do PDF cobrem apenas o Latin-1. Textos com outros caracteres (cirílico, CJK…) são desenhados como imagem via canvas com as fontes do sistema; os dados exatos continuam no pacote.

## Nome dos arquivos

O PDF segue o formato `<tipo>_<titulo>_<data>_<hora>.pdf`. O prefixo identifica o modo (`texto`, `frases` ou `palavras`), e a data/hora usa o relógio local do dispositivo. Por exemplo: `frases_viagem_2026-10-18_09h05.pdf`. O MP3 exportado sozinho usa o mesmo padrão e extensão `.mp3`; no kit, ambos compartilham exatamente o mesmo nome-base.

O MP3 usa tags ID3v2.3 (UTF-16) com título, artista/app, tipo e ano; o comentário inclui idioma e, quando escolhida, a data `Revisar em`. A ordem aleatória do áudio de palavras/frases não muda a lista no PDF; quando a opção de numeração está ligada, ela se refere à posição original na lista.

## Mudanças de formato

O app não mantém compatibilidade com arquivos gerados por versões anteriores. Uma mudança incompatível no pacote usa um novo marcador (`…:v4:`) e vale só para os arquivos novos: a versão anterior não é lida nem migrada, e o arquivo antigo é recusado com uma mensagem clara.

A leitura antiga que ainda existe no código é temporária e será removida, como registrado em `PLANO-DE-MELHORIAS.md` ("Remover a leitura de formatos antigos"): os PDFs das versões 1 e 2 (`js/pdf/legacy.js`), o campo `glossario` e o JSON de materiais legados.
