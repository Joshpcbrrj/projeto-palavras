# PROMPT 24 — Operações do Gerenciar Caderno e mapa de páginas

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** A lista única de campos (Decisão 29) prevê os campos novos do planejamento 03: tipo do Caderno e da lição, "Estudar esta lição", notas e links internos (Decisões 53, 55 e 57). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** As operações incluem trocar o modo de revisão do Caderno (escada, intervalo fixo de 1 a 360 dias ou nenhum) e marcar ou desmarcar "Estudar esta lição", sobre os campos e as regras da etapa E01, sem apagar as datas (Decisão 53d). As telas ficam nos Prompts 25 e 26. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: operações puras, lista única de campos por item e mapa de páginas, sem tela. Fica para depois: telas (25 e 26).

Contexto: Projeto "Aprendendo Palavras". Fase P8 do PLANO-DE-MELHORIAS.md (P8a) e Decisões 8, 9, 21, 23 e 44. Os Prompts 4 a 23 já estão concluídos. Decisão 8: o Gerenciar Caderno é dividido por formato (PDF no Prompt 25, EPUB no Prompt 26). Este prompt cria só a lógica comum às duas telas, sem interface.

Tarefa: Criar as operações puras de edição do Caderno como um todo e o mapa de páginas que liga cada página do PDF do Caderno às lições e aos itens.

## 1. Levantamento antes de editar
- Ler js/study/caderno.js, js/study/caderno-editar.js (`editarLicao`, `editarItens` e `registrosDaLicao`), js/study/caderno-revisao.js e `novaVersaoCaderno` (Prompt 20), js/study/caderno-repetidas.js (Prompt 14), js/pdf/format.js (campos por item do pacote), `metadadosCombinados` (combinado da tela Revisar) e js/pdf/caderno.js.
- O gerador do PDF do Caderno devolve hoje só a página de início e de fim de cada lição, em posição absoluta (`paginas` em `gerarDocumentoCaderno`). Não sabe quais itens estão em cada página.
- Termos: "lição" é um item de `sessoes` no JSON (Decisão 10). "Página" é uma página do PDF do Caderno; cada lição começa numa página nova e uma lição longa ocupa várias páginas.

## 2. Base comum dos itens (antes das operações)
- Campos por item: o pacote guarda listas paralelas, na ordem dos itens (itens, tradução por item, contextos, significados, notas, progresso e favoritos). Hoje `editarItens` remonta cada lista à mão. Criar uma lista única desses campos, junto do formato (js/pdf/format.js), e funções puras que removem, movem e acrescentam itens mantendo todas as listas alinhadas. `editarLicao`, as operações deste prompt e o combinado passam a usá-las. Os Prompts 28 e 29 acrescentam `fonetica` e `leituraKana` só nessa lista.
- A remoção de itens do Prompt 13 fica dentro de `editarLicao`, que soma a versão e registra o dia de estudo. O Gerenciar não pode fazer nenhuma das duas coisas. Por isso, extrair a parte que mexe nos itens para um módulo compartilhado (por exemplo, js/study/caderno-itens.js), sem versão nem dia de estudo, e fazer `editarLicao` usá-la, com o mesmo comportamento e os mesmos testes.

