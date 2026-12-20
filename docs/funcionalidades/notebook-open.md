# Abrir Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Acesso   | Tela inicial, "Abrir Caderno" (vai para `#/revisar?area=cadernos`); tela Revisar, áreas PDF e EPUB                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Módulos  | [`study/open-notebooks.js`](../../js/study/open-notebooks.js), [`study/notebook-copy.js`](../../js/study/notebook-copy.js), [`study/notebook.js`](../../js/study/notebook.js), [`files/importer.js`](../../js/files/importer.js), [`ui/openNotebooks.js`](../../js/ui/openNotebooks.js) e [`ui/openNotebooks/`](../../js/ui/openNotebooks/), [`screens/ReviewScreen.js`](../../js/screens/ReviewScreen.js)                                                                                                                                  |
| Testes   | [`open-notebooks.test.js`](../../tests/open-notebooks.test.js), [`notebook.test.js`](../../tests/notebook.test.js), [`notebook-copy.test.js`](../../tests/notebook-copy.test.js), [`notebook-broken-copy.test.js`](../../tests/notebook-broken-copy.test.js), [`notebook-files-screen.test.js`](../../tests/notebook-files-screen.test.js), [`e2e/home.spec.js`](../../e2e/home.spec.js)                                                                                                                                                    |
| Formatos | [FORMATO-CADERNO, "Cópia embutida" e "Reabrir"](../FORMATO-CADERNO.md#cópia-embutida-p10)                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Decisões | 11 (JSON principal, leve e completo), 58 (vários Cadernos), 74 (tela inicial)                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Origem   | [Prompt 5 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/05-pdf-do-caderno-com-o-json-embutido.md), [Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/06-epub-do-caderno-com-o-json-embutido.md), [Prompt 10 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/10-arquivos-do-caderno-json-principal-caderno-leve.md) |

## Objetivo

Abrir um ou mais Cadernos para estudar, revisar, editar e baixar. O site não guarda lista de Cadernos: a pessoa escolhe o arquivo a cada visita.

## Fluxo normal

1. "Abrir Caderno" aceita o JSON, o PDF ou o EPUB, sem pedir o formato antes. Cada arquivo vai para o leitor do formato dele.
2. O Caderno aparece no card "Cadernos abertos" da tela Revisar, com o painel, o calendário, a lista de conteúdos, os avisos e o painel de download.
3. Vários Cadernos podem ficar abertos ao mesmo tempo.

## Alternativas

- **Caderno completo** (PDF ou EPUB com a cópia do JSON): abre sozinho.
- **Caderno leve:** fica "aguardando o JSON" até o JSON do mesmo `id` ser aberto, em qualquer ordem ("Este é um Caderno leve: ele depende do JSON.").
- **Vários arquivos do mesmo Caderno:** o card junta os arquivos e compara as versões (`versaoConteudo`), avisando qual é o mais recente. Mesma versão com dados diferentes: [Cópias do mesmo Caderno](notebook-conflicts.md).
- **Um arquivo com mais de um Caderno escolhível:** o diálogo "Escolha o Caderno" ([`ui/chooseNotebook.js`](../../js/ui/chooseNotebook.js)).

## Erros e recuperação

- Acima de 20 MB, JSON inválido, outro arquivo, outra versão do app ou Caderno corrompido: recusado com a mensagem de `NOTEBOOK_MESSAGES`.
- **Cópia quebrada** (o arquivo foi convertido ou editado fora do app): o app avisa e pede o JSON ou outro Caderno íntegro com o mesmo `id`. Quando os dois se encontram, o Caderno registra a quebra (`copiaQuebradaEm`), e o aviso se repete nos três downloads seguintes.
- Sem o JSON: [Refazer o JSON](notebook-recovery.md).

## Privacidade

O arquivo é lido no navegador. Nada é salvo no aparelho além do que a pessoa baixa.

## Acessibilidade e idiomas

As mensagens e o card estão nos 8 idiomas. O teste `e2e/home.spec.js` passa pelo teclado e pelo axe.

## Origem e evolução

Fase P10 e Prompts 11 e 21 (feitos). O calendário de revisões de todos os Cadernos abertos: [Prompt 4](../../prompts/abertos/04-calendario-de-revisoes.md).
