# PROMPT 25 — Gerenciar Caderno em PDF e menu dividido por formato

- [x] Feito

> **Ajustes do planejamento 04 (10/12/2026):** A tela do Gerenciar em PDF ganha os controles do modo de revisão e de "Estudar esta lição" (operações do Prompt 24, campos da etapa E01, Decisão 53a). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: tela do PDF e menu dividido. Fica para depois: tela do EPUB (26).

Contexto: Projeto "Aprendendo Palavras". Fase P8 do PLANO-DE-MELHORIAS.md (P8b e P8d). Os Prompts 4 a 24 já estão concluídos: o pdf.js foi atualizado no Prompt 23, e as operações puras, os campos por item e o mapa de páginas existem desde o Prompt 24. Decisão 8: o Gerenciar Caderno é dividido por formato, como a exportação (PDF aqui, EPUB no Prompt 26), e o menu da tela inicial também.

Tarefa: Criar a seção "Gerenciar Caderno (PDF)", dedicada a editar o Caderno como um todo: ver o PDF do Caderno no app, apagar páginas e lições, mudar a ordem, mudar a data de revisão e marcar itens como "Entendi" ou "Revisar". Dividir o menu da tela inicial em uma área PDF e uma área EPUB.

## 1. Levantamento antes de editar
- Ler as operações e o mapa do Prompt 24, `novaVersaoCaderno` (Prompt 20), js/screens/MenuScreen.js, js/core/router.js (podeSair) e js/study/progresso.js.
- Ler como o pdf.js é carregado depois do Prompt 23. O app ainda não desenha páginas de PDF: este prompt passa a desenhar. Apresentar o impacto de segurança (versão do pdf.js, `isEvalSupported: false`, CSP, conteúdo do arquivo tratado como dado) e aguardar aprovação antes de implementar o visualizador. O Prompt 33 reutiliza este visualizador, com a camada de texto.

## 2. Tela "Gerenciar Caderno (PDF)"
- Rota própria (por exemplo, `#/gerenciar-pdf`). Aceita o PDF do Caderno e o JSON do Caderno, com as regras dos Prompts 10 e 11 (Caderno leve pede o JSON; cópia quebrada segue o tratamento do Prompt 11). Validar antes de mostrar qualquer coisa.
- Visualizador: as páginas reais do PDF, desenhadas com o pdf.js, com navegação por página e por lição (sumário). Nada do arquivo é executado.
- Ações por lição: apagar, mover para cima ou para baixo (ou arrastar, com alternativa por teclado), mudar a data de revisão.
- Ações por página: apagar a página (mostrar antes quais itens serão apagados).
- Ações por item: marcar como "Entendi" ou "Revisar" (Decisão 23), individualmente ou em seleção múltipla (só Palavras e Frases).
- Toda exclusão pede confirmação. Lista de alterações pendentes e "Desfazer" da última alteração (histórico do Prompt 24).
- Prévia: o visualizador mostra o PDF gerado a partir do JSON atualizado (função do Prompt 5), para a pessoa ver o resultado antes de baixar. Gerar o PDF de novo pesa num Caderno grande (até 20 MB de JSON): gerar só quando a pessoa pedir ("Atualizar prévia") ou depois de uma pausa nas alterações, e medir o tempo com um Caderno grande no computador e no celular.
- Aviso ao sair com alterações não baixadas (`podeSair` do roteador, como no progresso JSON).

## 3. Saída
- "Baixar novo Caderno": novo JSON e novo PDF, com `novaVersaoCaderno` uma vez por download (a partir da versão do arquivo enviado), `cadernoParaDownload` e o download do Prompt 10 (JSON separado com Caderno leve ou só o Caderno completo, ZIP e um botão por arquivo). Oferecer também o EPUB, em botão separado, para manter a paridade sem misturar as áreas.
- O arquivo enviado nunca é alterado. Se o PDF falhar, o JSON continua disponível e o erro é informado.

## 4. Menu dividido por formato
- A tela inicial passa a ter duas áreas, PDF e EPUB, cada uma com as entradas daquele formato: abrir arquivo para estudar ou revisar, revisar o Caderno (a entrada leva ao card "Cadernos abertos" da tela Revisar, sem criar outro ponto de entrada) e gerenciar o Caderno. A área EPUB ganha "Gerenciar Caderno (EPUB)" no Prompt 26; até lá, mostrar só as entradas que já existem.
- Os modos Textos, Frases e Palavras e "Abrir progresso salvo (JSON)" ficam fora das duas áreas.
- Na tela Revisar, a divisão PDF/EPUB que já existe continua igual.

## 5. Textos e documentação
- Textos nos 8 idiomas de IDIOMAS_INTERFACE.
- Atualizar docs/ARQUITETURA.md (visualizador, rota e menu), o CHANGELOG com a versão nova e marcar no plano P8b e P8d.

## 6. Testes
Visualizador sem execução de conteúdo do arquivo, navegação por página e por lição, apagar página com a lista de itens antes, reordenar, data de revisão, "Entendi" e "Revisar" individual e em lote, confirmação, desfazer, alterações pendentes, prévia sob demanda, aviso ao sair, arquivo inválido recusado sem mudar a tela, Caderno leve pedindo o JSON, download nos dois modos com a versão somada uma vez, ida e volta JSON → PDF → reabrir com o Caderno idêntico, menu com as duas áreas.

## Validação
`npm run check`. Conferir o visualizador no navegador, nos temas claro e escuro e no celular, com um Caderno grande.

## Git
- Branch: `feat/caderno-gerenciar-pdf`.
- Commit: `feat: add notebook manager for PDF and split home menu by format`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Tela, visualizador (com a decisão de segurança), tempos da prévia, menu, arquivos, testes e limitações.
```
