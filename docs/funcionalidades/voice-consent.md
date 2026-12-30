# Autorização de vozes online

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Áudio

| Ficha    |                                                                                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                |
| Acesso   | Automático, antes da primeira fala com uma voz online ou de origem incerta (escolha automática, manual ou "Testar voz")                                   |
| Módulos  | [`ui/voiceConsent.js`](../../js/ui/voiceConsent.js), [`audio/voices.js`](../../js/audio/voices.js)                                                        |
| Testes   | [`voice-consent.test.js`](../../tests/voice-consent.test.js), [`e2e/voices.spec.js`](../../e2e/voices.spec.js)                                            |
| Decisões | 89                                                                                                                                                        |
| Origem   | [Estabilização 05](https://github.com/Joshpcbrrj/projeto-palavras/blob/c145d36456b17c3799548a03769f86bcbd12b8a4/prompts/estabilizacao/feitos/05-vozes.md) |

## Objetivo

Manter a melhor voz por padrão sem enviar o texto a um fornecedor sem a pessoa saber.

## Fluxo normal

1. O diálogo "Permitir o uso de vozes online?" diz se a voz é online ("A voz selecionada, {voice}, é online.") ou se o navegador não informou ("O navegador não informou se a voz selecionada é local.").
2. Avisa: "Para gerar o áudio, o navegador pode enviar o texto ao fornecedor da voz. Sua escolha vale só para esta visita."
3. Opções: "Permitir vozes online", "Usar voz local (nome)" quando há uma compatível, "Estudar sem áudio" e "Cancelar".

## Alternativas e cancelamento

Cancelar ou Esc interrompe o pedido atual sem registrar escolha. A próxima fala pergunta de novo. Durante o estudo ou a leitura, o Esc fecha só o diálogo: a sessão continua onde estava.

## Regras

- A escolha vale durante a visita e não é guardada: recarregar a página pergunta de novo.
- Recusar não insiste.

## Privacidade

É o controle de privacidade das vozes. README, SECURITY e `docs/FILOSOFIA-DO-APP.md` dizem o mesmo (Decisão 89).

## Acessibilidade e idiomas

Diálogo por `openDialog`, com o foco em "Cancelar" ao abrir e de volta em quem pediu ao fechar. Com ele aberto, os atalhos do estudo e do leitor (Espaço, setas, Enter e Esc) não agem na tela por trás. Testado com axe nos temas claro e escuro. Textos nos 8 idiomas.
