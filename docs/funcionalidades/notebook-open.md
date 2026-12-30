# Abrir Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Acesso   | Tela inicial, "Abrir Caderno" (vai para `#/revisar?area=cadernos`); tela Revisar, áreas PDF e EPUB                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Módulos  | [`study/open-notebooks.js`](../../js/study/open-notebooks.js), [`study/notebook-copy.js`](../../js/study/notebook-copy.js), [`study/notebook.js`](../../js/study/notebook.js), [`study/notebook-file-types.js`](../../js/study/notebook-file-types.js), [`files/importer.js`](../../js/files/importer.js), [`files/shn-importer.js`](../../js/files/shn-importer.js), [`ui/openNotebooks.js`](../../js/ui/openNotebooks.js) e [`ui/openNotebooks/`](../../js/ui/openNotebooks/), [`screens/ReviewScreen.js`](../../js/screens/ReviewScreen.js) |
| Testes   | [`open-notebooks.test.js`](../../tests/open-notebooks.test.js), [`notebook.test.js`](../../tests/notebook.test.js), [`notebook-copy.test.js`](../../tests/notebook-copy.test.js), [`notebook-broken-copy.test.js`](../../tests/notebook-broken-copy.test.js), [`notebook-files-screen.test.js`](../../tests/notebook-files-screen.test.js), [`shn-open.test.js`](../../tests/shn-open.test.js), [`e2e/home.spec.js`](../../e2e/home.spec.js), [`e2e/shn.spec.js`](../../e2e/shn.spec.js)                                                       |
| Formatos | [FORMATO-CADERNO, "Cópia embutida" e "Reabrir"](../FORMATO-CADERNO.md#cópia-embutida-p10), [FORMATO-SHN](../FORMATO-SHN.md)                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Decisões | 11 (leve e completo), 110 (o completo só é lido), 97 e 102 (`.shn` e JSON convivem), 58 (vários Cadernos), 74 (tela inicial)                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Origem   | [Prompt 5 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/05-pdf-do-caderno-com-o-json-embutido.md), [Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/06-epub-do-caderno-com-o-json-embutido.md), [Prompt 10 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/10-arquivos-do-caderno-json-principal-caderno-leve.md)    |

## Objetivo

Abrir um ou mais Cadernos para estudar, revisar, editar e baixar. O site não guarda lista de Cadernos: a pessoa escolhe o arquivo a cada visita.

## Fluxo normal

1. "Abrir Caderno" aceita o `.shn`, o JSON, o PDF ou o EPUB, sem pedir o formato antes. Cada arquivo vai para o leitor do formato dele.
2. O Caderno aparece no card "Cadernos abertos" da tela Revisar, com o painel, o calendário, a lista de conteúdos, os avisos e o painel de download.
3. Vários Cadernos podem ficar abertos ao mesmo tempo.

## Alternativas

- **Caderno completo** (PDF ou EPUB com a cópia do JSON, gerado até a 3.55.0): abre sozinho até a 4.0.0. O app sugere salvar o `.shn`.
- **Caderno leve:** fica "Aguardando o Caderno" até o `.shn` ou o JSON do mesmo `id` ser aberto, em qualquer ordem ("Este arquivo é só para ler. Para revisar, abra também o .shn ou o JSON deste Caderno.").
- **Onde o `.shn` abre:** em todo lugar que abre o JSON do Caderno: "Abrir Caderno", "Editar Caderno", a área de PDF da tela Revisar, [Adicionar ao caderno](content-add-to-notebook.md), [Incrementar ao Caderno](notebook-from-material.md) e os dois [Gerenciar](notebook-manage.md).
- **`.shn` com outro nome:** alguns seletores do celular trocam o nome do arquivo. O app reconhece o `.shn` pela extensão, pelo tipo ou pelos primeiros bytes.
- **Vários arquivos do mesmo Caderno:** o card junta os arquivos e compara as versões (`versaoConteudo`), avisando qual é o mais recente. Mesma versão com dados diferentes: [Cópias do mesmo Caderno](notebook-conflicts.md).
- **Um arquivo com mais de um Caderno escolhível:** o diálogo "Escolha o Caderno" ([`ui/chooseNotebook.js`](../../js/ui/chooseNotebook.js)).

## Erros e recuperação

- JSON acima de 20 MB ou inválido, outro arquivo, outra versão do app ou Caderno corrompido: recusado com a mensagem de `NOTEBOOK_MESSAGES`.
- **`.shn` recusado** (alterado fora do app, incompleto, de uma versão mais nova ou acima de um [limite](../FORMATO-SHN.md)): o app diz o motivo (`SHN_MESSAGES`), não abre nada pela metade e não muda os Cadernos abertos. Acima de 120 MB, a recusa vem antes de ler o arquivo.
- **Cópia quebrada** (o arquivo foi convertido ou editado fora do app): o app avisa e pede o `.shn`, o JSON ou outro Caderno íntegro com o mesmo `id`. Quando os dois se encontram, o Caderno registra a quebra (`copiaQuebradaEm`), e o aviso se repete nos três downloads seguintes.
- Sem o `.shn` nem o JSON: [Refazer o Caderno](notebook-recovery.md).
- Para saber o que há num arquivo antes de abrir: [Verificar arquivo](file-check.md).

## Privacidade

O arquivo é lido no navegador. Nada é salvo no aparelho além do que a pessoa baixa.

## Acessibilidade e idiomas

As mensagens e o card estão nos 8 idiomas. O teste `e2e/home.spec.js` passa pelo teclado e pelo axe.

## Origem e evolução

Fase P10 e Prompts 11 e 21 (feitos). O `.shn` entrou no [Prompt 4c (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md). O que revisar em cada dia: [Calendário de revisões](review-calendar.md).
