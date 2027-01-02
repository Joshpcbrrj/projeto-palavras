// @vitest-environment node
/**
 * CSS por área (Prompt 1, Decisões 67 e 82): os arquivos de `css/` são os trechos do antigo
 * `base.css`, `components.css` e `screens.css`, na mesma ordem, e cada um tem o seu `<link>`
 * no index.html e a sua linha no `APP_FILES` do sw.js.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { normalizedCss, readRepoFile, stylesheetPaths } from './helpers/stylesheets.js';

/**
 * Referência obtida antes da divisão (versão 3.42.0): os três arquivos antigos, normalizados
 * e juntos na ordem dos links. Quando um PR mudar uma regra de propósito (o redesign do
 * Prompt 28, a limpeza do Prompt 29, as telas novas), ele atualiza estes dois valores com o
 * que o teste mostrar na falha e explica a mudança no PR. Mudanças até aqui: o Prompt 3 (3.43.0)
 * trocou os painéis e os atalhos da tela inicial por "Criar conteúdo" e "Continuar" (home.css)
 * e criou o editor geral (content.css); a parte 1b (3.44.0) acrescentou o menu "Salvar avulso"
 * (content.css), o "Abrir conteúdo salvo" e a ajuda do Marcador (home.css); a parte 1c (3.45.0)
 * reduziu os ícones de "Criar conteúdo" de 44 para 32 px (home.css, Decisão 84d) e acrescentou a
 * tradução de cada trecho e a escolha do tipo do "Novo conteúdo" (content.css).
 */
// A Estabilização 05 (3.46.5) empilha as ações do diálogo de voz e permite nomes longos. A
// Estabilização 09 (3.47.0) acrescenta o painel do conflito e o diálogo de comparação das
// cópias do mesmo Caderno (conflicts.css). A Estabilização 11 (3.49.0) acrescenta a linha de
// estado do salvamento (components/save-status.css): 8 regras. A parte 2b do Prompt 3 (3.50.0)
// acrescenta o campo e a prévia da Nota de cada conteúdo (content.css): 6 regras. O Prompt 3a
// (3.50.1) tira do fluxo o aviso de erro sem texto (notebook.css): 1 regra. A 3.50.2 reserva duas
// linhas para a situação das vozes no seletor (components/form.css) e desliga a âncora da rolagem
// na configuração do estudo (study.css): 2 regras. O Prompt 4 (3.51.0) acrescenta a faixa e a tela
// do calendário de revisões (screens/calendar.css): 53 regras. O Prompt 4b (3.52.0) acrescenta a
// tela da fila do dia (screens/queue.css): 11 regras. A parte 2 dele (3.53.0) acrescenta a escolha e a
// resposta da sessão de erros (screens/queue.css): 6 regras. O Prompt 4c (3.55.0)
// acrescenta o resumo "O que vai em cada arquivo" dos downloads (notebook.css): 5 regras, e troca os
// ícones do botão de tema pelo sol e pela lua em SVG (layout/structure.css): 1 regra. A parte 3 dele
// (3.57.0) acrescenta o botão e o resultado de "Verificar arquivo" (components/file-check.css): 16
// regras. A parte 1 do Prompt 4e (3.57.3) troca a sombra de foco por um anel único em `outline`, com o
// token `--foco`, e reserva na rolagem o espaço da barra do celular e do anel nos diálogos: de 780 para 781 regras.
// A parte 4 (3.57.7) aumenta a célula do mês e compacta a barra dele até 400 px (screens/calendar.css) e
// desenha a seta do seletor de idioma (layout/structure.css): 3 regras. A parte 1a do Prompt 5 (3.58.0)
// acrescenta o visualizador de arquivos (screens/file-viewer.css): 33 regras. A parte
// 1b (3.59.0) acrescenta as páginas do PDF e do EPUB, as vistas e o progresso da leitura: 22 regras.
// A parte 2 (3.60.0) troca o subtítulo pelos destinos do trecho e pela seleção livre: 3 regras a mais.
// A 3.60.2 põe os botões do arquivo avulso embaixo do nome em qualquer largura e tira a regra que só
// valia até 760 px (screens/review.css): 3 regras a menos.
// A parte 1 do Prompt 6 (3.61.0) organiza os Cadernos abertos em grupos, deixa uma área de arquivos só
// (screens/review.css) e tira o estado vazio (components/empty-state.css): de 839 para 845 regras.
// A parte 2 (3.62.0) junta as duas telas do Gerenciar numa só (screens/manage.css): a ordem dos cartões,
// "Ver como PDF ou EPUB" e "Abrir outro Caderno" entram, a folga da prévia acima dos controles sai, e o
// material do EPUB deixa de herdar o cartão do app: de 845 para 853 regras.
// O segundo PR da parte 2 (3.63.0) acrescenta "Mais opções" nos diálogos (components/more-options.css) e
// os pares, as seções e os títulos deles (components/dialog.css): de 853 para 860 regras.
// A parte 3 (3.64.0) acrescenta os dois cartões de Idiomas (screens/home.css) e os grupos de "Guardar
// este estudo" (screens/study.css), deixa a lista do resultado quebrar a linha em tela estreita e tira
// o cabeçalho antigo das telas de estudo (layout/screen.css, screens/create.css): de 860 para 861 regras.
// O "Texto com tradução" (3.66.0, Decisão 125) acrescenta "Este Caderno recebe:" (screens/notebook.css), a
// grade de Idiomas em duas colunas (screens/home.css) e o lugar de "Estudar agora" (screens/content.css):
// de 861 para 867 regras.
// "Repetir só o que faltou" (3.67.0, Decisão 129) acrescenta a linha das marcas e a nota do treino no
// resultado (screens/study.css): de 867 para 869 regras.
const REFERENCE = Object.freeze({
  sha256: '44910607a209602d3fe23720297f6a4ed68e3a914dde15ad8505f21c1661fbfc',
  rules: 869,
});

