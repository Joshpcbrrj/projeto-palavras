# PROMPT 11e — Tocar junto com a gravação da pessoa

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em duas partes, uma por PR.

## Objetivo

A pessoa escolhe um MP3 do aparelho, marca as trocas de acorde enquanto ouve e pratica com a cifra acompanhando a gravação.

## Pré-condições e dependências

Depende dos Prompts 11c e 11d. A posição, depois do 1.0, está confirmada; falta responder na [questão 14](../decisoes/14-musica.md) como reconhecer a mesma gravação (M7). Demo aprovada antes do código.

## Decisões

Valem 33, 37, 54, 61(b), 97 e 114. A Decisão 114 abre uma exceção à 43(a), em que o áudio original não passava pelo app: aqui, a pessoa escolhe o arquivo dela, e ele só toca no aparelho.

## Partes

1. **Ouvir e marcar.** Escolher o arquivo, tocar, marcar por batidas e corrigir.
2. **Praticar com a gravação.** A tela do 11d com o MP3, a velocidade e a repetição.

## Requisitos

### Arquivo

- **Decidido (resposta do dono, 30/12/2026):** o MP3 é só um apoio para acertar o tempo da música. Ele fica só na memória da visita. Não é enviado, não é guardado no navegador e não vai para o Caderno.
- **Decidido:** os tempos marcados vão no Caderno e valem para todas as trilhas. Sem o MP3, a música continua útil com o som do app, e a tela pede o arquivo só quando a pessoa quer a gravação.
- **Decidido:** se a gravação escolhida depois parecer outra, o app avisa e deixa continuar.
- **Analisar:** o limite de duração e de memória, medido no perfil de celular. Preferir o elemento de áudio para tocar e decodificar só para a forma de onda.

### Marcar

- **Decidido:** com a cifra pronta, a pessoa toca a gravação e aperta um botão ou a barra de espaço a cada troca. O app grava o instante e passa para o próximo acorde.
- **Decidido:** o caminho inverso também existe: inserir um acorde no instante que está tocando.
- **Decidido:** corrigir arrastando, por teclado e por número; desfazer e refazer; remarcar só um trecho.
- **Decidido:** a barra de espaço marca só enquanto o modo de marcação está ligado e o foco não está num campo.
- **Analisar:** a compensação do atraso do toque e a forma de onda no celular.

### Praticar

- **Decidido:** velocidade sem mudar o tom, quando o navegador permitir, repetição de trecho e volumes separados da gravação e do metrônomo.
- **Decidido:** o metrônomo segue os pontos marcados, inclusive quando o andamento da gravação varia.

### Parar e perguntar

Biblioteca nova, outro formato de áudio e qualquer identificação da gravação além da aprovada.

## Privacidade e acessibilidade

A tela diz que o arquivo não sai do aparelho. Tudo que se faz arrastando tem alternativa por teclado. O tempo aparece em texto. 320 px e 8 idiomas.

## Testes e aceite

- Marcar uma cifra inteira, corrigir dois pontos, salvar, reabrir sem o MP3 e escolhê-lo de novo.
- Outra gravação, arquivo inválido, grande demais e cancelamento: o Caderno não muda.
- Dez minutos de reprodução com pausa, avanço e troca de velocidade, com o desvio medido e o limite fixado no plano.
- O teste de privacidade cobre a tela: nenhum envio, nada em armazenamento.
- Ponta a ponta com axe, com um áudio próprio gerado para os testes.

## Documentação

A página da prática em `docs/funcionalidades/`, os `FORMATO-*` com os pontos de sincronização, a privacidade, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 114. Critério da revisão de qualidade (Decisão 94): troca rápida de arquivo, descarte ao sair e prova de que o áudio não é guardado.

## Encerramento

Branches `feat/recording-sync` e `feat/practice-with-recording`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 11f.
