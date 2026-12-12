# PROMPT E10 — Nome do Caderno e dos arquivos: o nome do arquivo aberto e o "Renomear"

- [x] Feito

```txt
Escopo: o arquivo baixado depois de revisar ou gerenciar sai com o nome do arquivo aberto; o Caderno novo, ou renomeado no app, sai como `caderno_<título>`, sem data nem hora; o botão "Renomear" no card "Cadernos abertos" da tela Revisar e no Gerenciar Caderno (PDF e EPUB). Fica para depois: escolher o nome do arquivo à mão (o navegador já pergunta onde salvar, quando a pessoa configura assim), a biblioteca de Cadernos (Decisão 58), o visual definitivo (Prompt 43) e os nomes do rebrand (Prompt 46).

Contexto: Projeto SkillHNotes, etapa E10 da série E (Decisão 48), num PR logo depois da E03 (1/2) e antes da E03 (2/2), a pedido do dono do projeto. Decisão 70 (nome do arquivo e "Renomear"), que completa a Decisão 44 (vários Cadernos, com o nome que a pessoa escolher; `renameNotebook` existe desde o Prompt 24, mas nunca chegou a uma tela); Decisão 34(b) e Prompt 21 ("Salvar meu Caderno"); Decisão 68 (d): a lógica nova vai para módulos puros de js/study/, e as telas só montam e ligam. Ler o relatório do PR da E03 (1/2).
Origem: pedido do dono do projeto durante a E03 (1/2) (11/12/2026): a pessoa nomeia o Caderno, cada download depois da revisão vem com o mesmo nome, e o nome pode ser editado ao revisar.

Tarefa: Fazer o arquivo baixado manter o nome que a pessoa já usa e permitir trocar o título do Caderno nas telas, sem mudar o formato do Caderno.

## 1. Pré-condições
- A E03 (1/2) está mesclada na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).

## 2. Levantamento antes de editar
- `notebookBaseName` (js/study/notebook-content.js) e quem o usa: js/services/notebook-files.js (JSON, PDF, EPUB e ZIP), js/pdf/notebook.js e js/epub/notebook.js (`fileName`).
- Onde o nome do arquivo enviado se perde hoje: a leitura do Caderno na tela Revisar (js/study/open-notebooks.js, js/ui/openNotebooks.js), no Gerenciar (js/screens/ManageNotebookScreen.js) e no incremento (js/services/uploaded-notebook.js). O nome do arquivo é dado da sessão da tela, nunca do JSON.
- `renameNotebook` (js/study/notebook-manage.js), `validateMetadata` (título até 200 caracteres), `newNotebookVersion` (js/study/lesson-review.js) e o painel de download (Prompt 21).
- js/ui/dialog.js (`openDialog`) e e2e/notebook.spec.js.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. Nome do arquivo (Decisão 70a e b)
- Função pura em js/study/ (por exemplo `downloadBaseName(notebook, { openedName, renamed })`): com o nome do arquivo aberto e sem renomear, o nome dele sem a extensão (e sem o sufixo que o navegador acrescenta a cópias, como " (1)", se o levantamento mostrar que vale tirar: propor no plano); sem nome aberto (Caderno novo) ou depois de renomear, `caderno_<título>`, com o mesmo saneamento de hoje e sem data nem hora.
- O nome-base vale para os quatro formatos (JSON, PDF, EPUB, ZIP) do mesmo download, como hoje.
- Abrir o PDF ou o EPUB junto com o JSON: vale o nome do JSON, que é o arquivo principal (Decisão 11).
- Nome aberto com caracteres que o sistema recusa ou vazio depois do saneamento: cair em `caderno_<título>`.
- Os materiais avulsos (PDF, EPUB e MP3 fora do Caderno) não mudam.

## 4. "Renomear" (Decisão 70c)
- Botão "Renomear" no card de cada Caderno aberto na tela Revisar e no Gerenciar (PDF e EPUB), que abre um diálogo por `openDialog` com o título atual, a validação de hoje e a mensagem de erro do validador.
- Renomear não conta como dia de estudo, marca o Caderno como editado e a versão nova sai uma vez por download (`newNotebookVersion`); no Gerenciar, entra na lista de alterações e no "Desfazer".
- Depois de renomear, o próximo download sai como `caderno_<título novo>` (3).

## 5. Estilo e acessibilidade
- Estilos com os tokens de css/base.css; o visual definitivo é do Prompt 43. Acessível pelo teclado, com rótulo e o foco de volta no botão ao fechar.

## 6. Textos nos 8 idiomas
"Renomear", o título e os botões do diálogo e as mensagens, com o teste de paridade.

## 7. Testes (os dois lados de cada condição)
- Nome-base: com e sem nome aberto; renomeado; nome com extensão, com sufixo de cópia, vazio ou inválido; os quatro formatos com o mesmo nome; o JSON vence o PDF ou o EPUB aberto junto.
- Renomear: título válido, vazio, longo; não conta como dia de estudo; versão nova uma vez por download; "Desfazer" no Gerenciar.
- Teste de ponta a ponta (fluxo novo de tela, regra do CLAUDE.md) com o axe: abrir um Caderno chamado `meu-ingles.json`, revisar, baixar e conferir o nome; renomear e conferir `caderno_<título>.json`. A cobertura não cai.

## 8. Critérios de aceitação
- Abrir `meu-ingles.json`, revisar uma lição e baixar dá `meu-ingles.json`, com `versaoConteudo` + 1 dentro.
- Renomear o Caderno no card e baixar dá `caderno_<título novo>.json`, com o título novo na capa do PDF e do EPUB.
- O JSON do Caderno não ganha campo novo.

## 9. Parar e perguntar
- Qualquer campo novo no Caderno (o nome do arquivo não vai para o JSON).
- Se o navegador não informar o nome do arquivo em algum caminho (por exemplo, arrastar e soltar ou o seletor no celular), registrar e propor o comportamento antes de seguir.

## 10. Documentação
docs/FORMATO-CADERNO.md ("O nome dos arquivos"), docs/ARQUITETURA.md (função do nome e o "Renomear"), PLANO-DE-MELHORIAS.md (convenção do nome dos arquivos do Caderno, se citada) e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): abrir um Caderno com nome próprio, revisar e baixar; renomear no card e no Gerenciar; baixar os quatro formatos.

## Git
- Branch: `feat/caderno-nome-arquivo`.
- Commit: `feat: keep the opened file name and rename the notebook in the app`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Regra do nome, caminhos em que o navegador não informa o nome, "Renomear" nas telas, testes (com números), cobertura e o que a E03 (2/2) precisa saber.

Depois do merge, executar prompts/feitos/E03-tipos-de-caderno-e-de-licao-2-2-telas.md.
```