const ROOT = path.resolve(import.meta.dirname, '..');

function cssFiles(folder = 'css') {
  return readdirSync(path.join(ROOT, folder)).flatMap((name) => {
    const relative = `${folder}/${name}`;
    if (statSync(path.join(ROOT, relative)).isDirectory()) return cssFiles(relative);
    return relative.endsWith('.css') ? [relative] : [];
  });
}

describe('CSS por área', () => {
  const links = stylesheetPaths();

  test('as regras, na ordem dos links, são as mesmas de antes da divisão', () => {
    const text = links.map(normalizedCss).join('');
    const found = {
      sha256: createHash('sha256').update(text).digest('hex'),
      rules: (text.match(/\{/g) ?? []).length,
    };
    expect(found).toEqual(REFERENCE);
  });

  test('cada arquivo de css/ tem um <link> no index.html, e cada link aponta para um arquivo', () => {
    expect([...links].sort()).toEqual(cssFiles().sort());
    expect(links.filter((file) => !existsSync(path.join(ROOT, file)))).toEqual([]);
  });

  test('o APP_FILES do sw.js lista os estilos na ordem dos links', () => {
    const sw = readRepoFile('sw.js');
    const cached = [...sw.matchAll(/'\.\/(css\/[^']+\.css)'/g)].map((m) => m[1]);
    expect(cached).toEqual(links);
  });

  test('os estilos ficam nas pastas por camada, sem @import em cadeia', () => {
    const folders = new Set(links.map((file) => file.split('/')[1]));
    expect([...folders].sort()).toEqual(
      ['base', 'components', 'layout', 'screens', 'settings', 'utilities'].sort()
    );
    expect(links.filter((file) => readRepoFile(file).includes('@import'))).toEqual([]);
  });

  test('os tokens de tema ficam em css/settings/tokens.css, o primeiro estilo carregado', () => {
    expect(links[0]).toBe('css/settings/tokens.css');
    const tokens = readRepoFile(links[0]);
    expect(tokens).toContain('--primaria:');
    expect(tokens).toContain(":root[data-theme='dark']");
  });
});
