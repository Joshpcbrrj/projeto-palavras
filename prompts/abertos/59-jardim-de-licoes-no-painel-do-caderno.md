# PROMPT 59 — Jardim de lições no painel do Caderno

**Critério da revisão de qualidade (Decisão 94)** — Excluir material de recordação dos cálculos. Trocar termo antigo apenas nos textos ativos.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** A referência a "Sowing the seeds of love" está em `docs/FILOSOFIA-DO-APP.md` (Decisão 63). O jardim mostra só as lições marcadas como "Estudar esta lição"; Caderno sem lição marcada não tem jardim (Decisão 53). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: mostrar cada lição do Caderno como uma planta que cresce com as revisões em dia, no painel do app, do PDF e do EPUB, calculada dos dados que já existem. Fica fora: pontos, rankings, sequências punitivas e qualquer campo novo no formato.

Contexto: Projeto SkillHNotes. Decisões 37 e 39. Os prompts anteriores a este na fila já estão concluídos: o Caderno tem o histórico de revisões (Prompt 52) e as estatísticas de estudo (Prompt 53). A seção "Referências e easter eggs" do README abre com "Sowing the seeds of love": cada lição é uma semente. O jardim torna visível o cuidado com as revisões sem transformar o estudo em competição.

Tarefa: Desenhar o Caderno como um jardim: cada lição é uma planta cujo estado vem da etapa de revisão e do atraso.

## 1. Levantamento antes de editar
- Ler o painel do Caderno no app, no PDF e no EPUB, o atraso por conteúdo em `reviewCalendar` (`js/study/review-calendar.js`), a escada de revisão (ETAPAS_REVISAO), o histórico (Prompt 52) e as estatísticas (Prompt 53). Propor os estados, os desenhos e onde o jardim aparece. Apresentar o plano e aguardar aprovação.

## 2. Estados (função pura, testável sem DOM)
- Semente: lição criada e ainda não revisada. Broto, muda, planta e flor: as etapas de ETAPAS_REVISAO agrupadas (por exemplo 1 e 3 dias, 7, 14 e 30, 60). Murcha: revisão atrasada. Ao revisar com "Lembrei", a planta volta a crescer; com "Preciso rever", volta a broto, sem morrer.
- Nada é guardado: o estado é calculado na hora a partir das datas e da etapa de cada lição. O jardim de um Caderno antigo aparece igual sem mudar o arquivo.

## 3. Desenho
- Ícones SVG próprios e leves, sem biblioteca nova, com os tokens de css/settings/tokens.css (tema claro e escuro). Cada planta tem texto alternativo e rótulo ("Lição 4: flor, próxima revisão em 12 dias"); a cor nunca é a única pista.
- No app: o jardim no painel, com a planta de cada lição clicável para abrir a revisão. Movimento suave opcional, desligado com prefers-reduced-motion.
- No PDF e no EPUB: o jardim no painel do Caderno, com os mesmos estados (no PDF, como imagem ou desenho vetorial, conforme o que o jsPDF já faz).
- Quando todas as lições estão em flor, uma frase curta de parabéns. O tom é de cuidado, nunca de cobrança.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas, Decisão 26), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: cada estado na fronteira das etapas, atraso, "Lembrei" e "Preciso rever", Caderno vazio, todas em flor, rótulos acessíveis (axe), tema escuro, prefers-reduced-motion, PDF e EPUB com o jardim e textos nos 8 idiomas.

## Validação
`npm run check` e EPUBCheck sem erros. Conferir o jardim num leitor real e no celular.

## Git
- Branch: `feat/jardim-de-licoes`.
- Commit: `feat: show the notebook as a lesson garden`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Estados, desenhos, onde aparece, acessibilidade, testes e limitações.
```
