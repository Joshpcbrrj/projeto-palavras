# PROMPT 29 — Revisão final de arquitetura e qualidade do código

**Critério da revisão de qualidade (Decisão 94)** — Manter a revisão abrangente. Alimentá-la com os mapas e achados dos ciclos anteriores.

- [ ] Feito

```txt
Escopo: revisão e refatoração sem mudar o comportamento, mais a lista do que muda de nome. Fica para depois: renomear (Prompt 32).

Contexto: Projeto "Aprendendo Palavras", antes da validação manual (Prompt 30) e do rebrand para SkillHNotes (Prompt 32). Decisões 3 e 25. A base de qualidade já foi feita no Prompt 15 (feito) (i18n por idioma, diálogo único, lógica fora das telas, testes mais rápidos, limite de cobertura revisto). Este prompt é a revisão final, sobre o código que cresceu desde então, e prepara o rebrand.

Tarefa: Diagnosticar a divisão do projeto e a qualidade do código, propor melhorias e, depois da aprovação, aplicá-las sem mudar o comportamento.

## 1. Diagnóstico (sem editar arquivos)
- Rodar `/cartographer:map` (grafo de dependências e diagramas, sem subagentes).
- Perguntar antes de rodar `/cartographer:audit`, que dispara vários revisores e consome muitos tokens. Rodar só com aprovação.
- Avaliar, com exemplos de arquivo e linha:
  - Divisão em pastas e módulos. Exemplo: js/contracts/package.js guarda o pacote usado também pelo EPUB, pelo progresso e pelo Caderno; avaliar se o formato deve ir para uma pasta própria.
  - Tamanho de arquivos e funções e responsabilidades misturadas. As telas maiores foram divididas no Prompt 2 (Decisão 68): conferir o que cresceu desde então (Bloco C e redesign) e olhar principalmente os módulos que o Prompt 2 deixou para cá, de formato, exportação e recuperação (js/pdf/exporter.js, js/pdf/notebook-recovery.js, js/study/notebook-recovery.js, js/epub/notebook-recovery.js), antes do 31 e do 32.
  - Duplicação entre PDF e EPUB, e entre material avulso e Caderno.
  - Acoplamento entre telas e serviços; funções puras separadas de efeitos (DOM, download, rede).
  - Padrões modernos: ES modules sem efeitos na importação, imutabilidade, async/await com tratamento de erro, nomes claros, sem código morto.
  - Testes: comportamento observável, fragilidade, cobertura por área. Cobertura o mais perto possível de 100%, sem comentários de ignorar cobertura.
  - O que o Prompt 15 (feito) registrou como "fica para o Prompt 29" no plano (Q3).
  - Testes de mutação (Stryker), opcional: propor um teste nos módulos puros (js/study/, js/contracts/package.js), medir o tempo e, se valer, um workflow semanal que não bloqueia o merge. Dependência nova só com aprovação.
- Inventário dos componentes (Decisão 130): o que vai ao navegador, as ferramentas de desenvolvimento, as Actions e os recursos externos (CDN, vozes, fontes), com origem, licença e versão declarada e carregada. Dizer quais o Dependabot acompanha e quais precisam de conferência manual. Problema de licença ou de segurança entra como achado priorizado.
- Preparar o rebrand: listar o que o Prompt 32 vai mudar (nome do app, `APP.id` e marcadores, campos e arquivos dos formatos que ainda têm nomes em português, como `sessoes` e `sessao-N.xhtml`), com os riscos de cada grupo. Os identificadores do código já estão em inglês desde o Prompt 16 (feito).
- Entregar um relatório com o mapa atual, problemas priorizados de P0 a P3 e uma proposta de reorganização (estrutura de pastas antes e depois). Aguardar aprovação.

## 2. Aplicação (somente após aprovação)
- Fazer as mudanças aprovadas em commits pequenos, um tema por commit.
- Comportamento igual: os testes passam a cada passo e a cobertura fica acima do limite da CI.
- Mover arquivos atualizando imports, `ARQUIVOS_APP` no sw.js e a documentação.
- Não mudar o nome do app nem os formatos aqui (Prompt 32).

## 3. Documentação
- Atualizar docs/ARQUITETURA.md com a estrutura nova e as regras de divisão.
- Registrar no docs/plans/PLANO-DE-MELHORIAS.md (fase Q, item Q3) o que foi feito e o que ficou para depois.

## Validação
- `npm run check`.
- Rodar `/code-review` no fim, sobre o diff do PR.
- Exportar e reabrir PDF, EPUB, progresso e Caderno no navegador; revisar e gerenciar um Caderno.

## Git
- Branch: `refactor/arquitetura-qualidade`.
- Commit final: `refactor: reorganize modules and improve code quality`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Diagnóstico, mudanças aplicadas, estrutura antes e depois, lista para o rebrand, itens do backlog que ficaram para depois, testes e cobertura.
```
