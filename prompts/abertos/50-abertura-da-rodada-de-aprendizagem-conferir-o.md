# PROMPT 50 — Abertura da rodada de aprendizagem: conferir o plano e confirmar as decisões

**Critério da revisão de qualidade (Decisão 94)** — Revalidar dependências com 49 concluído e evitar duplicar itens já realizados nos blocos anteriores.

- [ ] Feito

```txt
Escopo: só documentação. Fica para depois: tudo o que é código (Prompts 51 a 72).

Contexto: Projeto SkillHNotes (PWA estático para estudar no navegador, sem backend, sem conta). As rodadas anteriores terminaram: os prompts até o 41 (nomes em inglês, rebrand, formato final, documentação técnica em três idiomas, guia de uso, instalação) e 56 a 63 (extensões para Chrome, Edge e Firefox) estão mesclados. Esta rodada nasceu de uma avaliação externa feita por outra IA em 05/12/2026, conferida contra o código e as Decisões no PLANO-APRENDIZAGEM.md, que tem a tabela de avaliação, os princípios, as decisões A1 a A8 e os Prompts 51 a 73.

Tarefa: Conferir as pré-condições, confrontar o PLANO-APRENDIZAGEM.md (na raiz desde a 3.24.3) com o app como está agora, conferir as decisões com o dono do projeto e deixar o plano e os Prompts 51 a 73 prontos para executar.

## 1. Pré-condições (parar se alguma falhar)
- Os prompts até o 49 estão com "Feito" marcado e mesclados na main; `npm run check` passa.
- Ler PLANO-APRENDIZAGEM.md inteiro, CLAUDE.md, PLANO-DE-MELHORIAS.md, PLANO-EXTENSOES.md, docs/en/README.md (índice), docs/en/architecture.md, os formatos em docs/en/file-formats/ e DECISOES.md.
- Os nomes do código estão em inglês desde o Prompt 16 (feito) (tabela em prompts/nomes.md): trocar nos Prompts 51 a 73 os nomes antigos citados (por exemplo, `chaveItem`, `novaVersaoCaderno`, `situacaoRevisoes`, `ETAPAS_REVISAO`, `palavrasCapturadas`) pelos nomes reais.

## 2. Conferir o que já existe
Para cada linha da tabela "Avaliação da análise externa", confirmar no código se o estado continua o mesmo. Em especial:
- Ditado, cloze, escuta ativa (o que ela revela: só o texto ou também o significado?), captura de vocabulário (uma palavra ou uma seleção?), favoritos, painel e calendário do Caderno.
- Se os validadores do Caderno, do progresso e do pacote aceitam campos opcionais desconhecidos (importa para a extensão publicada uma versão atrás).
- Se o progresso por item guarda histórico, e com que limite.
Registrar as diferenças e ajustar os prompts afetados.

## 3. Verificar de novo (registrar fonte oficial e data)
- FSRS: versão atual do algoritmo, licença e tamanho do `ts-fsrs`, uso com duas notas.
- TypeScript: `checkJs` e `noEmit` com módulos ES nativos e imports com extensão `.js`.
- JSON Schema (versão 2020-12) e Ajv.
- MediaRecorder e getUserMedia: formatos por navegador (Safari grava `audio/mp4`), permissão de microfone nas páginas e no painel lateral das extensões.

## 4. Confirmar com o dono do projeto
- Se as decisões A1 a A8 (aprovadas em 05/12/2026, Decisão 33) continuam valendo depois das rodadas anteriores. Conferir também os Prompts 58 a 62 (Decisões 38 e 39) contra o app como está, e se seguem a filosofia do projeto (Decisão 37). Aguardar a resposta. Uma decisão revista tira ou muda os prompts ligados a ela e é registrada como decisão nova.

## 5. Registro
- PLANO-APRENDIZAGEM.md: fontes conferidas (com data), nomes atualizados, respostas da seção 4.2; remover o aviso "plano para o futuro" e marcar a rodada como em execução.
- CLAUDE.md: a linha do plano em vigor e a nova regra de formatos da A3 (leitura da versão anterior do Caderno e do progresso, só por função pura de migração, com arquivos de referência; o pacote dos materiais avulsos continua sem migração).
- Registrar em DECISOES.md (Decisão 33 ou decisão nova) o que mudar e ajustar os prompts/ desta rodada. No Notion, só a lista de conferência (Decisão 34).

## Validação
`npm run check`.

## Git
- Branch: `docs/abertura-aprendizagem`.
- Commit: `docs: open the learning improvements round`.
- Abrir PR contra a main, com a versão nova (só documentação: sobe o último número) e o CHANGELOG. Não fazer push sem autorização.

## Relatório final
Pré-condições, diferenças entre o plano e o código, fontes conferidas, respostas do dono do projeto, ajustes nos Prompts 51 a 73 e pendências.
```
