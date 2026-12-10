# PROMPT 20 — Revisão do Caderno: regras e funções puras

- [ ] Feito

> **Ajustes da auditoria geral e do planejamento 04 (Decisões 49 a 63, 10/12/2026):** A etapa E01 vem **antes** deste prompt (decisão do planejamento 04, nota na Decisão 49): os campos `revisao` e `estudar` e o módulo do modo de revisão já existem. `registrarRevisaoLicao` calcula a próxima data pelo modo do Caderno, com a função da E01, e não chama `calcularProximaRevisao` direto; no intervalo fixo, `etapaRevisao` não muda; uma lição fora da revisão (desmarcada ou modo "nenhum") é recusada, com teste. `resumoRevisao` e a próxima revisão consideram só as lições que entram na revisão (Decisão 53). `novaVersaoCaderno` preserva os campos da E01. Pré-condição: a E01 mesclada. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: regras e funções puras da revisão, sem tela. Fica para depois: tela e downloads (22).

Contexto: Projeto "Aprendendo Palavras". Fase P6 do PLANO-DE-MELHORIAS.md e Decisões 9, 21 e 23. Os Prompts 4 a 19 já estão concluídos. A revisão foi dividida em dois prompts (Decisão 16): este cria as regras e as funções puras, sem interface; o Prompt 22 cria o fluxo na tela e os arquivos.

Como a revisão funciona (Decisão 23): a pessoa revisa uma lição estudando-a nos modos que já existem (Palavras e Frases: flashcards, escuta ativa, ditado ou quiz; Texto: leitura e shadowing). Durante o estudo, "Entendi" e "Revisar" marcam cada item (`nivel` 'forte' e 'fraca'); no Texto, valem as marcações "Revisar" dos trechos. Em "Concluir revisão", ela responde para a lição inteira: "Lembrei" avança a etapa; "Preciso rever" volta para 1 dia. O app sugere a resposta pela proporção de "Entendi", mas quem decide é a pessoa. A unidade de revisão é a lição inteira.

Tarefa: Criar as funções puras da revisão: registrar a revisão de uma lição, sugerir o resultado, montar o resumo e a regra única de versão nova do Caderno.

## 1. Levantamento antes de editar
- Ler js/study/caderno.js (`calcularProximaRevisao`, `registrarDiaEstudo`, `validarCaderno`), js/study/caderno-estudo.js (`situacaoRevisoes`, `marcasRevisao`, `statusCaderno`), js/study/caderno-editar.js (como `editarLicao` soma a versão), js/services/caderno-arquivos.js e os módulos extraídos no Prompt 15 com o resultado do estudo.
- Atenção: `cadernoParaDownload` (js/services/caderno-arquivos.js) só desconta o aviso da cópia quebrada. Ele não soma 1 em `versaoConteudo`. Quem soma hoje são `incrementarSessao` e `editarLicao`, cada um dentro da própria operação.

## 2. Versão nova do Caderno (regra única)
- Função pura `novaVersaoCaderno(caderno, origem, {hoje})`: `versaoConteudo` = versão do Caderno enviado (`origem`) + 1 e `dataAtualizacao` = hoje. A base é sempre a versão do arquivo enviado: baixar de novo as mesmas mudanças não soma outra vez.
- Usada uma vez por download pela revisão (Prompt 22) e pelo Gerenciar (Prompts 24 a 26), em que várias alterações e o "Desfazer" não podem fazer a versão pular números (Decisão 21).
- `incrementarSessao` e `editarLicao` continuam somando dentro da operação (uma ação, um download). Se ficar mais simples, os dois passam a usar a mesma função por dentro, sem mudar o comportamento, com teste.

## 3. Registrar a revisão de uma lição
- Função pura `registrarRevisaoLicao(caderno, idLicao, {lembrou, conteudo, hoje})`, por exemplo em js/study/caderno-revisao.js (acrescentar a `ARQUIVOS_APP`):
  - troca o `conteudo` da lição pelo resultado do estudo (progresso por item e marcações dos trechos), validado por `criarPacote`; os itens e o texto não mudam (recusar se mudarem);
  - calcula a etapa e a data com `calcularProximaRevisao(etapa, lembrou, hoje)`, a partir de hoje, inclusive para uma lição futura revisada antes da data;
  - registra o dia de estudo (`registrarDiaEstudo`) e `ultimaRevisao` = hoje (hoje nenhuma função preenche esse campo);
  - não muda `versaoConteudo` (fica para `novaVersaoCaderno`) nem a variante, o título e as datas de criação.
- Lição de Texto: não tem nível por item; o resultado são as marcações "Revisar" dos trechos.

## 4. Sugestão de resultado
- Função pura `sugerirResultado(conteudoAntes, conteudoDepois)`: em Palavras e Frases, a proporção de itens marcados "Entendi" entre os estudados; em Texto, a proporção de trechos sem marcação "Revisar". Propor o limite (por exemplo, 80% sugere "Lembrei") e o que fazer quando nada foi marcado (sem sugestão).

## 5. Resumo e situação
- Função pura `resumoRevisao(antes, depois, idsRevisadas, {hoje})`: lições revisadas, "Lembrei" e "Preciso rever", pendentes que sobraram, próximas datas, sequência e Status do caderno (`statusCaderno`).
- Próxima revisão: hoje `situacaoRevisoes` devolve `proximaRevisao` só entre as futuras, e o card mostra "Próxima revisão: Nenhuma revisão futura" mesmo com lições para hoje. Corrigir o texto para considerar as atrasadas e as de hoje, no app, no PDF e no EPUB, com teste.
- Marca "Pendente" do sumário: mantém o comportamento atual (some quando há revisão concluída no dia, porque `ultimaRevisao` é do Caderno). Documentar em docs/FORMATO-CADERNO.md.

## 6. Termos (Decisão 23)
- O nível por item se chama "Entendi" e "Revisar" na interface, como no estudo avulso, e não "fácil" e "difícil". Reutilizar as chaves que já existem. Atualizar o plano e a documentação que dizem "fácil/difícil".

## 7. Documentação e testes
- Atualizar docs/FORMATO-CADERNO.md (revisão, versão nova, "Pendente"), docs/ARQUITETURA.md e o CHANGELOG com a versão nova.
- Testes: versão nova a partir da origem e sem somar duas vezes, revisão com "Lembrei" e com "Preciso rever" em cada etapa da escada, lição futura revisada antes, conteúdo com itens diferentes recusado, dia de estudo sem duplicar, `ultimaRevisao`, lição de Texto, sugestão com e sem marcações e no limite, resumo, próxima revisão com atrasadas, de hoje e só futuras, imutabilidade, campos opcionais do Prompt 11 preservados.

## Validação
`npm run check`.

## Git
- Branch: `feat/caderno-revisao-regras`.
- Commit: `feat: add notebook review rules and content version helper`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Funções, regra de versão, limite da sugestão, correção da próxima revisão, testes e limitações.
```
