# PLANEJAMENTO 01 — Auditoria e diagnóstico (só leitura)

- [ ] Feito

```txt
Escopo: entender o projeto real antes de qualquer plano. Só leitura: o único arquivo que este prompt grava é prompts/planejamento/saidas/01-diagnostico.md. Fica para depois: decisões (02), arquitetura (03) e prompts novos (04).

Contexto: Projeto "Aprendendo Palavras", que passa a se chamar SkillHNotes (Decisão 47). O dono do projeto trouxe do Notion uma visão de expansão (prompts/planejamento/contexto/02, 03 e 04) e adotou o desenvolvimento iterativo (Decisão 48). Este prompt substitui os prompts 00 e a parte de diagnóstico do 05 do Notion (contexto/originais/).

Tarefa: Fazer a auditoria do contexto e o diagnóstico técnico, e gravar o relatório.

## 1. Ler antes
- CLAUDE.md, DECISOES.md, prompts/README.md (contrato), prompts/planejamento/README.md, docs/ARQUITETURA.md e os docs/FORMATO-*.md.
- prompts/planejamento/contexto/ inteiro, começando por CONFLITOS-E-SOBREPOSICOES.md.
- Não ler os prompts 14–89 um por um nesta sessão (ver passo 3).

## 2. Estado do repositório (sem alterar nada)
- Branch, commit, alterações locais e arquivos não rastreados (`git status`, `git log -5`). Não fazer fetch, pull, checkout, reset nem stash. Se não der para comparar com o remoto sem fetch, registrar a limitação.
- Não rodar npm install, build nem testes nesta etapa.

## 3. Mapa do código e da fila (em paralelo)
- Rodar `/cartographer:map --readonly` (grava em ~/.cartographer/, fora do repositório). Não rodar `/cartographer:audit`.
- Disparar três subagentes Explore em paralelo, um por faixa de prompts (14–45, 46–63, 64–89). Cada um devolve só uma tabela: número, objetivo em uma linha, situação conferida no código (feito, parcial, pendente, obsoleto), dependências e relação com as ideias do contexto (já cobre, cobre em parte, conflita, nada a ver). Não considerar um prompt feito só porque existe arquivo com nome parecido.
- Abrir o site publicado (https://joshpcbrrj.github.io/projeto-palavras/) no navegador do app e anotar diferenças para o código da main. Não confundir o publicado com o código.

## 4. Diagnóstico técnico
Com o mapa e os arquivos, descrever, citando arquivos e funções:
- arquitetura atual (módulos de js/, telas, i18n, PWA, CDN), pontos fortes e limitações;
- modelo de dados: material avulso, progresso em JSON e Caderno v1 (onde nasce, como muda, como é exportado e reaberto);
- o que existe hoje para cada tema da visão: tipos de conteúdo, editor, imagens, importação e exportação, revisão espaçada, áudio, organização das lições, tema claro e escuro;
- a regra de formatos e o ponto de ordem do Prompt 46 (campos novos antes do formato final).

## 5. Inventário e confronto com a visão
- Tabela com cada funcionalidade dos documentos 02 e 03 do contexto: Existente e funcional / Existente, mas precisa melhorar / Parcial / Nova / Já tem prompt (qual) / Depende de arquitetura / Conflita com regra (qual) / Não recomendada (por quê).
- Confirmar no código cada linha de CONFLITOS-E-SOBREPOSICOES.md e acrescentar o que faltar. Separar fato confirmado de hipótese.

## 6. Relatório (o único arquivo gravado)
Gravar prompts/planejamento/saidas/01-diagnostico.md com: estado do repositório; contexto e decisões que continuam valendo; mapa (resumo, com o caminho dos diagramas do cartographer); tabela da fila 14–89; diagnóstico técnico; inventário; conflitos confirmados; riscos; limitações da análise; perguntas para o dono do projeto (insumo do prompt 02).

## Validação
O relatório responde aos seis passos, cita arquivos e diferencia fato de hipótese. `git status` mostra só o arquivo novo em saidas/.

## Git
Não commitar ainda: o prompt 02 continua na mesma branch, `docs/planejamento-diagnostico-e-decisoes`, criada aqui a partir da main atualizada.

## Relatório final (na conversa)
Resumo em até 15 linhas e a lista de perguntas para o prompt 02.
```
