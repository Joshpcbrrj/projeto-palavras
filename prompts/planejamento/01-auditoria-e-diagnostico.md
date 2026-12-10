# PLANEJAMENTO 01 — Auditoria e diagnóstico (só leitura)

- [ ] Feito

```txt
Escopo: entender o projeto real antes de qualquer plano. Só leitura: o único arquivo que este prompt grava é prompts/planejamento/saidas/01-diagnostico.md. Fica para depois: decisões (02), arquitetura (03) e prompts novos (04). Não alterar o Notion.

Contexto: Projeto "Aprendendo Palavras", que passa a se chamar SkillHNotes (Decisão 47). O dono do projeto trouxe do Notion uma visão de expansão (prompts/planejamento/contexto/02, 03 e 04) e adotou o desenvolvimento iterativo (Decisão 48). Este prompt substitui os prompts 00 e a parte de diagnóstico do 05 do Notion (contexto/originais/) e incorpora os critérios do pacote de auditoria geral de 12/2026 (ver "Fontes e confiabilidade" no README do planejamento).

Tarefa: Fazer a auditoria do contexto e o diagnóstico técnico, e gravar o relatório.

## 1. Ler antes
- CLAUDE.md, DECISOES.md, prompts/README.md (contrato), prompts/planejamento/README.md (com "Fontes e confiabilidade"), docs/ARQUITETURA.md e os docs/FORMATO-*.md.
- prompts/planejamento/contexto/ inteiro, começando por CONFLITOS-E-SOBREPOSICOES.md.
- PLANO-EXTENSOES.md, PLANO-APRENDIZAGEM.md, PLANO-DE-MELHORIAS.md e docs/ROADMAP.md: só para saber o que planejam e se ainda batem com o código e as decisões. Não são decisões.
- Não ler os prompts 14–89 um por um nesta sessão (ver passo 3).

## 2. Estado do repositório (sem alterar nada)
- Branch, commit, alterações locais e arquivos não rastreados (`git status`, `git log -5`). Não fazer fetch, pull, checkout, reset nem stash. Se não der para comparar com o remoto sem fetch, registrar a limitação.
- Não rodar npm install, build nem testes nesta etapa.

## 3. Mapa do código e da fila (em paralelo)
- Contagem da fila antes dos subagentes: quantos arquivos há em prompts/feitos/ e quantos numerados em prompts/; números ausentes, repetidos ou fora da lista "Ordem" do prompts/README.md; links da lista sem arquivo; prompt com "Feito" marcado fora de feitos/ ou o contrário. "89" é o último número, não a quantidade: informar os dois.
- Rodar `/cartographer:map --readonly` (grava em ~/.cartographer/, fora do repositório). Não rodar `/cartographer:audit`.
- Disparar três subagentes Explore em paralelo, um por faixa de prompts (14–45, 46–63, 64–89). Cada um devolve só uma tabela: número; objetivo em uma linha; situação conferida no código (feito, parcial, pendente, obsoleto); dependências; relação com as ideias do contexto (já cobre, cobre em parte, conflita, nada a ver); classificação sugerida (manter, revisar, dividir, juntar, mover, substituir, descartar, aguardar decisão), com o motivo em poucas palavras; lacunas de formato em relação ao contrato (falta Escopo, Levantamento, critério verificável, validação ou parada para decisão). Não considerar um prompt feito só porque existe arquivo com nome parecido. A classificação é só sugestão: pela Decisão 48, cada prompt antigo é decidido no ciclo 05 que vem antes dele.
- Abrir o site publicado (https://joshpcbrrj.github.io/projeto-palavras/) no navegador do app e anotar diferenças para o código da main. Não confundir o publicado com o código.

## 4. Diagnóstico técnico
Com o mapa e os arquivos, descrever, citando arquivos e funções:
- arquitetura atual (módulos de js/, telas, i18n, PWA, CDN), pontos fortes e limitações;
- modelo de dados: material avulso, progresso em JSON e Caderno v1 (onde nasce, como muda, como é exportado e reaberto);
- o que existe hoje para cada tema da visão: tipos de conteúdo, editor, imagens, importação e exportação, revisão espaçada, áudio, organização das lições, tema claro e escuro;
- plataformas, cada uma separada: o site; a instalação pelo navegador (manifest.json e sw.js: id, scope, start_url, cache, troca de versão e o que funciona sem rede, sem tratar isso como promessa de uso offline, que o CLAUDE.md proíbe); as extensões (dizer se existe código ou se são só os Prompts 56–63). Não supor que o que existe no site existe nas outras;
- rebrand: onde o nome antigo ainda aparece (Grep por "Aprendendo Palavras", "LLBY" e "projeto-palavras"), agrupado por área (interface e i18n, manifest e sw.js, marcadores dos formatos, documentação, endereço), sem listar linha por linha. É insumo do 03, passo 7;
- a regra de formatos e o ponto de ordem do Prompt 46 (campos novos antes do formato final).
Em cada conclusão, dizer se foi vista funcionando no navegador ou só lida no código.

## 5. Inventário e confronto com a visão
- Notion: abrir as três páginas listadas no README do planejamento e comparar com a cópia de 07/12/2026 em contexto/. Listar o que é novo ou mudou (por exemplo, diários pessoais, roteiros para gravar, matemática). Não editar contexto/ nem o Notion; o que for novo entra no inventário marcado como "só no Notion". Página que não abrir: registrar e seguir com a cópia.
- Tabela com cada funcionalidade dos documentos 02 e 03 do contexto (e as novas do Notion): Existente e funcional / Existente, mas precisa melhorar / Parcial / Nova / Já tem prompt (qual) / Depende de arquitetura / Conflita com regra (qual) / Não recomendada (por quê). Usar a situação por categoria do README do planejamento quando o caso for de implementação.
- Confirmar no código cada linha de CONFLITOS-E-SOBREPOSICOES.md e acrescentar o que faltar. Separar fato confirmado de hipótese.

## 6. Processo de desenvolvimento
Avaliar, em no máximo uma página, a fila e esta rodada como processo, usando as sete fases da Metodologia (README do planejamento): descoberta, auditoria, decisões, planejamento, execução, validação e documentação. Para cada fase: onde está coberta (contrato, rodada de planejamento, ciclo 05, prompts da fila), o que falta e o risco. Olhar em especial: continuidade de contexto entre sessões, paradas para aprovação humana, critérios de conclusão verificáveis, documentação que acompanha o código e prompts antigos que já não batem com as decisões. Preservar o que funciona; propor só mudanças com evidência. Guia que não abrir: registrar.

## 7. Relatório (o único arquivo gravado)
Gravar prompts/planejamento/saidas/01-diagnostico.md com: estado do repositório; fontes consultadas e limitações de acesso; contexto e decisões que continuam valendo; contagem da fila; mapa (resumo, com o caminho dos diagramas do cartographer); tabela da fila 14–89; diagnóstico técnico por plataforma; ocorrências do nome antigo; inventário (com o que é novo no Notion); conflitos confirmados; avaliação do processo; riscos; limitações da análise; perguntas para o dono do projeto (insumo do prompt 02). Marcar o que é fato confirmado, inferência e recomendação.

## Validação
O relatório responde aos sete passos, cita arquivos e diferencia fato de hipótese. `git status` mostra só o arquivo novo em saidas/.

## Git
Não commitar ainda: o prompt 02 continua na mesma branch, `docs/planejamento-diagnostico-e-decisoes`, criada aqui a partir da main atualizada.

## Relatório final (na conversa)
Resumo em até 15 linhas, as limitações de acesso e a lista de perguntas para o prompt 02.
```
