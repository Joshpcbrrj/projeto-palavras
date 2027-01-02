# PROMPT 36 — READMEs em três idiomas e histórico do projeto

**Critério da revisão de qualidade (Decisão 94)** — Tratar links dos READMEs futuros como exemplos até os destinos existirem. Preservar o histórico.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** As seções "De onde vieram as ideias" e "Referências e easter eggs" estão em `docs/FILOSOFIA-DO-APP.md` desde a Decisão 63, e o README só tem o link. A lista de referências foi reaberta (a parte "Referências novas" é rascunho, que o dono do projeto reescreve à mão no fim do projeto). As versões em inglês e espanhol seguem esse arquivo, depois da revisão do dono do projeto. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: três READMEs e histórico. Fica para depois: links do guia (Prompt 38), dos vídeos (Prompt 39) e da instalação (Prompt 40).

Contexto: Projeto SkillHNotes. Decisões 7 e 26. O rebrand (Prompt 32), a remoção dos formatos antigos (Prompt 33) e a documentação técnica (Prompts 34 e 35) já estão na main. O guia de uso (Prompts 37 e 38), os vídeos (Prompt 39) e a instalação pelo navegador (Prompt 40) vêm depois e acrescentam os próprios links; a revisão final (Prompt 41) confere tudo.

Tarefa: Criar os três READMEs principais, com as mesmas informações, e o histórico do projeto.

## 1. Levantamento antes de editar
- Ler o README.md atual, o CHANGELOG.md, o docs/plans/PLANO-DE-MELHORIAS.md, docs/ e o histórico de commits (git log).
- Ler o README do repositório syllabook do dono do projeto, que é o modelo de abertura.

## 2. READMEs (Decisão 7)
- `README.md` (inglês, padrão), `README.pt-BR.md` e `README.es.md`, com as mesmas seções.
- Cada um começa com o ícone e o nome do app, a escolha de idioma (**English** | [Português](README.pt-BR.md) | [Español](README.es.md), com o idioma atual em negrito e os outros como link), os selos (testes, versão, licença) e o banner.
- Seção "Filosofia" logo depois do banner, traduzindo a do README atual: feito com carinho para a comunidade, material único e pessoal, e os três princípios (educação, estilo e liberdade; Decisão 37).
- Seções: o que é o app; dois jeitos de estudar (Caderno ou lições avulsas); quais arquivos guardar, com o JSON como arquivo principal e o JSON puro sempre disponível para download; recuperação, com a lista exata do que se perde; revisão do Caderno pelos modos de estudo; fonética, dicionários e créditos; escrita da interface em japonês; escolha do trecho; vozes e idiomas do MP3 (Prompt 27); piso de navegadores (Prompt 23, feito); privacidade.
- Seção "Documentação técnica": uma explicação curta (para quem quer entender o projeto, estudar o código ou contribuir) e o link para o índice do seu idioma (docs/en/README.md, docs/pt-BR/README.md ou docs/es/README.md).
- Seção "De onde vieram as ideias" (Decisão 46), antes de "Referências e easter eggs", com o mesmo tom: cada personagem ligado a uma ideia do app. As falas citadas (Kakashi, Orochimaru, Vampira, Kevin Levin, Kurapika, Cell, Brainiac e Amazo) usam a versão oficial da dublagem ou da legenda em inglês e em espanhol, conferida na fonte (registrar qual); sem confirmação, a ideia entra sem aspas. Na lista de easter eggs, usar as falas originais conhecidas: "Frankly, my dear, I don't give a damn." (_Gone with the Wind_, 1939) "My precious" (Gollum, _The Lord of the Rings_) e "That's all, folks!" (Looney Tunes), e as versões oficiais em espanhol, conferidas na fonte. Das músicas (Tears for Fears, BTS, RBD, Oruam, Renato Russo, Charlie Brown Jr., Lil Peep, ZAZ, Silverchair, Metallica, Megadeth, Steve Vai, Marty Friedman, Forfun e _We Are the World_), só o título e a ideia, sem trechos da letra. Sem links na seção, que é uma brincadeira no fim do README. Manter as quatro partes da seção ("Na playlist", "Na estante e na tela", "Na fé e nos antigos" e "O seu caderno", com a ilustração docs/img/caderno-e-maca.svg). Nomes oficiais: Kakashi Hatake, Marshall D. Teach (Blackbeard / Barbanegra), All For One, Rogue / Pícara (X-Men), Kevin Levin (Kevin 11), Chrollo Lucilfer, Yu Otosaka, Kurapika, Orochimaru, Cell, Brainiac e Amazo.
- Seção "Referências e easter eggs" no fim, traduzida com o mesmo tom leve do README atual. Adaptar as falas: a do Will (Fresh Prince of Bel-Air), que na dublagem brasileira é "Eu vou pra Disneylândia!", deve ser conferida no episódio original em inglês e na dublagem em espanhol antes de entrar (registrar a fonte; sem confirmação, usar uma frase descritiva sem aspas). Gênesis 11:1 em traduções de domínio público: em inglês, a King James ("And the whole earth was of one language, and of one speech."); em espanhol, a Reina-Valera 1909 ("Era entonces toda la tierra de una lengua y unas mismas palabras."). Kakashi e Kuroro ficam com os nomes de cada idioma (Chrollo Lucilfer em inglês).
- Não descrever funcionalidades que não existem. Não prometer uso offline. Sem links para o que ainda não existe (guia, vídeos, instalação).

## 3. Histórico
- Criar o histórico do projeto (`project-history.md`) nas três pastas de idioma de docs/, com base no histórico real de commits e no CHANGELOG, e o link nos índices. Não inventar versões nem datas. O teste do Prompt 35 passa a cobrir o arquivo novo.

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
