# Verificar arquivo

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Arquivos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                       |
| Acesso   | Tela inicial, seção "Continuar", "Verificar arquivo"                                                                                                                                                                                                                                                                                             |
| Módulos  | [`ui/fileCheck.js`](../../js/ui/fileCheck.js) (botão e diálogo), [`services/file-check.js`](../../js/services/file-check.js) (leitura), [`study/file-check.js`](../../js/study/file-check.js) (o que o resultado mostra), [`ui/rebuildNotebook.js`](../../js/ui/rebuildNotebook.js) (confirmação do "Refazer o Caderno")                         |
| Testes   | [`file-check.test.js`](../../tests/file-check.test.js), [`file-check-screen.test.js`](../../tests/file-check-screen.test.js), [`e2e/file-check.spec.js`](../../e2e/file-check.spec.js)                                                                                                                                                           |
| Formatos | [`.shn`](../FORMATO-SHN.md), [Caderno](../FORMATO-CADERNO.md), [PDF](../FORMATO-PDF.md), [EPUB](../FORMATO-EPUB.md) e [progresso](../FORMATO-PROGRESSO.md)                                                                                                                                                                                       |
| Decisões | 97(f), 102(d) e 112                                                                                                                                                                                                                                                                                                                              |
| Origem   | [Prompt 4c (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md), parte 3 · [demo aprovada](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/shn-verificar-e-refazer-demo.png) |

## Objetivo

Saber o que há num arquivo do app, se ele está inteiro e o que dá para recuperar dele, antes de abrir.

## Fluxo normal

1. A pessoa escolhe um arquivo: `.shn`, JSON, PDF ou EPUB. O diálogo mostra "Conferindo o arquivo…".
2. O app lê o arquivo com os mesmos leitores e validadores da abertura e mostra o estado e as linhas do resultado.
3. O botão principal depende do arquivo: "Abrir Caderno", "Refazer o Caderno" ou "Verificar outro".

| Arquivo                                                     | O que o resultado diz                                                                             | Botão             |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------- |
| Caderno em `.shn`, ou PDF e EPUB completos já baixados      | Íntegro (a soma confere), versões do conteúdo e do formato, contagens e limites                   | Abrir Caderno     |
| Caderno em JSON                                             | Válido. O JSON não tem soma, e o app diz que não sabe se ele foi editado fora daqui               | Abrir Caderno     |
| PDF ou EPUB do Caderno, só para ler ou com a cópia quebrada | O que dá para refazer (conteúdos lidos e total, itens, notas e dias), a capa e o número de perdas | Refazer o Caderno |
| Conteúdo avulso ou Marcador                                 | O título e o lugar da tela inicial que abre o arquivo                                             | Verificar outro   |
| Arquivo de outra origem                                     | Não é do app; "Ler" abre o texto dele                                                             | Verificar outro   |
| Arquivo alterado, quebrado ou de outra versão               | Não abre, com o motivo                                                                            | Verificar outro   |

"Refazer o Caderno" mostra a lista exata das perdas e só abre depois da confirmação ([regras](notebook-recovery.md)).

## Alternativas e cancelamento

"Cancelar" ou Esc durante a leitura fecha o diálogo e descarta o resultado. "Fechar" não muda nada. Em todos os casos o foco volta para o botão da tela inicial.

## Regras e limites

- Conferir não abre nem muda nenhum Caderno da visita.
- Um arquivo por vez.
- O PDF e o EPUB só para ler são lidos por inteiro, para as contagens serem as do Caderno que volta. Um arquivo grande pode levar alguns segundos.
- O resultado lembra que o arquivo não abre na 4.0.0 e, no Caderno, que o ponto em que a pessoa parou fica só no Marcador.
- Um PDF que o app não sabe refazer (por exemplo, com a interface em japonês, chinês ou russo) aparece como "Só para ler", com o motivo.

## Erros

Uma falha da própria conferência, como uma biblioteca ou uma tabela de caracteres que não carregou, aparece como "Não foi possível conferir o arquivo", e não como defeito do arquivo.

## Privacidade

O arquivo é lido no navegador. Nada é enviado nem guardado.

## Acessibilidade e idiomas

O estado tem ícone e texto, além da cor. Quando a leitura termina, o foco vai para o resultado, que o leitor de tela lê. Textos nos 8 idiomas. Testado com axe, também em 320 px, no claro e no escuro.
