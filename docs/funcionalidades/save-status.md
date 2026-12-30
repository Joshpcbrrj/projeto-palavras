# Estado do salvamento

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Conteúdos

| Ficha    |                                                                                                                                                                                                                      |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                           |
| Acesso   | Editor geral, card "Cadernos abertos" e Gerenciar Caderno                                                                                                                                                            |
| Módulos  | [`study/save-status.js`](../../js/study/save-status.js), [`ui/saveStatus.js`](../../js/ui/saveStatus.js), `openNotebookSaveStatus` em [`study/open-notebooks.js`](../../js/study/open-notebooks.js)                  |
| Testes   | [`save-status.test.js`](../../tests/save-status.test.js), [`save-status-line.test.js`](../../tests/save-status-line.test.js), [`open-notebooks-save-status.test.js`](../../tests/open-notebooks-save-status.test.js) |
| Decisões | 87, 95 (achado 12.3)                                                                                                                                                                                                 |
| Origem   | [Estabilização 11](https://github.com/Joshpcbrrj/projeto-palavras/blob/4750b0261f7967bb3f5fdeb9d405e9926f3044ab/prompts/estabilizacao/feitos/11-indicadores.md)                                                      |

## Objetivo

Dizer com clareza o que já está num arquivo e o que existe só nesta página. Gerar um arquivo, pôr o conteúdo num Caderno aberto e guardar o Caderno são coisas diferentes.

## Estados

| Ícone | Frase                                     | Quando                                                                  |
| ----- | ----------------------------------------- | ----------------------------------------------------------------------- |
| ○     | Sem alterações para salvar                | Nada mudou desde que a página abriu ou desde o último arquivo           |
| ✎     | Alterações ainda não guardadas            | Há mudanças só nesta página                                             |
| ⏳    | Preparando o arquivo…                     | O arquivo está sendo gerado; o que mudar agora fica para o próximo      |
| ✓     | Arquivo gerado                            | O navegador recebeu o arquivo; confira na pasta se terminou de baixar   |
| 📓    | As mudanças estão só neste Caderno aberto | O conteúdo entrou no Caderno da visita, mas ainda não em nenhum arquivo |

## Regras

- O app nunca afirma que o aparelho gravou o arquivo: o navegador só recebeu o pedido de download.
- O PDF e o EPUB não quitam a pendência do Caderno: só o `.shn` (sozinho ou no ZIP) e o JSON. Com mudanças pendentes, a linha diz, depois de baixar o PDF ou o EPUB, que elas só ficam guardadas no `.shn` ou no JSON e pede "Salvar meu Caderno".
- No card, o selo "Editado nesta visita" acompanha a pendência até o `.shn` ou o JSON ser baixado.
- No painel do Caderno, "Preparando o arquivo…" avisa que um Caderno grande pode levar alguns segundos. A linha aparece antes de a geração começar.

## Acessibilidade e idiomas

A linha usa `role="status"`, que existe desde o desenho da tela: o leitor de tela anuncia cada troca sem tirar o foco. Ela só redesenha quando o estado muda, para não repetir o anúncio a cada tecla. Cada estado tem ícone e frase; a cor só reforça. Textos nos 8 idiomas.
