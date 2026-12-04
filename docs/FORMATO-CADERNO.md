# Formato do Caderno de Estudos (JSON)

O Caderno de Estudos reúne várias sessões de estudo de um mesmo assunto, com revisão espaçada por sessão. O JSON é a fonte dos dados. O PDF e o EPUB do Caderno (fase P4) vão ser gerados a partir dele, cada um com uma cópia do JSON embutida, então qualquer um dos três arquivos pode ser reenviado ao app para revisar, incrementar ou gerenciar o Caderno. O site não guarda o Caderno: os arquivos só existem no aparelho da pessoa.

Implementação: [`js/study/caderno.js`](../js/study/caderno.js). Nesta etapa (P3) existem só o modelo e as funções puras. A interface, a geração de PDF e EPUB e o gerenciamento vêm nas fases P4 a P8.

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
        // com "revisao": null, porque a revisão fica na sessão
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
- **Limites:** arquivo JSON até 20 MB e até 500 sessões.

## Relação entre JSON, PDF e EPUB

| Arquivo | Papel                                                                    | Fase |
| ------- | ------------------------------------------------------------------------ | ---- |
| JSON    | Fonte dos dados. Sempre oferecido para download.                         | P3   |
| PDF     | Gerado a partir do JSON, com o JSON inteiro embutido e marcador próprio. | P4a  |
| EPUB    | Gerado a partir do JSON, com o mesmo conteúdo e o JSON embutido.         | P4b  |

O teto real do JSON embutido em cada formato será medido e registrado aqui na fase P4. O arquivo enviado nunca é alterado: cada incremento, revisão ou edição gera uma versão nova para download, com `versaoConteudo` somado e `dataAtualizacao` atualizada.

## Funções

| Função                                                     | O que faz                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `criarNovoCaderno(metadados, sessaoAtual, { hoje })`       | Cria o Caderno com a primeira sessão na etapa 0 e a primeira revisão em 1 dia. `versaoConteudo` começa em 1.       |
| `incrementarSessao(caderno, sessaoAtual, { hoje })`        | Devolve um Caderno novo com a sessão acrescentada no fim. Soma 1 em `versaoConteudo` e atualiza `dataAtualizacao`. |
| `calcularProximaRevisao(etapaAtual, acertou, dataRevisao)` | Devolve `{ etapaRevisao, dataRevisao }` a partir da data da revisão feita.                                         |
| `validarCaderno(objetoOuTexto)`                            | Valida e devolve uma cópia normalizada, ou recusa com `ErroCaderno` e uma mensagem clara.                          |
| `serializarCaderno(caderno)`                               | Valida e gera o texto JSON para download.                                                                          |

`sessaoAtual` tem a forma `{ titulo?, conteudo }`, em que `conteudo` recebe os mesmos campos de `criarPacote`. Nenhuma função altera os objetos recebidos.

## Revisão espaçada

A escada é `ETAPAS_REVISAO` de `js/config.js`: 1, 3, 7, 14, 30 e 60 dias. A unidade de revisão é a sessão inteira.

- Sessão nova: etapa 0, revisão em 1 dia.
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
7. Sessões: pelo menos uma e no máximo 500; para cada uma, `id` único, `modo`, `titulo`, datas, `etapaRevisao` e `conteudo` (mesmo `app`, `tipo` igual ao `modo`, pacote na versão 3 e válido).

Qualquer falha recusa o Caderno inteiro, sem corrigir dados em silêncio. O conteúdo é tratado como dado: quando aparecer na tela, será exibido com a template tag `html` de `js/core/dom.js` e nunca executado.

## Versão

Não há compatibilidade com outras versões. Uma mudança incompatível aumenta `versao`, e os arquivos de outras versões são recusados com a mensagem "Este Caderno foi salvo por outra versão do app e não pode ser aberto.", sem migração. O mesmo vale para um `conteudo` com pacote de outra versão.
