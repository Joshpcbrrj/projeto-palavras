# PROMPT 35 — Documentação técnica (2/2): português, espanhol e teste das três pastas

**Critério da revisão de qualidade (Decisão 94)** — Verificar paridade de exemplos, âncoras e campos nas três línguas. Preservar índice, páginas individuais de funcionalidades, matrizes e verificações da Estabilização 12–13.

- [ ] Feito

```txt
Escopo: traduções da documentação técnica e o teste das três pastas.

Contexto: Projeto SkillHNotes. Decisão 26. O Prompt 34 criou a documentação técnica em inglês (fonte) em docs/en/.

Tarefa: Traduzir a documentação técnica para português (docs/pt-BR/) e espanhol (docs/es/) e criar o teste que mantém as três pastas iguais.

## 1. Traduções
- Os mesmos arquivos e a mesma estrutura de docs/en/, com os mesmos nomes de arquivo. Tradução natural, com a terminologia da interface de cada idioma; nomes de funções, arquivos e comandos ficam como no código.
- Cada arquivo traduzido diz, no começo, de qual versão do original ele foi traduzido (propor o formato, por exemplo um comentário com a versão do app).
- Atualizar docs/README.md com os três idiomas.

## 2. Teste das três pastas
- Teste automatizado que confere: os mesmos arquivos em en/, pt-BR/ e es/; todos os links relativos de docs/ e dos READMEs apontando para arquivos que existem (e âncoras, se for simples); cada índice com o link de todos os arquivos da sua pasta; e a versão de origem de cada tradução igual à do original (se o formato da seção 1 for aprovado).
- Roda no `npm run check` e na CI.

## 3. Regras
- CLAUDE.md e contributing.md: a documentação técnica é escrita primeiro em inglês, e o mesmo PR atualiza o português e o espanhol.

## Validação
`npm run check`. Conferir os três índices no GitHub.

## Git
- Branch: `docs/documentacao-tecnica-traducoes`.
- Commit: `docs: translate technical documentation to Portuguese and Spanish`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Arquivos traduzidos, teste criado, regras e limitações (sem revisão de falante nativo, se for o caso).
```
