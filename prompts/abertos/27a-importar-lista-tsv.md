# PROMPT 27a — Importar uma lista de palavras em TSV

- [ ] Feito

Segue o [contrato](../CONTRATO.md).

## Objetivo

Quem já tem uma lista de palavras numa planilha ou noutro programa traz tudo de uma vez, vendo antes o que vai entrar.

## Estado atual

O app exporta TSV para o Anki ([anki-export](../../docs/funcionalidades/anki-export.md)), mas não importa. Palavras entram digitadas, coladas ou tiradas de um texto. A comparação de palavras repetidas já existe (`js/study/notebook-repeated.js`).

## Pré-condições e dependências

Depende dos Prompts 4c e 18b. Demo aprovada da prévia. O contrato do arquivo aceito é aprovado no quadro antes do código.

## Decisões

Valem 33, 37, 54 e 100(f, j, p). Abertas, para o quadro, com um arquivo de exemplo por caso:

- as colunas aceitas, a ordem e o que fazer com coluna desconhecida;
- a linha de cabeçalho e o BOM;
- os limites medidos de linhas, de tamanho do campo e do arquivo;
- se os arquivos que o próprio app exporta para o Anki voltam por aqui.

## Escopo e exclusões

**Entra:** TSV em UTF-8, prévia, linhas recusadas, conflitos e cancelamento, para um estudo novo e para um conteúdo de Palavras de um Caderno aberto.

**Fica para depois:** CSV. **Fora:** HTML, fórmulas, imagens por endereço, arquivos do Anki (`.apkg`) e planilhas.

## Requisitos

- **Decidido (100j):** a prévia mostra o que entra, o que foi recusado, com a linha e o motivo, e quantos são. Nada entra antes da confirmação.
- **Decidido (100p):** a importação nunca substitui uma palavra sozinha. Cada conflito ou duplicata pede a escolha da pessoa na prévia, com uma ação para resolver todos os iguais.
- **Decidido (100p):** valores como `=2+2` são sempre texto. Marcação HTML aparece como texto, e endereços de imagem não são abertos.
- **Decidido:** arquivo que não é UTF-8 é recusado com a orientação de como salvar de novo.
- **Decidido:** a leitura é uma função pura, sem DOM.
- **Parar e perguntar:** campo novo em arquivo; biblioteca de leitura.

## Contratos e fluxos

- Cancelar em qualquer ponto deixa o estudo e o Caderno como estavam.
- Escolher outro arquivo durante a leitura descarta o resultado do primeiro.
- Arquivo vazio, só com cabeçalho ou com todas as linhas recusadas diz isso e não cria nada.
- Num Caderno, a importação conta como uma edição e gera a versão nova uma vez, no download.

## Privacidade e acessibilidade

O arquivo é lido no navegador e não é enviado. Prévia em tabela com cabeçalhos, resumo anunciado, conflitos resolvidos pelo teclado, tabela legível em 320 px, 8 idiomas com plural.

## Testes e aceite

- **Leitura:** com e sem cabeçalho, BOM, fim de linha de Windows e de Linux, linha com coluna a mais e a menos, campo vazio, tabulação no fim, limite exato e um acima, escrita não latina.
- **Segurança:** `=2+2`, `<script>` e um endereço de imagem ficam como texto, sem requisição de rede.
- **Conflitos:** igual no arquivo, igual no Caderno, mesmo termo com outro significado; cada escolha e a ação em grupo.
- **Ponta a ponta com axe:** importar com um conflito e uma linha recusada, cancelar, importar de novo e estudar.
- **Aceite:** a soma de importadas, recusadas e ignoradas é igual às linhas de dados do arquivo.

## Documentação

Página nova em `docs/funcionalidades/`, FUNCIONALIDADES, [study-words](../../docs/funcionalidades/study-words.md), ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo das Decisões 100(j) e [102](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): nenhuma linha some sem explicação e nenhuma palavra é trocada sem a escolha da pessoa.

## Encerramento

Branch `feat/import-tsv`; commit `feat: import a word list from TSV with preview`. Depois do merge, o Prompt 27b.
