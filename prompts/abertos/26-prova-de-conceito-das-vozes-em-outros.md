# PROMPT 26 — Prova de conceito das vozes em outros idiomas (TTS)

**Critério da revisão de qualidade (Decisão 94)** — Definir critérios mensuráveis de qualidade, privacidade, memória e tempo para aceitar ou rejeitar vozes.

- [ ] Feito

```txt
Escopo: prova isolada e relatório, sem tocar no app. Fica para depois: integração (Prompt 27).

Contexto: Projeto "Aprendendo Palavras". Seção 8 do docs/plans/PLANO-DE-MELHORIAS.md (etapas J4, J6, M1, M3 e M4) e Decisão 17. Hoje o MP3 usa o Kokoro (`kokoro-js@1.2.1`), que só gera inglês. O plano já tem a pesquisa documental (Supertonic Web direto, Supertonic via sherpa-onnx WASM, Piper) e os critérios objetivos de aprovação.

Tarefa: Testar, fora do app, se algum motor gera MP3 com qualidade aceitável nos idiomas pretendidos (inglês, espanhol, português, francês, japonês, chinês e russo) e entregar uma decisão para o dono do projeto. Este prompt não muda o app de produção.

## 1. Levantamento antes de começar
- Ler a seção 8 inteira do plano (evidências, matriz, critérios de aprovação, licenças) e o fluxo atual em js/audio/export/ (Worker de TTS que devolve PCM e taxa, encoder MP3 em Worker).
- Conferir versões, licenças e tamanhos atuais de cada candidato (podem ter mudado desde 01/12/2026).
- Pedir autorização antes de baixar qualquer modelo ou runtime (nome, origem e tamanho).
- Apresentar o plano da prova (candidatos, idiomas, frases de teste, aparelhos) e aguardar aprovação.
- As extensões (docs/plans/PLANO-EXTENSOES.md, Prompts 45 a 48) abrem o mesmo app numa aba e no painel lateral: anotar, para cada motor, se há algo que impediria o uso lá (código remoto, WASM com `wasm-unsafe-eval`).

## 2. Prova isolada
- Página de teste numa pasta própria (por exemplo, `poc/tts/`), fora de `js/` e de ARQUIVOS_APP, que não vai para o menu do app. Avaliar com o dono do projeto se a pasta é mesclada na main (o site publica a main) ou fica só na branch; por padrão, só o relatório vai para a main.
- Para cada motor + caminho + idioma + voz: download e inicialização, geração de uma frase representativa, reprodução e conversão para MP3 pelo encoder atual (PCM e taxa), tempos frio e quente, tamanho transferido, memória e resposta da tela, cancelamento e falha de rede.
- Medir em computador (Chrome e Edge) e num Android real com Chrome. iOS à parte, se houver aparelho.
- Avaliação auditiva: preparar as amostras e pedir ao dono do projeto (ou a falantes que ele indicar) para ouvir e registrar o resultado. Sem avaliação, a qualidade fica "Não avaliada".

## 3. Resultado
- Relatório em `docs/TTS-POC.md` com a matriz completa (uma linha por motor + caminho + idioma + voz), versões fixadas, medições, licenças e proveniência. (O Prompt 34 leva o relatório para a documentação técnica.)
- Atualizar a seção 8 do plano: J4 e os critérios cumpridos; J6 só com a aprovação do dono do projeto.
- Recomendação: lista das combinações que passaram em todos os critérios, ou "nenhuma aprovada". O dono do projeto decide; o Prompt 27 segue a decisão.

## Validação
`npm run check` (o app não muda). Amostras de áudio guardadas fora do repositório, salvo pedido do dono do projeto.

## Git
- Branch: `docs/tts-poc`.
- Commit: `docs: add multilingual TTS proof of concept report`.
- Abrir PR contra a main, com a versão nova (Decisão 15). Não fazer push sem autorização.

## Relatório final
Candidatos testados, matriz, aparelhos, medições, avaliação auditiva, licenças, recomendação e a decisão do dono do projeto.
```
