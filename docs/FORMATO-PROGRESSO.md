# Formato do progresso da sessão (JSON)

O botão **🔖 Salvar marcador**, nas telas de estudo (Palavras e Frases) e de Texto, baixa um arquivo `.json` com o material e o estado da sessão. Em "Continuar", na tela inicial, e na subpágina Idiomas, **🔖 Abrir marcador** lê o arquivo e abre a tela do material no ponto em que a pessoa parou. O site não guarda o arquivo: ele só existe no aparelho da pessoa.

**"Marcador" na interface (3.44.0; Decisões 77 e 83k):** a interface chama este arquivo de **Marcador** (o marcador de livro de cada língua: Bookmark, Marcapáginas, Marque-page, Segnalibro, しおり, 书签, Закладка), em homenagem à habilidade do Chrollo, de Hunter x Hunter. A primeira vez que o nome aparece em cada tela, a ajuda diz: "O Marcador é o arquivo .json do seu progresso: abra-o para voltar de onde parou." O formato, a extensão e o campo `formato: "progresso"` não mudam, e um arquivo salvo antes da troca abre igual. O JSON do Caderno continua com o nome de hoje.

[`js/study/progress.js`](../js/study/progress.js) valida o estado da sessão e usa [o contrato do pacote](../js/contracts/package.js) para o material. O JSON mantém o identificador e a versão do pacote sem codificação em base64.

## Nome do arquivo

`marcador_<título>_<AAAA-MM-DD>_<HHhMM>.json` (desde a 3.44.0; antes, `progresso_…`), com o mesmo título curto e o mesmo carimbo de data e hora local do PDF. Exemplo: `marcador_viagem_2026-12-03_09h05.json`. O nome não faz parte do formato: um arquivo `progresso_…json` abre igual.

## Estrutura (versão 1)

```jsonc
{
  "app": "aprendendo-palavras", // obrigatório, igual a APP.id
  "formato": "progresso", // obrigatório
  "versao": 1, // obrigatório; só a versão atual é aceita
  "geradoEm": "2026-12-03T12:05:00.000Z", // obrigatório, data ISO
  "material": {
    // obrigatório: o mesmo pacote embutido no PDF e no EPUB (docs/FORMATO-PDF.md),
    // com título, idiomas, itens ou texto, metadados por item, favoritos,
    // marcações do texto, preferências de estudo e revisão.
  },
  "sessao": {
    // obrigatório (pode ser vazio); campos conforme o tipo do material
  },
}
```

O material reutiliza o pacote do PDF e do EPUB e passa pelo mesmo validador (`validatePackage`). Por isso o título, o idioma, o modo de estudo, a velocidade, o shadowing e o texto original ficam no `material`, e não se repetem no topo do arquivo:

| Dado                                      | Onde fica                                                  |
| ----------------------------------------- | ---------------------------------------------------------- |
| Tipo (palavras, frases, texto)            | `material.tipo`                                            |
| Título e idioma                           | `material.titulo`, `material.idiomaOrigem`                 |
| Itens ou texto original                   | `material.itens` ou `material.texto`                       |
| Modo, velocidade, repetições, pausas      | `material.preferenciasEstudo` (`modo` inclui `shadowing`)  |
| Favoritos, significados, notas, progresso | `material.favoritos`, `significados`, `notas`, `progresso` |
| Trechos marcados para revisar (texto)     | `material.marcacoesTexto`                                  |

### `sessao` em Palavras e Frases

Todos os campos são opcionais. Se `itens` existir, `indiceAtual` é obrigatório.

| Campo             | Tipo                                                      | Regra                                                                                   |
| ----------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `itens`           | `string[]`                                                | Itens da sessão, na ordem estudada (pode estar embaralhada). Todos em `material.itens`. |
| `indiceAtual`     | inteiro                                                   | Posição em `itens` em que a sessão parou.                                               |
| `vistos`          | inteiro[]                                                 | Posições em `itens` já exibidas.                                                        |
| `segundosAtivos`  | número ≥ 0                                                | Tempo de estudo com a sessão rodando.                                                   |
| `concluida`       | booleano                                                  | `true` se a sessão chegou ao fim. Sessão concluída não oferece "Continuar".             |
| `marcacoesEscuta` | `{ indice: inteiro, marcacao: 'entendi' \| 'revisar' }[]` | Só em Frases (escuta ativa). `indice` é a posição em `itens`.                           |