## 3. Operações puras
Todas retornam um novo Caderno, sem modificar o original. Não mexem em `versaoConteudo` nem em `dataAtualizacao`: a versão nova sai uma vez só, ao baixar, com `novaVersaoCaderno` (Prompt 20), para que várias alterações e o "Desfazer" não façam a versão pular números (Decisão 21):
- `removerSessao(caderno, idSessao)`: apaga uma lição. O Caderno precisa manter ao menos uma lição; recusar a última com mensagem clara.
- `removerItens(caderno, idSessao, indices)`: apaga itens (palavras, frases ou parágrafos) de uma lição. É a base de "apagar página". Em Texto, apagar parágrafos desloca as posições: as marcações "Revisar" e a tradução alinhada dos trechos seguintes precisam ser reajustadas para continuar apontando para o mesmo texto, e as do trecho apagado saem junto. Testar esse caso.
- `moverSessao(caderno, idSessao, novaPosicao)` e `moverItem(caderno, idSessao, de, para)`: mudam a ordem das lições e dos itens dentro de uma lição. Em Texto, a ordem dos parágrafos não muda.
- `renomearCaderno(caderno, titulo)`: troca o título do Caderno, escrito pela pessoa (Decisão 44). Título vazio ou só com espaços é recusado com mensagem clara; o limite é o mesmo do "Criar Caderno" (200 caracteres). O nome-base dos arquivos baixados acompanha o título novo.
- `definirDataRevisao(caderno, idSessao, data)`: muda a data de revisão de uma lição (`YYYY-MM-DD`, data válida). A etapa não muda. Data no passado é aceita, com aviso de que a lição fica atrasada.
- `definirNivel(caderno, idSessao, indices, nivel)`: marca itens como "Entendi" ou "Revisar" (Decisão 23), pelo progresso por item (`nivel: 'forte'` e `nivel: 'fraca'`), um ou vários de uma vez. Só Palavras e Frases: Texto não tem nível por item. Propor se o Gerenciar também marca e desmarca trechos "Revisar" no Texto.
- Depois de cada operação, recalcular o Status do caderno, a situação das revisões, o sumário (Prompts 8 e 9) e as palavras repetidas (Prompt 14: apagar a lição de origem faz o link passar para a próxima mais antiga). Operações do Gerenciar não contam como dia de estudo (Decisão 9).
- Histórico para "Desfazer": guardar a sequência de Cadernos (imutáveis) em memória, sem nada salvo no site; as telas dos Prompts 25 e 26 usam.
- As operações mantêm os campos opcionais do Prompt 11 (`copiaQuebradaEm`, `avisosCopiaQuebrada`, `recuperadoEm`), com teste. Não trocam o idioma do Caderno nem a variante das lições (Decisão 22: a variante muda só no "Editar").

## 4. Mapa de páginas
- Estender o gerador do PDF do Caderno para expor qual página mostra quais itens de qual lição. "Apagar página" usa esse mapa e chama `removerItens`.
- O mapa depende do layout: é uma função do Caderno, do idioma da interface e das opções de geração (depois dos Prompts 29 e 30, também da fonética e da escrita do japonês). O PDF e o EPUB calculam com os mesmos parâmetros, e a documentação avisa que a numeração muda quando o idioma ou as opções mudam (Decisão 21).
- As páginas do mapa são contadas a partir do início de cada lição, e não pela posição absoluta no PDF: o painel de estudo, o calendário e o sumário mudam de tamanho (por exemplo, a seção "Arquivos do Caderno" tem mais texto no modo completo do que no leve) e não podem mudar o mapa. Testar que o mapa é igual no Caderno leve e no completo.
- O mesmo mapa serve ao EPUB (Prompt 26), que mostra cada "página" como seção numerada dentro do capítulo. Se o EPUB do Caderno precisar das seções numeradas já agora, avaliar e propor.

## 5. Documentação
Atualizar docs/FORMATO-CADERNO.md (operações, campos por item, mapa de páginas, níveis "Entendi" e "Revisar"), docs/ARQUITETURA.md e o CHANGELOG com a versão nova. Marcar no plano o item P8a.

## 6. Testes
Todas as listas por item alinhadas depois de editar, remover, mover e combinar; `editarLicao` com o mesmo resultado de antes; cada operação pura (inclusive recusar apagar a última lição, data inválida, índices fora do Caderno, não modificar o original e `versaoConteudo` inalterado pelas operações e somado uma vez ao baixar); mapa igual com os mesmos parâmetros e diferente com outro idioma da interface; mapa igual no leve e no completo; apagar parágrafos de Texto com marcações e tradução alinhada reajustadas; mapa em lição curta e longa; apagar página pelo mapa; reordenar lições e itens; Texto sem reordenar parágrafos; "Entendi" e "Revisar" individual e em lote; desfazer; recálculo do status e das repetidas; nenhum dia de estudo registrado; ida e volta JSON → PDF/EPUB → reabrir com o Caderno idêntico depois de cada operação.

## Validação
`npm run check`.

## Git
- Branch: `feat/caderno-operacoes`.
- Commits: `refactor: share per-item field operations` (seção 2) e `feat: add notebook management operations and page map`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Campos por item, operações, mapa de páginas, regra dos parágrafos de Texto, arquivos, testes e limitações.
```
