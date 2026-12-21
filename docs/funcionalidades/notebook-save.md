# Salvar meu Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Acesso   | Painel "Baixar arquivos do Caderno": no card "Cadernos abertos" (recolhido), na versão nova de criar, converter, acrescentar e editar (aberto) e no Gerenciar                                                                                                                                                                                                                                                                                                                                                                            |
| Módulos  | [`services/notebook-files.js`](../../js/services/notebook-files.js), [`ui/notebookDownload.js`](../../js/ui/notebookDownload.js), [`study/notebook-name.js`](../../js/study/notebook-name.js), [`study/notebook-copy.js`](../../js/study/notebook-copy.js), [`study/lesson-review.js`](../../js/study/lesson-review.js) (`newNotebookVersion`), [`files/compression.js`](../../js/files/compression.js)                                                                                                                                  |
| Testes   | [`notebook-files.test.js`](../../tests/notebook-files.test.js), [`notebook-pdf.test.js`](../../tests/notebook-pdf.test.js), [`notebook-epub.test.js`](../../tests/notebook-epub.test.js), [`notebook-download-panel.test.js`](../../tests/notebook-download-panel.test.js), [`notebook-name.test.js`](../../tests/notebook-name.test.js), [`notebook-name-screen.test.js`](../../tests/notebook-name-screen.test.js), [`notebook-copy.test.js`](../../tests/notebook-copy.test.js), [`e2e/notebook.spec.js`](../../e2e/notebook.spec.js) |
| Formatos | [FORMATO-CADERNO, "Download e avisos", "O nome dos arquivos" e "Cópia embutida"](../FORMATO-CADERNO.md#download-e-avisos-p10-prompt-21-feito)                                                                                                                                                                                                                                                                                                                                                                                            |
| Decisões | 11 (JSON principal; leve e completo), 34(b) (painel simples), 70 (nome do arquivo), 62 (versão nova uma vez por download)                                                                                                                                                                                                                                                                                                                                                                                                                |
| Origem   | [Prompt 10 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/10-arquivos-do-caderno-json-principal-caderno-leve.md), [Prompt 21 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/228dbd383d81c3d8b78ec89a823c52bd27e61f43/prompts/feitos/21-salvar-meu-caderno-download-simplificado.md), [E10](https://github.com/Joshpcbrrj/projeto-palavras/blob/4d5a3ae81b1346be2ac942c77da57bf1438472ab/prompts/feitos/E10-nome-do-caderno-e-dos-arquivos.md)        |

## Objetivo

Guardar o Caderno: o site não guarda nada, e o Caderno só existe nos arquivos que a pessoa baixa.

## Comportamento

| No painel                     | Botão                           | Arquivo                                 |
| ----------------------------- | ------------------------------- | --------------------------------------- |
| Ação principal                | "Salvar meu Caderno"            | O JSON, com todos os dados              |
| "Versão para ler ou imprimir" | "Baixar PDF", "Baixar EPUB"     | PDF ou EPUB leve, sem a cópia dos dados |
| "Mais opções", completo       | "PDF completo", "EPUB completo" | PDF ou EPUB com a cópia do JSON         |
| "Mais opções"                 | "Baixar tudo (ZIP)"             | O JSON e os dois leves                  |

- Todos os arquivos do mesmo download têm o mesmo nome-base. Caderno aberto de um arquivo: o nome desse arquivo, sem a extensão e sem o sufixo de cópia " (1)". Caderno novo ou renomeado: `caderno_<título>`, sem data.
- A versão nova (`versaoConteudo` + 1) é gerada uma vez por download, a partir da versão do arquivo enviado. Um Caderno criado no app e ainda não baixado sai na versão 1.

## Erros e recuperação

- Se o PDF ou o EPUB falhar, o JSON e o outro formato continuam disponíveis, e o erro aparece. O ZIP sai com o que deu certo (o JSON sempre vai) e diz o que faltou.
- Uma falha no próprio JSON (acima de 20 MB) recusa o JSON e o ZIP.
- A capa corrompida sai como a capa padrão, com aviso. Ela nunca impede o arquivo.
- O app só sabe que o navegador recebeu o pedido de download. A linha de estado diz "Arquivo gerado" e pede para conferir a pasta ([Estado do salvamento](save-status.md)).

## Regras

- O PDF e o EPUB não guardam as mudanças da visita para o app: só o JSON, sozinho ou no ZIP, guarda.
- A cópia embutida do completo é compactada e tem soma de verificação. Editar ou converter o arquivo fora do app quebra a cópia.
- Avisos (lembrete do JSON principal, aviso do completo) só aparecem quando há Caderno. Materiais avulsos não mostram nenhum.

## Privacidade

Tudo é gerado no navegador. A capa só aceita imagem embutida, então a geração nunca busca nada em outro site.

## Formatos

PDF e EPUB saem da mesma montagem (`study/notebook-content.js`) e andam juntos. O EPUB é validado pelo `npm run epubcheck`.

## Evolução

Arquivo `.shn` com o progresso dentro, num prompt próprio antes do Prompt 5, escrito no ciclo 05 depois do Prompt 3; Caderno com imagens não sai em JSON, e o PDF e o EPUB passam a levar só o conteúdo ([Decisão 97](../../DECISOES.md), [questão 13](../../prompts/decisoes/13-formato-shn.md)).