### `sessao` em Texto

| Campo                | Tipo                                      | Regra                                                                         |
| -------------------- | ----------------------------------------- | ----------------------------------------------------------------------------- |
| `trechoAtual`        | inteiro                                   | Trecho do leitor em que a leitura parou, dentro do total de trechos do texto. |
| `palavrasCapturadas` | `{ palavra: string, contexto: string }[]` | Até 1000; `palavra` não vazia, cada texto com até 500 caracteres.             |

## Validação ao abrir

O arquivo é validado por inteiro antes de qualquer mudança na tela. A ordem é:

1. Tamanho: até 5 MB (o arquivo é recusado antes de ser lido).
2. JSON válido.
3. Identificação: `app` e `formato`.
4. Versão: `versao` igual a 1 e `material.versao` igual à versão atual do pacote (3).
5. Campos obrigatórios e tipos: `geradoEm`, `material` e `sessao`.
6. Material: tipo suportado e pacote válido.
7. Sessão: tipos e limites de cada campo.

Qualquer falha recusa o arquivo com uma mensagem clara, sem corrigir dados em silêncio. O conteúdo é tratado como dado: é exibido com a template tag `html` de `js/core/dom.js` e nunca é executado.

## Versão

Não há compatibilidade com outras versões. Uma mudança no formato aumenta `versao`, e os arquivos de outras versões são recusados com a mensagem "Este Marcador foi salvo por outra versão do app e não pode ser aberto.", sem migração.

## Sair sem salvar

Ao sair de uma tela de estudo ou de texto por um link ou pelo botão "voltar" com progresso que ainda não foi salvo, o app pergunta "Sair sem salvar o progresso?". Salvar o Marcador ou exportar um PDF ou EPUB do material completo encerra o aviso. A navegação feita pelo próprio app (por exemplo, "Estudar as palavras" no leitor) não pergunta.

## Exemplo (Frases)

```json
{
  "app": "aprendendo-palavras",
  "formato": "progresso",
  "versao": 1,
  "geradoEm": "2026-12-03T12:05:00.000Z",
  "material": {
    "app": "aprendendo-palavras",
    "versao": 3,
    "id": "m1",
    "tipo": "frases",
    "titulo": "Viagem",
    "idioma": "en-US",
    "idiomaOrigem": "en-US",
    "idiomaDestino": "pt-BR",
    "idiomaInterface": "pt-BR",
    "criadoEm": "2026-12-03T12:00:00.000Z",
    "revisao": null,
    "preferenciasEstudo": { "modo": "escuta-ativa", "velocidade": 0.9 },
    "itens": ["Good morning.", "Where is the station?", "Thank you."]
  },
  "sessao": {
    "itens": ["Where is the station?", "Good morning.", "Thank you."],
    "indiceAtual": 1,
    "vistos": [0, 1],
    "segundosAtivos": 42,
    "concluida": false,
    "marcacoesEscuta": [{ "indice": 0, "marcacao": "revisar" }]
  }
}
```

## Exemplo (Texto)

```json
{
  "app": "aprendendo-palavras",
  "formato": "progresso",
  "versao": 1,
  "geradoEm": "2026-12-03T12:05:00.000Z",
  "material": {
    "app": "aprendendo-palavras",
    "versao": 3,
    "id": "t1",
    "tipo": "texto",
    "titulo": "Notícia",
    "idioma": "en-US",
    "idiomaOrigem": "en-US",
    "idiomaDestino": "pt-BR",
    "idiomaInterface": "pt-BR",
    "criadoEm": "2026-12-03T12:00:00.000Z",
    "revisao": null,
    "texto": "The train left early. Everyone was surprised. Nobody complained."
  },
  "sessao": {
    "trechoAtual": 2,
    "palavrasCapturadas": [{ "palavra": "surprised", "contexto": "Everyone was surprised." }]
  }
}
```

## Matriz de preservação (Estabilização 12b)

