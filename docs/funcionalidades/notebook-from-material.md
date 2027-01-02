# Caderno a partir de um material

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                    |
| Acesso   | "Guardar no Caderno", no cartão "Guardar este estudo" das telas Textos, Frases e Palavras ("Criar Caderno" e "Adicionar ao caderno"); tela Revisar, num PDF ou EPUB avulso aberto ("Converter em Caderno")                                                                                                                                                                    |
| Módulos  | [`study/notebook-material.js`](../../js/study/notebook-material.js), [`services/uploaded-notebook.js`](../../js/services/uploaded-notebook.js), [`ui/studyOutputs.js`](../../js/ui/studyOutputs.js), [`ui/addToNotebook.js`](../../js/ui/addToNotebook.js), [`ui/notebookActions.js`](../../js/ui/notebookActions.js) e [`ui/notebookActions/`](../../js/ui/notebookActions/) |
| Testes   | [`material.test.js`](../../tests/material.test.js), [`notebook-create.test.js`](../../tests/notebook-create.test.js), [`add-to-notebook.test.js`](../../tests/add-to-notebook.test.js), [`shared-import.test.js`](../../tests/shared-import.test.js), [`e2e/notebook.spec.js`](../../e2e/notebook.spec.js), [`e2e/study-outputs.spec.js`](../../e2e/study-outputs.spec.js)    |
| Formatos | [FORMATO-CADERNO, "Criar, converter e incrementar"](../FORMATO-CADERNO.md#criar-converter-e-incrementar-p5)                                                                                                                                                                                                                                                                   |
| Decisões | 22 (idioma-base e variante), 11 (leve e completo), 97 e 102 (`.shn` e JSON), 34(b), 70 (nome do arquivo), 124(e) (Cadernos abertos no fim do estudo)                                                                                                                                                                                                                          |
| Origem   | [Prompt 12 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/12-criar-converter-e-incrementar-o-caderno.md)                                                                                                                                                                                                |

## Objetivo

Guardar num Caderno o material que a pessoa está estudando, com o progresso.

## Comportamento

- **Criar:** o material aberto para estudo, com todos os itens do estudo e o progresso, vira o primeiro conteúdo de um Caderno novo.
- **Converter:** um PDF ou EPUB de material avulso no formato atual (pacote v3) vira o primeiro conteúdo de um Caderno novo, com o progresso preservado.
- **Adicionar ao caderno:** a janela lista os Cadernos abertos, com o primeiro pronto já escolhido, e "Abrir outro caderno…", para o `.shn`, o JSON, o PDF ou o EPUB. O material entra como conteúdo novo no fim, com o progresso, a variante e os dados do conteúdo. O arquivo enviado não muda.
- **Caderno aberto:** no fim do estudo, o Caderno criado ou com o conteúdo novo fica em "Cadernos abertos" durante a visita, também se a pessoa fechar "Caderno pronto para baixar" sem baixar. Essa janela baixa a mesma versão do card; o `.shn`, o ZIP ou o JSON tiram a pendência dos dois. O aviso de progresso não guardado da tela de estudo sai quando o material entra no Caderno.
- **Diálogo de criar e converter:** na mesma ordem do [Criar Caderno](notebook-create.md) da tela inicial, com "Mais opções" (Decisão 124c).

## Regras e limites

- Um [Texto com tradução](content-create.md#texto-com-tradução) entra no Caderno com o mesmo tipo, já escolhido no diálogo.
- O Caderno guarda só o idioma-base (`en`, `pt`), escolhido ao criar e fixo depois. Cada conteúdo guarda a variante (`en-GB`, `pt-PT`). Só há seletor de variante quando a base tem mais de uma (inglês e português).
- Ao incrementar, um material de outro idioma-base é recusado ("Este material está em {material}; este Caderno é de {caderno}. Crie outro Caderno para ele.").
- Cada arquivo enviado é validado antes de qualquer alteração: o de outra versão do app é recusado com a mensagem de versão, e o que não é um Caderno também.
- Só um PDF ou EPUB avulso no formato atual pode virar Caderno ("Só um PDF ou EPUB de material avulso no formato atual do app pode virar um Caderno.").
- A Nota do material avulso, quando há, vira a Nota do conteúdo no Caderno.
- Limites do Caderno: 20 MB e 500 conteúdos.

## Erros e recuperação

As mensagens vêm de `NOTEBOOK_MESSAGES` ([`study/notebook-errors.js`](../../js/study/notebook-errors.js)), no idioma da interface. Nenhuma operação muda o material ou o Caderno recebidos: um erro não deixa nada pela metade.

- Desistir do seletor de arquivos mantém o diálogo aberto. Cancelar o diálogo não muda nenhum Caderno; o que foi aberto nele continua em "Cadernos abertos".
- Um Caderno sem os dados (leve ou com a cópia quebrada) aparece na lista pelo nome do arquivo, com "Escolher o .shn ou o JSON deste Caderno" e ["Refazer o Caderno"](notebook-recovery.md). Com duas cópias diferentes da mesma versão, o app pede para [comparar](notebook-conflicts.md) antes.
- Com mudanças por baixar, um arquivo mais novo do mesmo Caderno só entra na lista de arquivos dele. A janela avisa que o conteúdo vai para a versão aberta, a mais antiga.
- Ao sair do site com o Caderno por baixar, o navegador pergunta antes.

## Formatos

O conteúdo usa o mesmo pacote do PDF e do EPUB avulsos (`js/contracts/package.js`). A versão nova sai por [`newNotebookVersion`](../../js/study/lesson-review.js), uma vez por download ([Salvar meu Caderno](notebook-save.md)).

## Origem e evolução

Fases P5a, P5b e P5c do [PLANO-DE-MELHORIAS](../plans/PLANO-DE-MELHORIAS.md). Criar um Caderno do zero: [Criar Caderno](notebook-create.md). Conteúdo novo pelo editor: [Adicionar ao caderno](content-add-to-notebook.md).
