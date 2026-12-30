# Formato `.shn`

O `.shn` guarda num arquivo só o Caderno, ou um conteúdo avulso, com as imagens e o progresso (Decisões 97, 100, 102, 109, 110 e 112).

**Estado (3.57.0):** o Caderno é [salvo](funcionalidades/notebook-save.md) e [aberto](funcionalidades/notebook-open.md) em `.shn`, e o conteúdo avulso também ([salvar](funcionalidades/content-save-standalone.md), [abrir](funcionalidades/content-open-saved.md)). [Verificar arquivo](funcionalidades/file-check.md) confere um `.shn` sem abrir, e [Refazer o Caderno](funcionalidades/notebook-recovery.md) cria um novo a partir do PDF ou do EPUB, sem campo próprio no formato ([Prompt 4c, feito](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md)). O formato fecha no Prompt 31.

**Um `.shn` da versão 3 não abre na 4.0.0**, porque leva dentro um Caderno v1 (Decisão 97a). A tela Revisar avisa, junto com os outros formatos da versão 3.

Implementação: contrato em [`js/contracts/shn.js`](../js/contracts/shn.js), escrita e leitura em [`js/files/shn.js`](../js/files/shn.js), reconhecimento do arquivo escolhido (extensão, tipo ou primeiros bytes) em [`js/files/shn-importer.js`](../js/files/shn-importer.js) e conferência das entradas do ZIP, comum à recuperação do EPUB, em [`js/files/zip-entries.js`](../js/files/zip-entries.js).

## Estrutura

Um ZIP com a extensão `.shn`:

| Arquivo                         | Conteúdo                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `mimetype`                      | `application/vnd.skillhnotes+zip`. É o primeiro, sem compressão e sem campo extra   |
| `manifest.json`                 | Formato, versão, identificação e a lista dos outros arquivos                        |
| `caderno.json`                  | O [Caderno v1](FORMATO-CADERNO.md), com o caminho da capa no lugar da imagem        |
| `conteudo.json`                 | No lugar do `caderno.json`, o [pacote v3](FORMATO-PDF.md) de um conteúdo avulso     |
| `imagens/<sha256>.png/jpg/webp` | Cada imagem uma vez só, sem nova compressão. O nome é a soma, nunca o nome original |

As entradas do ZIP têm a data fixa de 1/1/1980: o mesmo conteúdo gera os mesmos bytes, e a hora em que a pessoa salvou não vai no arquivo.

### Manifesto

```jsonc
{
  "formato": "shn",
  "versao": 1,
  "tipo": "caderno", // ou "conteudo"
  "id": "abc-123", // o mesmo do Caderno ou do pacote
  "versaoConteudo": 7, // só no Caderno
  "arquivos": [
    // todos, menos o mimetype e o próprio manifesto
    { "caminho": "caderno.json", "tamanho": 48210, "sha256": "9f2c…" },
  ],
}
```

Os nomes passam para o inglês no Prompt 32, com os dos outros formatos. Um campo que não está no contrato é recusado.

A soma acusa um arquivo estragado ou editado por fora. Ela não é uma assinatura: quem refizer o conteúdo e a soma cria um arquivo válido.

## Progresso

As marcas de cada item, as etapas e as datas ficam onde já estavam: no `conteudo.progresso` e em cada conteúdo do Caderno. Não há arquivo de progresso separado. O ponto em que a pessoa parou no meio de uma sessão continua só no [Marcador](FORMATO-PROGRESSO.md).

## Limites

| O que                                         | Limite | Motivo da recusa |
| --------------------------------------------- | ------ | ---------------- |
| Arquivo `.shn` e total depois de descompactar | 120 MB | `grande`         |
| Imagens                                       | 1.000  | `muitasImagens`  |
| Cada imagem                                   | 2 MB   | `imagemGrande`   |
| `caderno.json` ou `conteudo.json`             | 20 MB  | `textoGrande`    |
| `manifest.json`                               | 1 MB   | `manifesto`      |

Aumentar um limite é compatível. Diminuir recusaria arquivos já salvos.

Medição do código no Chromium (29/12/2026), com dados aleatórios. "CPU/4" reduz o processador, mas não imita a memória de um celular. Aparelhos reais ficam para o Prompt 30.

