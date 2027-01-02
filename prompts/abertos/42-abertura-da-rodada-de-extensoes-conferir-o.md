# PROMPT 42 — Abertura da rodada de extensões: conferir o plano e as regras das lojas

**Critério da revisão de qualidade (Decisão 94)** — Exigir evidência do merge de 41 e registrar diferenças por plataforma sem criar pacote ainda.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** O núcleo de aprendizagem (Prompts 50 a 55, 66 e 70) vem antes das extensões (Decisão 100c). As pré-condições passam a incluir o 40a e o núcleo mesclados, e o plano das extensões é conferido também contra o histórico, a fila, a meta e a posição salva. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

> Ponte para a próxima rodada. Só executar depois de o Prompt 41 estar mesclado. Os Prompts 43 a 49 ficam nesta mesma pasta (prompts/).

```txt
Escopo: conferir o plano das extensões, as regras das lojas e as decisões, e ajustar os Prompts 43 a 49, só documentação. Fica para depois: a porta de plataforma (Prompt 43).

Contexto: Projeto SkillHNotes (PWA estático para estudar no navegador, sem backend, sem conta). A rodada do docs/plans/PLANO-DE-MELHORIAS.md terminou: os prompts até o 41 estão mesclados (rebrand, formato final, documentação técnica em três idiomas, guia de uso, instalação pelo navegador). A próxima rodada está em docs/plans/PLANO-EXTENSOES.md: a extensão do SkillHNotes para Chrome, Edge e Firefox, com os mesmos arquivos do site e os arquivos da pessoa como fonte dos dados. As decisões D1 a D6 foram tomadas pelo time em 05/12/2026 (seção 12.1 do plano). Este prompt não escreve código: confere se o plano continua valendo depois de toda a rodada atual, atualiza o que mudou e registra o que falta decidir.

Tarefa: Conferir as pré-condições, verificar de novo as regras das lojas e das APIs usadas, confirmar com o dono do projeto os itens da seção 12.2 do plano e deixar o plano e os Prompts 43 a 49 prontos para executar.

## 1. Pré-condições (parar se alguma falhar)
- Os prompts até o 41 estão com "Feito" marcado e mesclados na main; `npm run check` passa.
- Ler docs/plans/PLANO-EXTENSOES.md inteiro, CLAUDE.md, docs/en/README.md (índice), docs/en/architecture.md, sw.js, manifest.json e o service worker (aviso de versão do Prompt 40). Não há instalador para computador (Decisão 34): a porta js/platform/, o script scripts/package/ e o lançamento por tag nascem nesta rodada (Prompts 43 e 45).
- Conferir a seção 16 do plano ("Pontos da rodada atual que afetam esta"): o que o Prompt 40 fez sobre o aviso de versão e o que o rebrand (Prompt 32) decidiu sobre o endereço. Anotar o que os Prompts 43 a 49 precisam ajustar.
- Os nomes do código estão em inglês desde o Prompt 16 (feito) (lista em prompts/nomes.md): trocar no plano e nos prompts os nomes antigos (por exemplo, `situacaoRevisoes`, `versaoConteudo`, `ARQUIVOS_APP`) pelos nomes reais.

## 2. Verificar de novo (as regras mudam; o plano foi escrito em 05/12/2026)
Para cada item, registrar no plano a fonte oficial, a data da consulta e o que mudou:
- Chrome Web Store: taxa de registro, política de código remoto, práticas de privacidade, `sidePanel`.
- Microsoft Edge Add-ons: se continua aceitando o pacote do Chrome, sem custo.
- Firefox Add-ons: `data_collection_permissions`, revisão de bibliotecas de terceiros, `sidebar_action`, fundo (background) no MV3, `storage.session`.
- APIs: `alarms`, `notifications`, `contextMenus`, Web Speech nas páginas da extensão e o CORS do Hugging Face para baixar o modelo do Kokoro sem `host_permissions`.
Se alguma mudança invalidar uma decisão (D1 a D6) ou uma recomendação do plano, propor a correção ao dono do projeto antes de seguir.

## 3. Confirmar com o dono do projeto
- Titular das contas das três lojas e quem paga a taxa única da Chrome Web Store (D2).
- O `id` fixo da extensão no Firefox (formato `nome@domínio`).
- Se alguma das decisões D1 a D6 mudou. Aguardar as respostas.

## 4. Registro
- docs/plans/PLANO-EXTENSOES.md: fontes conferidas (com data), nomes atualizados e as respostas da seção 12.2; remover o aviso "plano para o futuro" e marcar a rodada como em execução.
- Ajustar o texto dos prompts/57 a 63 ao que mudou, mantendo a numeração, e registrar as decisões novas em DECISOES.md. No Notion, só a lista de conferência (Decisão 34).
- CLAUDE.md: trocar a linha "não implementar antes do Prompt 41" pelas regras desta rodada (mesmos arquivos do site e porta js/platform/, permissões mínimas, agenda sem conteúdo em storage.local, avisos nos 8 idiomas, credenciais fora do repositório).
- Documentação técnica: só se uma decisão mudar algo já descrito (três idiomas, no mesmo PR).

## Validação
`npm run check`.

## Git
- Branch: `docs/abertura-extensoes`.
- Commit: `docs: open the browser extensions round`.
- Abrir PR contra a main, com a versão nova (só documentação: sobe o último número) e o CHANGELOG. Não fazer push sem autorização.

## Relatório final
Pré-condições, o que mudou nas regras (com fontes e datas), respostas do dono do projeto, ajustes nos Prompts 43 a 49 e pendências.
```
