# PROMPT 4 — Modelo De Dados Do Caderno E Revisão Espaçada

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Fase P3 do PLANO-DE-MELHORIAS.md.

Pré-requisito: Prompt 2 concluído.

Tarefa: Criar a estrutura de dados do Caderno de Estudos e as funções puras de revisão espaçada. Nesta etapa, sem interface e sem geração de PDF ou EPUB.

## 1. Levantamento antes de criar
- Ler `js/config.js` (`ETAPAS_REVISAO`), `js/pdf/format.js` (pacote dos materiais) e o cálculo de revisão já existente em js/pdf/ e js/study/.
- Reutilizar `ETAPAS_REVISAO = [1, 3, 7, 14, 30, 60]`. Não criar outra escada em paralelo.
- Se achar necessário mudar a escada, pare e pergunte antes.

## 2. Estrutura
- Metadados: `versao` (formato), `versaoConteudo` (começa em 1 e soma 1 a cada incremento), `id`, `titulo`, `idioma`, `criador` (opcional), `imagemCapa` (opcional), `dataCriacao`, `dataAtualizacao`.
- `sessoes`: `id`, `modo`, `titulo`, `dataCriacao`, `dataRevisao`, `etapaRevisao`, `conteudo`.
- `conteudo` usa o mesmo pacote de js/pdf/format.js (itens, contextos, significados, notas, favoritos, marcações, tradução e progresso por item). Não criar um segundo modelo de material (P3a).
- Datas no formato `YYYY-MM-DD`.
- A estrutura precisa permitir as operações do Gerenciar Caderno (Prompts 17 a 19): remover e reordenar lições (sessões) e itens, mudar a data de revisão de uma lição e marcar itens como fáceis ou difíceis pelo `nivel` do progresso por item (`forte` = fácil, `fraca` = difícil). A ordem das lições é a ordem do array `sessoes`. As operações em si ficam para o Prompt 17.

## 3. Funções em `js/study/caderno.js`
Escolher `js/study/` porque a pasta já agrupa a lógica de sessão. Justificar se escolher outra.

- `criarNovoCaderno(metadados, sessaoAtual)`: cria o objeto e a primeira sessão. Primeira revisão em 1 dia.
- `incrementarSessao(caderno, sessaoAtual)`: retorna um novo objeto. Não modifica o original. Não sobrescreve sessões. Soma 1 em `versaoConteudo` e atualiza `dataAtualizacao`.
- `calcularProximaRevisao(etapaAtual, acertou, dataRevisao)`: retorna nova etapa e nova data, calculadas a partir da data da revisão realizada.
- `validarCaderno(objeto)`: recusa com mensagem clara um JSON inválido ou de outra versão do formato (P3c). Sem leitura de versões anteriores nem migração.

## 4. Regras
- Ao acertar, avança uma posição em `ETAPAS_REVISAO`. No último intervalo, permanece nele.
- Ao errar, volta para a etapa 0 e a revisão é em 1 dia.
- Identificadores únicos (use `crypto.randomUUID()` se o navegador suportar).
- Datas sem problemas de fuso horário. Testar mudança de mês e de ano.
- Erros claros para dados inválidos.

## 5. Testes
Criação, inclusão de sessões, preservação das anteriores, `versaoConteudo`, identificadores únicos, cada etapa da escada, erros em todas as etapas, mudança de mês e de ano, datas inválidas, etapas inválidas, versão de formato diferente recusada e garantia de não modificar os objetos originais.

## 6. Documentação
Criar `docs/FORMATO-CADERNO.md` com o esquema, a relação entre JSON, PDF e EPUB e as regras de revisão.
Registrar no PLANO-DE-MELHORIAS.md a fase P8 — Gerenciar Caderno (Decisão 8): P8a operações puras (apagar lição e itens, reordenar, data de revisão, fácil/difícil); P8b Gerenciar Caderno (PDF), com visualizador de páginas; P8c Gerenciar Caderno (EPUB), com visualizador de capítulos; P8d menu da tela inicial dividido em PDF e EPUB; P8e testes. Atualizar o mapa de situação e o fluxo de dados da seção 4A.

## Validação
`npm run check`.

## Git
- Branch: `feat/caderno-modelo`.
- Commit: `feat: implement study notebook data model and review logic`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Estrutura criada, funções, regras, testes e resultados.
```
