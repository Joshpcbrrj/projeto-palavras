# Cópias do mesmo Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                          |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                               |
| Acesso   | Card "Cadernos abertos", quando dois arquivos têm o mesmo `id`                                                                                                                                                                                                                                           |
| Módulos  | [`study/notebook-conflicts.js`](../../js/study/notebook-conflicts.js), [`study/open-notebooks.js`](../../js/study/open-notebooks.js), [`study/internal-links.js`](../../js/study/internal-links.js) (`remapLinks`), [`ui/openNotebooks/conflict.js`](../../js/ui/openNotebooks/conflict.js)              |
| Testes   | [`notebook-conflicts.test.js`](../../tests/notebook-conflicts.test.js), [`notebook-conflicts-screen.test.js`](../../tests/notebook-conflicts-screen.test.js), [`open-notebooks-conflicts.test.js`](../../tests/open-notebooks-conflicts.test.js), [`e2e/conflicts.spec.js`](../../e2e/conflicts.spec.js) |
| Formatos | [FORMATO-CADERNO, "Cópias do mesmo Caderno"](../FORMATO-CADERNO.md#cópias-do-mesmo-caderno-estabilização-09-3470) (o formato não muda)                                                                                                                                                                   |
| Decisões | 88                                                                                                                                                                                                                                                                                                       |
| Origem   | [Estabilização 09](https://github.com/Joshpcbrrj/projeto-palavras/blob/9e20b5c78e095d889a1ca5d9c26973bdaae8ff82/prompts/estabilizacao/feitos/09-conflitos-de-cadernos.md)                                                                                                                                |

## Objetivo

Quando a pessoa estuda em dois lugares, as cópias divergem. O app compara e ajuda a escolher, sem misturar nada em silêncio.

## Quando aparece

- **Mesma versão, dados diferentes:** o card mostra as cópias A (a primeira aberta) e B, pela letra e pelo nome do arquivo, e fica bloqueado: revisar, editar, acrescentar e baixar esperam a escolha. Saídas: "Comparar e escolher", "Continuar só com A" e "Continuar só com B" (com confirmação se a cópia descartada tem mudanças pendentes).
- **Versões diferentes:** sem bloqueio. O aviso de versões ganha "Comparar com" para cada outro arquivo com os dados.
- Dados iguais (mesmo com as chaves em outra ordem) não abrem conflito.

## Fluxo normal

1. A comparação mostra, lado a lado, os campos do Caderno, cada conteúdo (título, texto, metadados, etiquetas, campos, traduções, Nota, revisão e outros campos), as notas e o que só existe numa cópia.
2. A pessoa escolhe por diferença. A base é a cópia de versão maior (no empate, A). O que só existe numa cópia começa incluído.
3. O resumo mostra quantos conteúdos vêm de cada cópia, os mantidos em dobro, os dias de estudo, a versão que vai sair e os links que vão quebrar.
4. "Aplicar" troca o Caderno do card pelo resultado, com o selo "Cópias combinadas, ainda não baixado" até o download.

## Alternativas e cancelamento

"Voltar" e "Cancelar" funcionam nas duas fases sem mudar nada. "Manter as duas cópias deste conteúdo" (e "Manter as duas" nas notas) acrescenta a de B logo depois, com `id` novo.

## Regras

- A revisão e as traduções acompanham a cópia do texto escolhido: não há combinação parcial de progresso.
- Os dias de estudo são a união; a última revisão, a mais recente; a data de criação, a mais antiga.
- Os links internos das notas e da Nota de cada conteúdo de B passam para os ids novos.
- O resultado é validado e sai com a maior versão + 1 no primeiro download.
- O Gerenciar e o "Adicionar ao caderno" (do editor e do fim do estudo) recusam o Caderno em conflito, com a mesma orientação.

## Privacidade

Tudo fica em memória até o download.

## Acessibilidade e idiomas

Botões de rádio e caixas com rótulo, navegáveis pelo teclado. Cada grupo diz o que está sendo escolhido, e as cópias são identificadas pela letra e pelo nome, não pela cor. Depois de combinar ou de ficar com uma cópia, o foco vai para "Editar Caderno" do mesmo Caderno.

## Evolução

A comparação linha a linha do texto e das notas: [comparação por linhas](../../prompts/estabilizacao/abertos/comparacao-por-linhas.md), depois do Prompt 10.
