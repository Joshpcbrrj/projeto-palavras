# PROMPT E01 — Modo de revisão do Caderno e "Estudar esta lição"

- [ ] Feito

```txt
Escopo: os campos opcionais `revisao` (Caderno) e `estudar` (lição), o módulo puro do modo de revisão, a fila e as marcas que respeitam os dois campos, e a exibição (só leitura) no app, no PDF e no EPUB, com a recuperação. Fica para depois: escolher o modo ao criar o Caderno (E03); trocar o modo e marcar ou desmarcar a lição no Gerenciar (24 a 26); registrar a revisão de uma lição (20, que usa o módulo desta etapa); tela da revisão (22); FSRS como modo (69 e 70); jardim (74); fila do dia (81).

Contexto: Projeto SkillHNotes, etapa E01 da série E (Decisão 48), a primeira implementação da nova visão. Decisão 53 (modo de revisão por Caderno e "Estudar esta lição"; (e): campos opcionais e só funções puras), Decisão 50 (Cadernos de recordação), Decisões 1, 4 e 11 (JSON é a fonte, PDF e EPUB juntos, recuperação), Decisão 13 e regra do CLAUDE.md (Caderno v1 só ganha campos opcionais). Modelo de dados e princípios em PLANO-EVOLUCAO.md ("Modelo de dados" e princípios 4, 7 e 8); raciocínio em prompts/planejamento/saidas/03-arquitetura.md (achado 1: o validador descarta o que não conhece) e posição na fila em prompts/planejamento/saidas/04-etapas.md (antes do 20, aprovada pelo dono do projeto).
Origem: Notion, "Revisão por Caderno" (contexto/CONFLITOS-E-SOBREPOSICOES.md, N1). Substitui o ajuste do Prompt 20 que mandava "já prever" os campos: agora o 20 usa o módulo criado aqui.
Hipótese que esta etapa testa: um campo opcional novo atravessa o validador, o JSON, a cópia embutida no PDF e no EPUB e a recuperação pelas páginas sem se perder. É o maior risco da nova visão; o que se aprender aqui vale para a E02 e a E03.

Tarefa: Criar o modo de revisão do Caderno (escada, intervalo fixo de 1 a 360 dias ou nenhum) e a opção "Estudar esta lição" como campos opcionais, com as regras puras e a fila que os respeita, e mostrá-los no app, no PDF e no EPUB.

## 1. Pré-condições
- O Prompt 19 está mesclado na `main` e `npm run check` passa. Os identificadores estão em inglês desde o Prompt 16: os nomes abaixo são os de hoje; usar o equivalente de prompts/nomes.md (contrato de execução, item 3).

## 2. Levantamento antes de editar
- js/study/caderno.js: `validarCaderno`, `validarSessao` (montam o objeto campo a campo), `calcularProximaRevisao`, `novaSessao`, `criarNovoCaderno`, `incrementarSessao`.
- js/study/caderno-estudo.js: `situacaoRevisoes`, `revisoesPendentes`, `marcasRevisao` e `MARCAS_REVISAO`, `statusCaderno` e `STATUS_CADERNO`, `avisoRevisoesPendentes`, `mensagemRevisoesHoje`.
- js/study/caderno-conteudo.js: `montarPainel` (linhas "Próxima revisão" e "Última revisão no app") e `montarConteudoCaderno` (marcas do sumário).
- js/pdf/caderno.js, js/epub/caderno.js, js/pdf/caderno-recuperar.js, js/epub/caderno-recuperar.js e js/study/caderno-recuperar.js (`PERDAS`, `PERDAS_SEMPRE`, `montarCadernoRecuperado`).
- O card "Cadernos abertos": js/ui/cadernoAcoes.js (`htmlListaLicoes`) ou o módulo para onde o Prompt 15 o levou.
- js/config.js (`ETAPAS_REVISAO`), docs/FORMATO-CADERNO.md e docs/ARQUITETURA.md.
- Usar superpowers:test-driven-development na implementação. Subagente só se o levantamento ficar amplo; nada de /cartographer:audit.

## 3. Modelo (campos opcionais da v1)
- Caderno: `revisao` = `{ modo: 'escada' }`, `{ modo: 'intervalo', dias: N }` (N inteiro de 1 a 360) ou `{ modo: 'nenhum' }`. Sem o campo, vale a escada (o comportamento de hoje).
- Lição: `estudar` = `true` ou `false`. Sem o campo, vale `true`.
- Constantes em js/config.js, congeladas, ao lado de `ETAPAS_REVISAO`: os três modos e os limites do intervalo. Não criar outra escada: o intervalo fixo é um número só.
- Validador: aceitar e devolver os dois campos; recusar valor inválido (modo desconhecido, dias fora de 1 a 360 ou não inteiro, `estudar` que não é booleano) com a mensagem de arquivo corrompido. Campo ausente continua ausente: a ida e volta é idêntica, com e sem os campos.
- `versaoConteudo` não muda por causa destes campos (eles só mudam quando a pessoa troca o modo, no 24).

## 4. Regras puras
Módulo novo (nome provisório js/study/review-mode.js; acrescentar a `ARQUIVOS_APP` do sw.js):
- o modo efetivo do Caderno (com o padrão);
- se a lição entra na revisão: o modo não é "nenhum" e `estudar` não é `false`;
- a próxima revisão pelo modo: escada → `calcularProximaRevisao`, sem mudança; intervalo → hoje + N dias, acerte ou erre, sem mexer em `etapaRevisao`; fora da revisão → sem data nova (a lição guarda as datas que tinha, Decisão 53d). O Prompt 20 chama esta função em `registrarRevisaoLicao`;
- se o Caderno é de recordação: modo "nenhum" ou nenhuma lição marcada (Decisão 53c).
- Trocar o modo ou desmarcar a lição não apaga datas; marcada de novo, a lição volta de onde parou (Decisão 53d). Testar.

## 5. Fila, marcas e painel
- `situacaoRevisoes`, `revisoesPendentes`, `marcasRevisao`, `statusCaderno`, `avisoRevisoesPendentes` e `mensagemRevisoesHoje` passam a considerar só as lições que entram na revisão.
- Caderno de recordação: sem fila, sem "Próxima revisão", sem aviso de pendentes e sem mensagem de cobrança ao abrir (Decisão 53c). O calendário de estudo continua.
- Painel (app, PDF e EPUB): uma linha com o modo ("Revisão: escada", "Revisão: a cada N dias" ou "Sem revisão"; propor os textos). No sumário e na lista de lições do card, a lição fora do estudo leva a marca "Fora do estudo" em texto, além de qualquer estilo, e nenhuma marca de atrasada ou de hoje.
- Sem controle para mudar os campos nesta etapa (Decisão 53e). Para conferir no navegador, usar um Caderno de teste em tests/fixtures/ com os três modos e lições desmarcadas.

## 6. PDF, EPUB e recuperação
- PDF e EPUB com o mesmo texto, a partir da montagem única (caderno-conteudo.js).
- A cópia do JSON embutida leva os campos (ida e volta pelo PDF e pelo EPUB completos idêntica).
- Recuperação pelas páginas (Prompt 11): ler de volta o modo (da linha do painel) e o `estudar` (da marca "Fora do estudo"). O que não puder ser lido (por exemplo, a interface desenhada como imagem) entra em `PERDAS`, com teste.

## 7. Textos nos 8 idiomas
Linha do modo, "Sem revisão", "Fora do estudo", mensagens de arquivo corrompido novas (se houver) e as entradas de `PERDAS`, em todos os idiomas de `IDIOMAS_INTERFACE`, com o teste de paridade.

## 8. Testes (os dois lados de cada condição)
- Validador: cada modo; dias 0, 1, 360 e 361; dias não inteiro; modo desconhecido; `estudar` true, false, ausente e inválido; ida e volta idêntica com e sem os campos (JSON, PDF e EPUB completos).
- Regras: próxima data em cada modo, com "Lembrei" e "Preciso rever"; o intervalo não muda `etapaRevisao`; trocar de modo mantém as datas; lição desmarcada e marcada de novo.
- Fila e marcas: Caderno sem os campos igual a hoje (os testes atuais continuam passando sem mudança); lição desmarcada fora da fila; modo "nenhum"; Caderno só com lições desmarcadas; status, aviso e mensagem ao abrir em cada caso.
- PDF e EPUB: linha do modo e marca "Fora do estudo"; EPUBCheck sem erros; recuperação com e sem perda.
- Textos nos 8 idiomas. A cobertura não cai.

## 9. Critérios de aceitação
- Um Caderno de hoje (sem os campos) abre, revisa e baixa exatamente como antes.
- Um Caderno com `revisao` e `estudar` passa por JSON → PDF/EPUB → reabrir com o JSON idêntico.
- Com o Caderno de teste aberto, a fila e o card mostram só as lições marcadas; no modo "nenhum" não há cobrança.

## 10. Parar e perguntar
- Se precisar de uma regra que não está na Decisão 53 (por exemplo, o que fazer com a data de uma lição desmarcada na fila de outro prompt).
- Se o campo não puder ser opcional na v1 ou exigir mudança no pacote (js/pdf/format.js).
- Se a recuperação exigir mudar o layout do PDF ou do EPUB além da linha e da marca.
- Ideias novas (por exemplo, editar o modo já nesta etapa) vão para o relatório, sem aumentar o escopo.

## 11. Documentação
docs/FORMATO-CADERNO.md (os dois campos, os padrões, a regra da fila), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md (linha do painel e marca), docs/ARQUITETURA.md (módulo novo) e o CHANGELOG.

## Validação
`npm run check` (lint, formatação, testes e cobertura). superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): abrir um Caderno de hoje e o Caderno de teste, conferir a fila, o card e o painel, baixar o PDF e o EPUB e reabrir os dois.

## Git
- Branch: `feat/caderno-modo-de-revisao`.
- Commit: `feat: add notebook review mode and per-lesson study flag`.
- Versão: funcionalidade, sobe o segundo número (Decisão 62), com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Campos, regras, onde a fila mudou, o que a recuperação lê e o que vira perda, testes (com números), cobertura antes e depois, o que se aprendeu sobre a hipótese do campo opcional e o que a E02 e a E03 precisam saber.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
