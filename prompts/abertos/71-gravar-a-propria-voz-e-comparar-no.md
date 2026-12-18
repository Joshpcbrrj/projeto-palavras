# PROMPT 71 — Gravar a própria voz e comparar no shadowing

**Critério da revisão de qualidade (Decisão 94)** — Testar recusa de microfone, encerramento das faixas e descarte da gravação ao sair.

- [ ] Feito

```txt
Escopo: gravar, ouvir e comparar a própria voz, só na memória, com download opcional em MP3 (Decisão A7). Fica fora: reconhecimento de fala e nota de pronúncia.

Contexto: Projeto SkillHNotes. O shadowing existe no leitor de Textos e no modo Frases, e entra na revisão do Caderno (Prompt 22, feito). O MP3 é gerado num Worker com o encoder que já existe. O site não guarda nada, e nenhum áudio sai do aparelho.

Tarefa: Permitir que a pessoa grave a própria repetição de uma frase, ouça e compare com a voz do app.

## 1. Levantamento antes de editar
- Ler o shadowing (Texto e Frases), a reprodução por Web Audio, o Worker do MP3, a CSP do index.html e o que o Prompt 50 registrou sobre o microfone no Safari e no painel lateral das extensões. Apresentar o plano e aguardar aprovação.

## 2. Gravar e comparar
- Botão "Gravar minha voz" depois que a frase toca. MediaRecorder com getUserMedia, pedindo o microfone só no primeiro clique, com a explicação antes.
- "Ouvir a minha" e "Ouvir as duas" (a frase do app e depois a gravação). A gravação fica só na memória e é descartada ao passar de frase ou sair da tela.
- Opcional: "Baixar minha gravação" em MP3, decodificando com AudioContext e usando o Worker do MP3, com o nome no padrão do projeto.
- Sem MediaRecorder ou com o microfone negado: o botão não aparece ou explica o motivo, sem quebrar o shadowing.
- Atalhos de teclado que não interceptam a digitação e anúncio do estado (gravando, parado) para leitores de tela.

## 3. CSP, extensão e privacidade
- Ajustar a CSP só se preciso (por exemplo, `media-src blob:`), com o teste dela.
- Na extensão: conferir a permissão de microfone na aba e no painel lateral; onde não funcionar, esconder o botão e registrar.
- Página de privacidade (8 idiomas): a gravação não sai do aparelho e não é guardada.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Arquitetura, guia de uso, CHANGELOG com a versão nova. Marcar no plano.
- Testes: gravação simulada (MediaRecorder falso), descarte ao trocar de frase, microfone negado, recurso ausente, MP3 da gravação, CSP, textos nos 8 idiomas; ponta a ponta no Chromium com microfone falso (--use-fake-device-for-media-stream).

## Validação
`npm run check`. Testar com microfone real no Chrome, no Edge, no Firefox, no Safari do iPhone (se houver aparelho), no Chrome do Android e na extensão.

## Git
- Branch: `feat/gravar-voz`.
- Commit: `feat: record and compare your own voice in shadowing`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Onde funciona e onde não, formatos por navegador, CSP, privacidade, testes e limitações.
```
