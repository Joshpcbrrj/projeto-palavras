# Roteiro da demo

- Público: quem chega ao README do projeto e estuda inglês por conta própria.
- Problema reconhecido: transformar um texto próprio em material de prática dá trabalho.
- Tarefa mostrada: colar um texto em inglês e estudar suas frases como flashcards.
- Resultado visível: o app conta 3 frases e mostra cada uma em um cartão.
- Por que importa: o estudo parte do conteúdo que a pessoa escolheu.
- Destino e duração: README (GIF) e vídeo MP4 curto, de 10 a 30 segundos.
- Próximo passo de quem assiste: abrir o app e colar o próprio texto.

## Dados e preparação

- Dados fictícios: três frases genéricas, escritas no `storyboard.toml`. Sem conta nem login.
- Reinício: o app não guarda dados; cada gravação abre uma página nova.
- Fora da gravação (`[[setup]]`): áudio automático e ordem aleatória são desligados.
  A demo, portanto, não mostra a leitura em voz alta. Nenhuma resposta é simulada.
- O servidor é iniciado pelo próprio reshoot (`[app]` no `reshoot.toml`).

## Como regravar

Na raiz do repositório, em Linux ou WSL (no Windows deste projeto o `reshoot.exe`
foi bloqueado pela política de controle de aplicativos):

    reshoot preview demo/reshoot.toml    # prévia rápida
    reshoot run demo/reshoot.toml        # versão final
