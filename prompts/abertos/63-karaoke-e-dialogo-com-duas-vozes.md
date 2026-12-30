# PROMPT 63 — Karaokê com letras sincronizadas e diálogo com duas vozes

**Critério da revisão de qualidade (Decisão 94)** — Reutilizar tempos e camadas anteriores. Testar versos sem marcação e tempo fora de ordem.

- [ ] Feito

> **Ajuste da Decisão 114 (30/12/2026):** o [Prompt 11e](11e-tocar-junto-com-a-gravacao.md) já toca no app um MP3 que a pessoa escolhe, sem enviar nem guardar. No ciclo que reescrever este prompt, decidir se o karaokê reaproveita esse tocador (questão [14](../decisoes/14-musica.md), M8). Baixar ou buscar o áudio continua fora.

```txt
Escopo: (1) modo karaokê: com uma letra em .lrc, cada verso acende no tempo da música original, que a pessoa toca no player dela; (2) diálogo com duas vozes: em legendas e roteiros com falas marcadas, cada personagem ganha uma voz diferente. Fica fora: tocar, baixar ou sincronizar o áudio original dentro do app e reconhecimento de fala.

Contexto: Projeto SkillHNotes. Decisões 37, 39, 41, 42 e 43. Os prompts anteriores a este na fila já estão concluídos. O Prompt 20 já lê letras .lrc com o tempo de cada verso e legendas SRT e VTT com o tempo de cada fala, e o Prompt 24 mostra as camadas do texto (forma latina, original e tradução). Quem estuda com música quer cantar junto no ritmo certo; quem estuda com filmes e diálogos entende melhor quando cada personagem tem uma voz.

Tarefa: Criar o modo karaokê e o diálogo com duas vozes, reaproveitando os tempos e as falas que o app já lê.

## 1. Levantamento antes de editar
- Ler a leitura de .lrc, SRT e VTT (Prompt 20), as camadas do texto (Prompt 24), o leitor com realce e a escolha de voz (js/audio/). Conferir quantas vozes por idioma existem em cada sistema. Apresentar o plano e aguardar aprovação.

## 2. Modo karaokê
- Com um material que tem tempos por verso (.lrc ou legenda), o botão "Karaokê" mostra um cronômetro com Começar, Pausar e um ajuste fino de atraso (para alinhar com o player da pessoa). Cada verso acende no seu tempo, com as camadas ligadas (forma latina em cima, tradução embaixo).
- O áudio original não passa pelo app: a pessoa dá play no player dela e no karaokê ao mesmo tempo. O modo explica isso na primeira vez.
- Teclas para avançar e voltar um verso e ajustar o atraso; prefers-reduced-motion respeitado.

## 3. Diálogo com duas vozes
- Em legendas com nomes ou marcas de fala ("JOÃO:", "- " no começo, tags de voz do VTT) e em texto colado no formato "Nome: fala", cada personagem recebe uma voz do idioma, se o aparelho tiver mais de uma. A pessoa pode trocar a voz de cada personagem.
- Com uma voz só, todas as falas usam a mesma voz, e o nome do personagem aparece em destaque. A escolha das vozes vai nas preferências de estudo do arquivo gerado (Decisão 20).
- No PDF e no EPUB, o nome do personagem aparece antes de cada fala.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: cronômetro (começar, pausar, atraso positivo e negativo), verso aceso no tempo, material sem tempos (botão escondido), teclado, reconhecimento das falas nos formatos de legenda e no "Nome: fala", uma e várias vozes, troca de voz por personagem, preferências no arquivo, nome no PDF e no EPUB, textos nos 8 idiomas e teste de ponta a ponta.

## Validação
`npm run check` e EPUBCheck sem erros. Conferir o karaokê com uma música tocando em outro aplicativo e o diálogo com duas vozes no Windows e no Android.

## Git
- Branch: `feat/karaoke-e-dialogo`.
- Commit: `feat: add karaoke mode and two-voice dialogues`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Karaokê (sincronia e atraso), diálogo (formatos reconhecidos, vozes por sistema), testes e limitações.
```