| Conteúdo                       | Arquivo | Salvar | Abrir | Salvar, CPU/4 | Abrir, CPU/4 | Pico de memória |
| ------------------------------ | ------- | ------ | ----- | ------------- | ------------ | --------------- |
| 19,5 MB de texto, sem imagens  | 9 MB    | 1,3 s  | 0,4 s | 5,8 s         | 1,9 s        | 386 MB          |
| 19 MB de texto e 50 de 2 MB    | 108 MB  | 2,1 s  | 1,0 s | 8,5 s         | 3,8 s        | 624 MB          |
| 20 MB de texto e 995 de 100 KB | 106 MB  | 2,0 s  | 0,9 s | 8,6 s         | 3,8 s        | 641 MB          |

A compactação do texto trava a página enquanto roda. Por isso o painel de download desenha "Preparando o arquivo…" antes de começar.

## Leitura e recusas

A ordem da leitura, sem devolver nada pela metade:

1. Tamanho do arquivo e `mimetype`, só pelos primeiros bytes.
2. A lista do ZIP, sem descompactar: nomes repetidos e tamanhos impossíveis.
3. O manifesto. A versão vem antes do resto, para uma versão mais nova pedir a atualização.
4. Caminhos, limites e a comparação da lista do ZIP com a do manifesto.
5. Só então a extração, com o tamanho e a soma de cada arquivo.
6. As imagens voltam ao lugar, e o Caderno ou o pacote passa pelo validador de sempre.

| Motivo          | Quando                                                                             |
| --------------- | ---------------------------------------------------------------------------------- |
| `outroArquivo`  | Não é ZIP, ou o `mimetype` falta, está comprimido, fora do começo ou diferente     |
| `versaoNova`    | `versao` acima da que o app conhece                                                |
| `manifesto`     | Manifesto ausente, inválido ou com campo desconhecido                              |
| `arquivoAMais`  | Arquivo que não está no manifesto ou não é previsto                                |
| `arquivoAMenos` | Arquivo do manifesto que não veio                                                  |
| `caminho`       | Caminho com `..`, absoluto, com `\` ou com letra de unidade                        |
| `tipoArquivo`   | Imagem que não é PNG, JPEG nem WebP, pela extensão                                 |
| `alterado`      | Tamanho, soma, `id` ou `versaoConteudo` diferente do manifesto                     |
| `imagemSemUso`  | Imagem que nada no Caderno usa: abrir a perderia no próximo salvamento             |
| `corrompido`    | ZIP cortado, nome repetido, tamanho falso, JSON inválido ou capa sem a imagem dela |

Um Caderno inválido usa as recusas do próprio Caderno (`NotebookError`). Toda recusa mostra a mensagem do motivo, nos 8 idiomas, e não muda o Caderno aberto.

## Campos reservados

Só o lugar está combinado. Nada disso é gravado, e o validador do Caderno v1 descarta campos que não conhece. O nome e as regras saem no prompt que usa cada um.

| Informação                                              | Prompt                                                   |
| ------------------------------------------------------- | -------------------------------------------------------- |
| Id estável de cada item estudável                       | A definir antes do 18b e até o 31                        |
| Imagem da palavra, com descrição, pista e resposta      | 16a                                                      |
| Respostas alternativas                                  | 18a                                                      |
| Dica de memória                                         | 18a                                                      |
| Resultados separados de significado e escrita           | 18a                                                      |
| Pares que a pessoa confunde                             | 18b                                                      |
| Unidade da revisão e estado de agendamento de cada item | A definir até o 31                                       |
| Posição da sessão ("Continuar de onde parei")           | Estudo avulso, antes do 28 (Decisão 119); Caderno, no 70 |

O id estável vem antes dos pares que a pessoa confunde, porque eles apontam para itens. Ficam fora os parâmetros do FSRS, as estatísticas calculadas e os dados de diagramas e mapas (Decisão 100l).

## Matriz de preservação

| Dado                                             | Volta do `.shn`                                                | Testes                |
| ------------------------------------------------ | -------------------------------------------------------------- | --------------------- |
| Todos os campos do Caderno v1                    | Iguais, inclusive a ordem                                      | `shn`                 |
| Marcas dos itens, etapas, datas e dias de estudo | Iguais                                                         | `shn`                 |
| Capa                                             | Os mesmos bytes e o mesmo tipo                                 | `shn`                 |
| Pacote do conteúdo avulso, com a Nota            | Igual                                                          | `shn`                 |
| Posição da sessão                                | Não vai: fica no Marcador                                      | Não se aplica         |
| Nome original das imagens                        | Não vai (Decisão 100a)                                         | `shn`, `shn-contract` |
| Campos que esta versão não conhece               | No manifesto, recusados. No Caderno, descartados, como no JSON | `shn-contract`        |
