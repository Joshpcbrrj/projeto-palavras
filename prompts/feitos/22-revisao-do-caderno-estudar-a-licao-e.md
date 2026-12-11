# PROMPT 22 — Revisão do Caderno: estudar a lição e baixar a versão nova

- [x] Feito

> **Ajustes do planejamento 04 (10/12/2026):** A revisão oferece só as lições que entram na revisão pelo módulo da etapa E01 (modo do Caderno e "Estudar esta lição"); num Caderno de recordação não há revisão a fazer (Decisão 53c). A próxima data vem de `registrarRevisaoLicao` (Prompt 20), que já usa o modo. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: tela da revisão pelos modos de estudo e download da versão nova. Fica para depois: Gerenciar (24 a 26).

Contexto: Projeto "Aprendendo Palavras". Fases P6 e P7 do PLANO-DE-MELHORIAS.md e Decisões 9, 11 e 23. Os Prompts 4 a 21 já estão concluídos: as funções puras da revisão e `novaVersaoCaderno` existem desde o Prompt 20, e o Prompt 15 separou o card "Cadernos abertos" e o resultado do estudo em módulos próprios.

Tarefa: Permitir revisar as lições de um Caderno estudando-as nos modos que já existem e baixar uma versão nova com o resultado.

## 1. Entrada
- No card "Cadernos abertos" da tela Revisar, cada lição ganha o botão "Revisar", ao lado do "Editar" (Prompt 13), inclusive as futuras. O card ganha "Revisar atrasadas e de hoje", que passa pelas lições uma a uma, na ordem do Caderno. A classificação vem de `situacaoRevisoes`. Não criar outro ponto de entrada.
- Caderno completo enviado sem o JSON: o aviso da Decisão 11 e a oferta de passar para o JSON separado. Caderno leve enviado sozinho: pedir o JSON e oferecer "Refazer o JSON a partir das lições". Cópia quebrada: o tratamento do Prompt 11. Reutilizar `lerCadernoEnviado` e `situacaoEnvio`.

## 2. Estudar a lição
- A lição abre na tela de estudo que já existe, com o conteúdo e a variante dela (a voz segue a variante, Decisão 22): Palavras e Frases na tela Estudo (flashcards, escuta ativa, ditado, quiz, com áudio); Texto na tela Texto (leitura e shadowing).
- No topo, a faixa "Revisando a Lição N do Caderno <título>" e o botão "Concluir revisão". Durante a revisão, esconder as ações que não fazem sentido nela (criar ou incrementar Caderno e exportações avulsas); propor a lista.
- "Entendi" e "Revisar" marcam os itens como no estudo avulso; no Texto, as marcações "Revisar" dos trechos.

## 3. Concluir a revisão
- "Concluir revisão" abre a pergunta "Como foi a revisão desta lição?", com "Lembrei" e "Preciso rever", a sugestão de `sugerirResultado` destacada e "Continuar estudando" para voltar. Aplicar `registrarRevisaoLicao`.
- Sair da tela no meio da revisão pede confirmação (`podeSair`), como no estudo avulso; ao confirmar, nada é registrado nessa lição.

## 4. Volta à tela Revisar
- O Caderno da lista passa a ser a versão revisada, em memória, com o selo "Revisado no app, ainda não baixado" (como o "Editado no app" do Prompt 13), o status, a sequência e o calendário recalculados. Na fila de "atrasadas e de hoje", oferecer a próxima lição.
- Sair da tela Revisar com um Caderno revisado e não baixado pede confirmação.

## 5. Versão nova e arquivos
- "Baixar nova versão": o JSON é atualizado primeiro e o app avisa "JSON de jornada atualizado". O PDF e o EPUB são gerados a partir desse JSON novo, nunca do arquivo enviado nem de um estado intermediário.
- Versão: `novaVersaoCaderno` uma vez por download, a partir da versão do arquivo enviado (Prompt 20), e depois `cadernoParaDownload`, que desconta o aviso da cópia quebrada. Reutilizar `mostrarNovaVersao` e o painel de download simplificado do Prompt 21 ("Salvar meu Caderno" com o JSON como ação principal e "Versão para ler ou imprimir" como secundária, Decisão 34). Não criar um segundo fluxo de download.
- Falha do PDF ou do EPUB não impede o download do JSON nem do outro formato (P7). O arquivo enviado nunca é alterado.
- Resumo final (`resumoRevisao`): revisadas, "Lembrei", "Preciso rever", pendentes, próximas datas, sequência e Status do caderno.

## 6. Textos e documentação
- Textos nos 8 idiomas; no Caderno, "Lição" (Decisão 10); nível por item como "Entendi" e "Revisar" (Decisão 23).
- Atualizar docs/FORMATO-CADERNO.md (não criar outro arquivo), docs/ARQUITETURA.md, o README (como revisar um Caderno) e o CHANGELOG com a versão nova, e marcar no PLANO-DE-MELHORIAS.md a fase P6.

## 7. Testes
Botão "Revisar" em cada lição, fila de atrasadas e de hoje, revisão de lição futura, lição de Palavras, de Frases e de Texto aberta na tela certa com a voz da variante, marcações gravadas no conteúdo da lição, "Lembrei" e "Preciso rever", sugestão mostrada, "Continuar estudando", saída no meio sem registrar, selo e status na volta, várias lições e uma versão nova só, lições não revisadas preservadas, aviso "JSON de jornada atualizado", PDF e EPUB gerados do JSON novo (revisando a partir do JSON, do PDF e do EPUB), aviso ao sair sem baixar, Caderno leve pedindo o JSON, falha de um formato sem perder os outros, ida e volta JSON → PDF/EPUB → reabrir com o Caderno idêntico, textos nos 8 idiomas.

## Validação
`npm run check`. Fazer o fluxo completo no navegador (claro, escuro e celular), a partir de um JSON, de um PDF e de um EPUB.

## Git
- Branch: `feat/caderno-revisao`.
- Commit: `feat: review notebook lessons through the study modes`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Fluxo, ações escondidas durante a revisão, arquivos, testes e limitações.
```
