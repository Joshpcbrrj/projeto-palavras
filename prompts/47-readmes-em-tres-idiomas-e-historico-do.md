# PROMPT 47 — READMEs em três idiomas e histórico do projeto

- [ ] Feito

```txt
Escopo: três READMEs e histórico. Fica para depois: links do guia (49), dos vídeos (50) e da instalação (51).

Contexto: Projeto LLBY. Decisões 7 e 26. O rebrand (Prompt 43), a remoção dos formatos antigos (Prompt 44) e a documentação técnica (Prompts 45 e 46) já estão na main. O guia de uso (Prompts 48 e 49), os vídeos (Prompt 50) e a instalação pelo navegador (Prompt 51) vêm depois e acrescentam os próprios links; a revisão final (Prompt 52) confere tudo.

Tarefa: Criar os três READMEs principais, com as mesmas informações, e o histórico do projeto.

## 1. Levantamento antes de editar
- Ler o README.md atual, o CHANGELOG.md, o PLANO-DE-MELHORIAS.md, docs/ e o histórico de commits (git log).
- Ler o README do repositório syllabook do dono do projeto, que é o modelo de abertura.

## 2. READMEs (Decisão 7)
- `README.md` (inglês, padrão), `README.pt-BR.md` e `README.es.md`, com as mesmas seções.
- Cada um começa com o ícone e o nome do app, a escolha de idioma (**English** | [Português](README.pt-BR.md) | [Español](README.es.md), com o idioma atual em negrito e os outros como link), os selos (testes, versão, licença) e o banner.
- Seção "Filosofia" logo depois do banner, traduzindo a do README atual: feito com carinho para a comunidade, material único e pessoal, e os três princípios (educação, estilo e liberdade; Decisão 37).
- Seções: o que é o app; dois jeitos de estudar (Caderno ou lições avulsas); quais arquivos guardar, com o JSON como arquivo principal e o JSON puro sempre disponível para download; recuperação, com a lista exata do que se perde; revisão do Caderno pelos modos de estudo; fonética, dicionários e créditos; escrita da interface em japonês; escolha do trecho; vozes e idiomas do MP3 (Prompt 39); piso de navegadores (Prompt 23); privacidade.
- Seção "Documentação técnica": uma explicação curta (para quem quer entender o projeto, estudar o código ou contribuir) e o link para o índice do seu idioma (docs/en/README.md, docs/pt-BR/README.md ou docs/es/README.md).
- Não descrever funcionalidades que não existem. Não prometer uso offline. Sem links para o que ainda não existe (guia, vídeos, instalação).

## 3. Histórico
- Criar o histórico do projeto (`project-history.md`) nas três pastas de idioma de docs/, com base no histórico real de commits e no CHANGELOG, e o link nos índices. Não inventar versões nem datas. O teste do Prompt 46 passa a cobrir o arquivo novo.

## 4. Documentação
- Conferir os links entre os três READMEs e para docs/. Entrada no CHANGELOG com a versão nova (Decisão 15).

## Validação
`npm run check` (inclui o teste de links). Abrir os três READMEs no GitHub e conferir que têm as mesmas seções.

## Git
- Branch: `docs/readmes-idiomas`.
- Commit: `docs: add English, Portuguese and Spanish READMEs and project history`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Os três READMEs, seções, histórico, links conferidos e limitações.
```
