# PROMPT 47 — Extensão (3/4): agenda opcional, alarmes e notificações

**Critério da revisão de qualidade (Decisão 94)** — Distinguir agenda optativa de armazenamento do conteúdo. Testar revogação e mudança de fuso.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Avisos só pela extensão e pelo `.ics` (Decisão 61a). Só contam as lições marcadas como "Estudar esta lição" e os Cadernos com modo de revisão (Decisão 53). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: agenda opcional sem conteúdo, alarmes e notificações. Fica para depois: avisos e lojas (Prompt 48).

Contexto: Projeto SkillHNotes. docs/plans/PLANO-EXTENSOES.md, seções 3, 5 e 7, e decisão D1: agenda local opcional, sem conteúdo, desligada por padrão, em `storage.local` (nunca `storage.sync`).

Tarefa: Guardar, se a pessoa ligar, só a agenda das revisões no navegador e avisar no horário escolhido quando houver lições atrasadas ou para hoje.

## 1. Levantamento antes de editar
- Ler js/platform/extension.js, a classificação das revisões (função única do painel), o card do Caderno e extension/background.js.
- Conferir `alarms` e `notifications` nos dois navegadores (alarmes depois de reiniciar o navegador, clique na notificação). Apresentar o plano e aguardar aprovação.

## 2. Agenda
- Formato interno da seção 5 do plano (versão própria; id, título e versão de cada Caderno; número e data de revisão de cada lição; preferências). Nunca itens, textos ou progresso.
- Desligada por padrão. Ao ligar, o aviso da seção 8 (fica só neste navegador; estudos em outro aparelho só aparecem depois de abrir o Caderno aqui).
- Atualizada pela porta sempre que um Caderno é aberto ou uma versão nova é baixada; mostra "Agenda atualizada em …". Função pura que monta a agenda a partir do Caderno, usando a classificação única das revisões.
- "Esquecer a agenda" apaga tudo. Desligar a agenda também apaga.

## 3. Alarmes e notificações
- Permissões `alarms` e `notifications`, com a justificativa para as lojas.
- Alarme diário no horário escolhido. O fundo calcula as lições atrasadas e para hoje a partir da agenda e mostra "Você tem N lições para revisar" (sem avisar quando não há nada). Opções: avisar das atrasadas, das de hoje, ou das duas.
- O clique abre o app na tela de revisão, com o aviso de que é preciso abrir o arquivo do Caderno (o app não guarda o Caderno).
- Recriar o alarme em `onStartup` e `onInstalled`. O fundo não guarda estado em variáveis.
- Resumo da agenda na janela rápida.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas (avisos, notificações, configurações). Documentação técnica (três idiomas), guia de uso (8 idiomas), página de privacidade e CHANGELOG com a versão nova.
- Testes: agenda montada sem conteúdo (conferir que nenhum item ou texto entra), atualização ao abrir e ao baixar, Caderno mais antigo não sobrescreve um mais novo (pela versão do conteúdo), esquecer e desligar apagam, cálculo de atrasadas e de hoje na virada do dia, notificação só com lições pendentes, alarme recriado, clique abrindo a tela certa, textos nos 8 idiomas.

## Validação
`npm run check`. No Chrome e no Firefox: ligar a agenda, abrir um Caderno com uma lição para amanhã, conferir a notificação no dia seguinte, com o navegador reiniciado no meio.

## Git
- Branch: `feat/extensao-agenda`.
- Commit: `feat: add optional review agenda and reminders to the extension`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Formato da agenda, o que fica guardado, comportamento dos alarmes em cada navegador, testes e limitações.
```