O Marcador só existe em JSON. Ele não tem PDF nem EPUB, nem recuperação: um arquivo com qualquer campo inválido é recusado inteiro, sem correção em silêncio. As colunas do PDF, do EPUB e da recuperação das outras matrizes **não se aplicam**. O `material` é o pacote v3, com os campos, os limites e os padrões na [matriz do pacote](FORMATO-PDF.md#matriz-de-preservação-estabilização-12b); dentro do Marcador ele volta inteiro, inclusive as preferências de estudo, que o Caderno refeito pelas páginas perde. Os nomes serializados são também os do código ([`js/study/progress.js`](../js/study/progress.js)), e os testes são arquivos de `tests/`, sem o `.test.js`.

| Campo                       | Obrigatório e padrão                   | Limites e validação                                                           | Regra no código             | Ao reabrir                                         | Testes                         |
| --------------------------- | -------------------------------------- | ----------------------------------------------------------------------------- | --------------------------- | -------------------------------------------------- | ------------------------------ |
| Arquivo inteiro             | —                                      | Até 5 MB, recusado antes de ler                                               | `MAX_PROGRESS_SIZE`         | Recusado com mensagem                              | `progress`                     |
| `app`, `formato`            | Sim                                    | `aprendendo-palavras` e `progresso`                                           | `APP.id`, `PROGRESS_FORMAT` | Outro valor recusa                                 | `progress`                     |
| `versao`                    | Sim                                    | Só 1; outra versão recusa, sem migração                                       | `PROGRESS_VERSION`          | "Este Marcador foi salvo por outra versão do app…" | `progress`                     |
| `geradoEm`                  | Sim                                    | Data ISO                                                                      | `createProgress`            | Não aparece na tela                                | `progress`                     |
| `material`                  | Sim                                    | Pacote v3 válido (`material.versao` 3), de um tipo suportado                  | `validatePackage`           | O material inteiro, idêntico                       | `progress`, `progress-screens` |
| `sessao`                    | Sim (pode ser vazia); `null` vira `{}` | Objeto                                                                        | `createProgress`            | Sem sessão, o material abre do início              | `progress`                     |
| `sessao.itens`              | Opcional (Palavras e Frases)           | Todos em `material.itens`; ordem estudada, inclusive embaralhada              | `parseProgress`             | A mesma ordem                                      | `progress`, `progress-screens` |
| `sessao.indiceAtual`        | Obrigatório quando há `itens`          | Inteiro dentro de `itens`                                                     | `parseProgress`             | A sessão continua nesse item                       | `progress`                     |
| `sessao.vistos`             | Opcional                               | Posições válidas em `itens`                                                   | `parseProgress`             | Os itens já exibidos                               | `progress`                     |
| `sessao.segundosAtivos`     | Opcional                               | Número ≥ 0                                                                    | `parseProgress`             | O tempo de estudo continua a contar dali           | `progress`                     |
| `sessao.concluida`          | Opcional                               | Booleano                                                                      | `parseProgress`             | Concluída não oferece "Continuar"                  | `progress`, `progress-screens` |
| `sessao.marcacoesEscuta`    | Opcional, só em Frases                 | `{ indice, marcacao: "entendi" \| "revisar" }`, com `indice` em `itens`       | `parseProgress`             | As marcas da escuta ativa; em outro tipo, recusa   | `progress`                     |
| `sessao.trechoAtual`        | Opcional (Texto)                       | Inteiro dentro do total de trechos do texto                                   | `parseProgress`             | O leitor volta a esse trecho                       | `progress`, `progress-screens` |
| `sessao.palavrasCapturadas` | Opcional (Texto)                       | Até 1.000; `palavra` não vazia; `palavra` e `contexto` com até 500 caracteres | `MAX_CAPTURED_WORDS`        | As palavras capturadas, com o contexto             | `progress`                     |

**Perdas aceitas:** nenhuma ao reabrir um Marcador válido; o nome do arquivo não faz parte do formato. Um Marcador de outra versão, grande demais ou com um campo inválido não abre, e a pessoa recomeça pelo material (PDF, EPUB ou Caderno), sem a posição da sessão.
