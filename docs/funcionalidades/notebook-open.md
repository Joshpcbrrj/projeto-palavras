# Abrir Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Acesso   | Tela inicial, "Abrir Caderno" (vai para `#/revisar?area=cadernos`); "Abrir outro arquivo", na própria tela (`#/revisar`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Módulos  | [`study/open-notebooks.js`](../../js/study/open-notebooks.js), [`study/notebook-copy.js`](../../js/study/notebook-copy.js), [`study/notebook.js`](../../js/study/notebook.js), [`study/notebook-file-types.js`](../../js/study/notebook-file-types.js), [`files/importer.js`](../../js/files/importer.js), [`files/shn-importer.js`](../../js/files/shn-importer.js), [`ui/openNotebooks.js`](../../js/ui/openNotebooks.js) e [`ui/openNotebooks/`](../../js/ui/openNotebooks/), [`screens/ReviewScreen.js`](../../js/screens/ReviewScreen.js), [`ui/backLink.js`](../../js/ui/backLink.js)                                                                                                |
| Testes   | [`open-notebooks.test.js`](../../tests/open-notebooks.test.js), [`notebook.test.js`](../../tests/notebook.test.js), [`notebook-copy.test.js`](../../tests/notebook-copy.test.js), [`notebook-broken-copy.test.js`](../../tests/notebook-broken-copy.test.js), [`notebook-files-screen.test.js`](../../tests/notebook-files-screen.test.js), [`shn-open.test.js`](../../tests/shn-open.test.js), [`review-screen-areas.test.js`](../../tests/review-screen-areas.test.js), [`back-link.test.js`](../../tests/back-link.test.js), [`e2e/open-notebooks.spec.js`](../../e2e/open-notebooks.spec.js), [`e2e/home.spec.js`](../../e2e/home.spec.js), [`e2e/shn.spec.js`](../../e2e/shn.spec.js) |
| Formatos | [FORMATO-CADERNO, "Cópia embutida" e "Reabrir"](../FORMATO-CADERNO.md#cópia-embutida-p10), [FORMATO-SHN](../FORMATO-SHN.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Decisões | 11 (leve e completo), 110 (o completo só é lido), 97 e 102 (`.shn` e JSON convivem), 58 (vários Cadernos), 74 (tela inicial), 124a (organização da tela)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Origem   | [Prompt 5 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/05-pdf-do-caderno-com-o-json-embutido.md), [Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/06-epub-do-caderno-com-o-json-embutido.md), [Prompt 10 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/10-arquivos-do-caderno-json-principal-caderno-leve.md)                                                                                                                                                |

## Objetivo

Abrir um ou mais Cadernos para estudar, revisar, editar e baixar. O site não guarda lista de Cadernos: a pessoa escolhe o arquivo a cada visita.

## Fluxo normal

1. "Abrir Caderno" aceita o `.shn`, o JSON, o PDF ou o EPUB, sem pedir o formato antes. Cada arquivo vai para o leitor do formato dele.
2. A tela vira "Cadernos abertos (N)", com um cartão por Caderno.
3. Vários Cadernos podem ficar abertos ao mesmo tempo. "Limpar cadernos" fecha todos, e o foco vai à área de abrir arquivo. "Limpar lista", dos arquivos avulsos, faz o mesmo.

## Organização da tela

A tela de `#/revisar` muda conforme o que está aberto:

- **Com um Caderno:** o título é "Cadernos abertos (N)". Cada cartão vem nesta ordem: o nome, a situação da revisão com "Revisar atrasadas e de hoje" em destaque e "Calendário de revisões" ao lado, o calendário de estudo recolhido, "Conteúdos", "Editar" (Novo conteúdo, Editar Caderno e Notas), os avisos e "Baixar". Depois dos Cadernos vêm os arquivos avulsos abertos e, no fim, "Abrir outro arquivo".
- **Tipos que o Caderno recebe:** cada cartão diz "Este Caderno recebe:", com os tipos aceitos e quantos conteúdos há de cada um ([Tipos](notebook-types.md)).
- **Sem Caderno:** o título é "Abrir arquivo", com a área de arquivos no topo e os [arquivos avulsos](material-reopen.md) logo abaixo.
- **Uma área só para todos os formatos.** O app reconhece cada arquivo.
- **Volta:** "Voltar ao início" fica no topo e devolve o foco à ação da tela inicial que abriu esta tela. O [Calendário de revisões](review-calendar.md) e a [Fila do dia](daily-queue.md) abertos daqui voltam para cá, com o foco no botão usado.
- **Endereços:** `?area=cadernos`, `cadernos-pdf` e `cadernos-epub` levam aos Cadernos abertos ou, sem nenhum, à área de arquivos, com o pedido para abrir um. `?area=pdf` e `?area=epub` levam à área de arquivos.

## Alternativas

- **Caderno completo** (PDF ou EPUB com a cópia do JSON, gerado até a 3.55.0): abre sozinho até a 4.0.0. O app sugere salvar o `.shn`.
- **Caderno leve:** fica "Aguardando o Caderno" até o `.shn` ou o JSON do mesmo `id` ser aberto, em qualquer ordem ("Este arquivo é só para ler. Para revisar, abra também o .shn ou o JSON deste Caderno.").
- **Onde o `.shn` abre:** em todo lugar que abre o JSON do Caderno: "Abrir Caderno", "Editar Caderno", a área de arquivos de `#/revisar`, "Adicionar ao caderno" [do editor](content-add-to-notebook.md) e [do fim do estudo](notebook-from-material.md) e o [Gerenciar](notebook-manage.md).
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

As mensagens e o card estão nos 8 idiomas. Os testes `e2e/home.spec.js` e `e2e/open-notebooks.spec.js` passam pelo teclado e pelo axe, no claro e no escuro. Em 320 px de largura, nada passa da tela.

## Origem e evolução

Fase P10 e Prompts 11 e 21 (feitos). O `.shn` entrou no [Prompt 4c (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md). A organização da tela veio na parte 1 do código do [Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3c9e110d86b357d1ab6d957c663b2fdf65bc3603/prompts/abertos/06-subtelas-da-tela-inicial.md). O que revisar em cada dia: [Calendário de revisões](review-calendar.md).
