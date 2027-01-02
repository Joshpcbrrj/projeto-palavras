# Salvar meu Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Acesso   | Painel "Baixar arquivos do Caderno": no card "Cadernos abertos" (recolhido), na versão nova de criar, converter, acrescentar e editar (aberto) e no topo do Gerenciar, com os outros formatos recolhidos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Módulos  | [`services/notebook-files.js`](../../js/services/notebook-files.js), [`ui/notebookDownload.js`](../../js/ui/notebookDownload.js), [`study/notebook-file-types.js`](../../js/study/notebook-file-types.js), [`study/export-summary.js`](../../js/study/export-summary.js), [`files/shn.js`](../../js/files/shn.js), [`study/notebook-name.js`](../../js/study/notebook-name.js), [`study/notebook-copy.js`](../../js/study/notebook-copy.js), [`study/lesson-review.js`](../../js/study/lesson-review.js) (`newNotebookVersion`), [`files/compression.js`](../../js/files/compression.js)                                                                                                                                                                                 |
| Testes   | [`notebook-files.test.js`](../../tests/notebook-files.test.js), [`notebook-pdf.test.js`](../../tests/notebook-pdf.test.js), [`notebook-epub.test.js`](../../tests/notebook-epub.test.js), [`notebook-download-panel.test.js`](../../tests/notebook-download-panel.test.js), [`notebook-name.test.js`](../../tests/notebook-name.test.js), [`notebook-name-screen.test.js`](../../tests/notebook-name-screen.test.js), [`notebook-copy.test.js`](../../tests/notebook-copy.test.js), [`notebook-file-types.test.js`](../../tests/notebook-file-types.test.js), [`export-summary.test.js`](../../tests/export-summary.test.js), [`shn.test.js`](../../tests/shn.test.js), [`e2e/notebook.spec.js`](../../e2e/notebook.spec.js), [`e2e/shn.spec.js`](../../e2e/shn.spec.js) |
| Formatos | [FORMATO-CADERNO, "Download e avisos", "O nome dos arquivos" e "Cópia embutida"](../FORMATO-CADERNO.md#download-e-avisos-p10-prompt-21-feito), [FORMATO-SHN](../FORMATO-SHN.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Decisões | 11 (o PDF e o EPUB sem os dados), 97, 102 e 110 (`.shn` e JSON convivem; sem completos), 34(b) (painel simples), 70 (nome do arquivo), 62 (versão nova uma vez por download)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Origem   | [Prompt 10 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/10-arquivos-do-caderno-json-principal-caderno-leve.md), [Prompt 21 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/228dbd383d81c3d8b78ec89a823c52bd27e61f43/prompts/feitos/21-salvar-meu-caderno-download-simplificado.md), [E10](https://github.com/Joshpcbrrj/projeto-palavras/blob/4d5a3ae81b1346be2ac942c77da57bf1438472ab/prompts/feitos/E10-nome-do-caderno-e-dos-arquivos.md)                                                                                                                                                                                                                                        |

## Objetivo

Guardar o Caderno: o site não guarda nada, e o Caderno só existe nos arquivos que a pessoa baixa.

## Comportamento

| No painel                     | Botão                       | Arquivo                                           |
| ----------------------------- | --------------------------- | ------------------------------------------------- |
| Ação principal                | "Salvar meu Caderno (.shn)" | O `.shn`, com os textos, as imagens e o progresso |
| Logo abaixo                   | "Salvar em JSON"            | O JSON, com os mesmos dados; de imagem, só a capa |
| "Versão para ler ou imprimir" | "Baixar PDF", "Baixar EPUB" | PDF ou EPUB, sem a cópia dos dados                |
| Abaixo da versão para ler     | "Baixar tudo (ZIP)"         | O `.shn`, o PDF e o EPUB, sem o JSON              |
| "O que vai em cada arquivo"   | —                           | O resumo deste Caderno, sem download              |

- **"O que vai em cada arquivo"** começa recolhido. A tabela compara o `.shn`, o JSON e o PDF e o EPUB: os textos, as notas e as imagens (estas duas com a quantidade), o progresso e se o arquivo reabre como Caderno. No Gerenciar, ela se atualiza a cada alteração.
- A capa é a única imagem do Caderno hoje, e o JSON a guarda: nada se perde nele.
- O ponto em que a pessoa parou no estudo não vai em nenhum desses arquivos: para isso, há o [Marcador](bookmark.md).
- Todos os arquivos do mesmo download têm o mesmo nome-base. Caderno aberto de um arquivo: o nome desse arquivo, sem a extensão e sem o sufixo de cópia " (1)". Caderno novo ou renomeado: `caderno_<título>`, sem data.
- A versão nova (`versaoConteudo` + 1) é gerada uma vez por download, a partir da versão do arquivo enviado. Num Caderno aberto, depois de baixar o `.shn`, o ZIP ou o JSON, a base passa a ser a versão baixada: a mudança seguinte sai com o número seguinte, e baixar de novo sem mudar nada repete a versão. Um Caderno criado no app e ainda não baixado sai na versão 1.

## Erros e recuperação

- Se o PDF ou o EPUB falhar, os outros arquivos continuam disponíveis, e o erro aparece. O ZIP sai com o que deu certo (o `.shn` sempre vai) e diz o que faltou.
- Uma falha no próprio `.shn`, como passar de um dos [limites](../FORMATO-SHN.md), recusa o `.shn` e o ZIP, com o motivo. Nada é baixado.
- O JSON acima de 20 MB é recusado.
- A capa corrompida sai como a capa padrão, com aviso. Ela nunca impede o arquivo.
- O app só sabe que o navegador recebeu o pedido de download. A linha de estado diz "Caderno gerado" (no PDF e no EPUB, "Arquivo gerado") e pede para conferir a pasta ([Estado do salvamento](save-status.md)).

## Regras

- O PDF e o EPUB não guardam as mudanças da visita para o app: só o `.shn` (sozinho ou no ZIP) e o JSON guardam. A regra é uma só, `keepsNotebookFile`, para o card e o Gerenciar.
- O PDF e o EPUB levam só a identificação do Caderno. Desde a 3.56.0, o app não gera mais os completos, com a cópia dos dados; os já baixados [abrem](notebook-open.md) até a 4.0.0.
- Nada da versão 3 abre na 4.0.0, nem o `.shn` (Decisão 97).
- O lembrete do `.shn` como arquivo principal só aparece quando há Caderno. Materiais avulsos não o mostram.

## Privacidade

Tudo é gerado no navegador. A capa só aceita imagem embutida, então a geração nunca busca nada em outro site.

## Formatos

PDF e EPUB saem da mesma montagem (`study/notebook-content.js`) e andam juntos. O EPUB é validado pelo `npm run epubcheck`.

## Evolução

O `.shn` veio no [Prompt 4c (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md). Para conferir um arquivo já salvo: [Verificar arquivo](file-check.md). Para voltar de um PDF ou EPUB ao `.shn`: [Refazer o Caderno](notebook-recovery.md). Ver a [Decisão 97](../../DECISOES.md) e a [questão 13](../../prompts/decisoes/13-formato-shn.md).
