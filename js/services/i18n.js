import { IDIOMA_INTERFACE_PADRAO, IDIOMAS_INTERFACE } from '../config.js';
import { settings } from './settings.js';

const CATALOGO = {
  'en-US': {
    'Pular para o conteúdo': 'Skip to content',
    'Cole, ouça e revise': 'Paste, listen, and review',
    'Alternar tema': 'Toggle theme',
    'Idioma da interface': 'Interface language',
    Início: 'Home',
    Texto: 'Text',
    Revisar: 'Review',
    'Aprendendo Palavras · código aberto (MIT)': 'Aprendendo Palavras · open source (MIT)',
    'O que você quer estudar?': 'What would you like to study?',
    'Seu conteúdo. Seu ritmo. Seu material de estudo.':
      'Your content. Your pace. Your study material.',
    'Transforme textos, frases e palavras em prática de escuta e arquivos para revisar quando quiser.':
      'Turn texts, sentences, and words into listening practice and files you can review anytime.',
    Textos: 'Texts',
    'Cole um texto para ouvir frase a frase': 'Paste a text and listen sentence by sentence',
    Frases: 'Sentences',
    'Cole um texto com frases para praticar': 'Paste sentences to practise',
    Palavras: 'Words',
    'Cole palavras soltas, uma por linha': 'Paste individual words, one per line',
    '📂 Abrir PDF ou arquivo para estudar/revisar': '📂 Open a PDF or file to study/review',
    'Estudar palavras': 'Study words',
    'Estudar frases': 'Study sentences',
    'Ler e ouvir': 'Read and listen',
    'Abrir arquivos': 'Open files',
    Original: 'Original',
    Tradução: 'Translation',
    'Marcar início A': 'Mark start A',
    'Marcar fim B': 'Mark end B',
    'Repetir seleção A–B': 'Repeat selection A–B',
    'Desativar repetição A–B': 'Stop A–B repeat',
    'Selecione A e B para repetir um trecho.': 'Select A and B to repeat a section.',
    'Pausa entre frases': 'Pause between sentences',
    'Repetir a frase atual': 'Repeat current sentence',
    'Modo shadowing (ocultar texto)': 'Shadowing mode (hide text)',
    'Mostrar texto': 'Show text',
    'Escada de velocidade · frase atual': 'Speed ladder · current sentence',
    'Velocidade por etapa': 'Speed by stage',
    'Primeira escuta': 'First listen',
    'Segunda escuta': 'Second listen',
    'Terceira escuta': 'Third listen',
    'Navegação principal': 'Main navigation',
    'Aprendendo Palavras — início': 'Aprendendo Palavras — home',
    'O app não carregou': 'The app did not load',
    'Isso pode acontecer logo depois de uma atualização. Clique abaixo para baixar a versão mais nova. Os PDFs baixados não são afetados.':
      'This can happen just after an update. Click below to load the latest version. Downloaded PDFs are not affected.',
    'Atualizar o app': 'Refresh the app',
    'Ative o JavaScript para usar o Aprendendo Palavras.':
      'Enable JavaScript to use Aprendendo Palavras.',
    'Seu material': 'Your material',
    'Cole seu texto aqui': 'Paste your text here',
    'Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.':
      'Type, paste, or open a text. Then listen, practise, and download a PDF to review.',
    Editar: 'Edit',
    Ouvir: 'Listen',
    Título: 'Title',
    'Idioma do texto': 'Text language',
    'Idioma da tradução': 'Translation language',
    'Tradução alinhada': 'Aligned translation',
    'Cole aqui o texto que você quer ouvir e estudar…':
      'Paste the text you want to listen to and study…',
    'Uma tradução por frase, na mesma ordem do texto.':
      'One translation per sentence, in the same order as the text.',
    'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.':
      'Optional. Enter one translation line for each sentence, in the same order.',
    '📎 Abrir texto ou legenda': '📎 Open text or subtitles',
    '🧹 Limpar': '🧹 Clear',
    '🎧 Ouvir texto': '🎧 Listen to text',
    'Exportar para estudar depois': 'Export for later study',
    'Próxima revisão': 'Next review',
    'Incluir a tradução no final do PDF': 'Include a translation at the end of the PDF',
    'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.':
      'An extra page with the translated text. Requires the browser translation API to be available.',
    '📦 Exportar kit (PDF + MP3)': '📦 Export study kit (PDF + MP3)',
    '📄 Exportar apenas PDF': '📄 Export PDF only',
    '🎵 Exportar apenas áudio MP3': '🎵 Export MP3 audio only',
    'Abrir arquivo para estudar ou revisar': 'Open a file to study or review',
    'Arraste os arquivos aqui ou clique para escolher': 'Drop files here or click to choose',
    'Nenhum arquivo aberto': 'No file open',
    'Cole suas palavras soltas': 'Paste individual words',
    'Cole um texto com frases': 'Paste sentences',
    '📎 Abrir arquivo .txt': '📎 Open a .txt file',
    '✨ Usar exemplo': '✨ Use an example',
    'Continuar →': 'Continue →',
    'Tem um PDF exportado pelo app? Use Revisar arquivo para retomar o estudo.':
      'Have a PDF exported by the app? Use Open files to continue studying.',
    'Pratique palavras em flashcards com pronúncia.': 'Practise words with audio flashcards.',
    'Pratique frases completas ouvindo a pronúncia de cada uma.':
      'Practise full sentences by listening to each one.',
  },
  'es-ES': {
    'Pular para o conteúdo': 'Saltar al contenido',
    'Cole, ouça e revise': 'Pega, escucha y repasa',
    'Alternar tema': 'Cambiar tema',
    'Idioma da interface': 'Idioma de la interfaz',
    Início: 'Inicio',
    Texto: 'Texto',
    Revisar: 'Repasar',
    'Aprendendo Palavras · código aberto (MIT)': 'Aprendendo Palavras · código abierto (MIT)',
    'O que você quer estudar?': '¿Qué quieres estudiar?',
    'Seu conteúdo. Seu ritmo. Seu material de estudo.':
      'Tu contenido. Tu ritmo. Tu material de estudio.',
    'Transforme textos, frases e palavras em prática de escuta e arquivos para revisar quando quiser.':
      'Convierte textos, frases y palabras en práctica auditiva y archivos para repasar cuando quieras.',
    Textos: 'Textos',
    'Cole um texto para ouvir frase a frase': 'Pega un texto y escúchalo frase por frase',
    Frases: 'Frases',
    'Cole um texto com frases para praticar': 'Pega frases para practicar',
    Palavras: 'Palabras',
    'Cole palavras soltas, uma por linha': 'Pega palabras sueltas, una por línea',
    '📂 Abrir PDF ou arquivo para estudar/revisar →':
      '📂 Abrir PDF o archivo para estudiar/repasar →',
    'Estudar palavras': 'Estudiar palabras',
    'Estudar frases': 'Estudiar frases',
    'Ler e ouvir': 'Leer y escuchar',
    'Abrir arquivos': 'Abrir archivos',
    Original: 'Original',
    Tradução: 'Traducción',
    'Marcar início A': 'Marcar inicio A',
    'Marcar fim B': 'Marcar final B',
    'Repetir seleção A–B': 'Repetir selección A–B',
    'Desativar repetição A–B': 'Desactivar repetición A–B',
    'Selecione A e B para repetir um trecho.': 'Selecciona A y B para repetir un fragmento.',
    'Pausa entre frases': 'Pausa entre frases',
    'Repetir a frase atual': 'Repetir la frase actual',
    'Modo shadowing (ocultar texto)': 'Modo shadowing (ocultar texto)',
    'Mostrar texto': 'Mostrar texto',
    'Escada de velocidade · frase atual': 'Escala de velocidad · frase actual',
    'Velocidade por etapa': 'Velocidad por etapa',
    'Primeira escuta': 'Primera escucha',
    'Segunda escuta': 'Segunda escucha',
    'Terceira escuta': 'Tercera escucha',
    'Navegação principal': 'Navegación principal',
    'Aprendendo Palavras — início': 'Aprendendo Palavras — inicio',
    'O app não carregou': 'La aplicación no se ha cargado',
    'Atualizar o app': 'Actualizar la aplicación',
    'Ative o JavaScript para usar o Aprendendo Palavras.':
      'Activa JavaScript para usar Aprendendo Palavras.',
    'Seu material': 'Tu material',
    'Cole seu texto aqui': 'Pega tu texto aquí',
    'Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.':
      'Escribe, pega o abre un texto. Después escúchalo, practica y descarga un PDF para repasar.',
    Editar: 'Editar',
    Ouvir: 'Escuchar',
    Título: 'Título',
    'Idioma do texto': 'Idioma del texto',
    'Idioma da tradução': 'Idioma de la traducción',
    'Tradução alinhada': 'Traducción alineada',
    'Cole aqui o texto que você quer ouvir e estudar…':
      'Pega aquí el texto que quieres escuchar y estudiar…',
    'Uma tradução por frase, na mesma ordem do texto.':
      'Una traducción por frase, en el mismo orden del texto.',
    'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.':
      'Opcional. Escribe una línea de traducción por frase, en el mismo orden.',
    '📎 Abrir texto ou legenda': '📎 Abrir texto o subtítulos',
    '🧹 Limpar': '🧹 Limpiar',
    '🎧 Ouvir texto': '🎧 Escuchar texto',
    'Exportar para estudar depois': 'Exportar para estudiar después',
    'Próxima revisão': 'Próximo repaso',
    'Incluir a tradução no final do PDF': 'Incluir la traducción al final del PDF',
    '📦 Exportar kit (PDF + MP3)': '📦 Exportar kit (PDF + MP3)',
    '📄 Exportar apenas PDF': '📄 Exportar solo PDF',
    '🎵 Exportar apenas áudio MP3': '🎵 Exportar solo audio MP3',
    'Abrir arquivo para estudar ou revisar': 'Abrir archivo para estudiar o repasar',
    'Arraste os arquivos aqui ou clique para escolher':
      'Arrastra los archivos aquí o haz clic para elegir',
    'Nenhum arquivo aberto': 'Ningún archivo abierto',
    'Cole suas palavras soltas': 'Pega palabras sueltas',
    'Cole um texto com frases': 'Pega un texto con frases',
    '📎 Abrir arquivo .txt': '📎 Abrir archivo .txt',
    '✨ Usar exemplo': '✨ Usar ejemplo',
    'Continuar →': 'Continuar →',
    'Pratique palavras em flashcards com pronúncia.':
      'Practica palabras con tarjetas y pronunciación.',
    'Pratique frases completas ouvindo a pronúncia de cada uma.':
      'Practica frases completas escuchando la pronunciación de cada una.',
  },
  'fr-FR': {
    'Pular para o conteúdo': 'Aller au contenu',
    'Cole, ouça e revise': 'Collez, écoutez et révisez',
    'Alternar tema': 'Changer de thème',
    'Idioma da interface': "Langue de l'interface",
    Início: 'Accueil',
    Texto: 'Texte',
    Revisar: 'Réviser',
    'Aprendendo Palavras · código aberto (MIT)': 'Aprendendo Palavras · open source (MIT)',
    'O que você quer estudar?': 'Que souhaitez-vous étudier ?',
    'Seu conteúdo. Seu ritmo. Seu material de estudo.':
      'Votre contenu. Votre rythme. Votre matériel.',
    'Transforme textos, frases e palavras em prática de escuta e arquivos para revisar quando quiser.':
      'Transformez textes, phrases et mots en exercices d’écoute et en fichiers à réviser quand vous le souhaitez.',
    Textos: 'Textes',
    'Cole um texto para ouvir frase a frase': 'Collez un texte et écoutez-le phrase par phrase',
    Frases: 'Phrases',
    'Cole um texto com frases para praticar': 'Collez des phrases pour vous entraîner',
    Palavras: 'Mots',
    'Cole palavras soltas, uma por linha': 'Collez des mots séparés, un par ligne',
    'Estudar palavras': 'Étudier les mots',
    'Estudar frases': 'Étudier les phrases',
    'Ler e ouvir': 'Lire et écouter',
    'Abrir arquivos': 'Ouvrir des fichiers',
    Original: 'Original',
    Tradução: 'Traduction',
    'Marcar início A': 'Marquer le début A',
    'Marcar fim B': 'Marquer la fin B',
    'Repetir seleção A–B': 'Répéter la sélection A–B',
    'Desativar repetição A–B': 'Arrêter la répétition A–B',
    'Selecione A e B para repetir um trecho.': 'Sélectionnez A et B pour répéter un passage.',
    'Pausa entre frases': 'Pause entre les phrases',
    'Repetir a frase atual': 'Répéter la phrase actuelle',
    'Modo shadowing (ocultar texto)': 'Mode shadowing (masquer le texte)',
    'Mostrar texto': 'Afficher le texte',
    'Escada de velocidade · frase atual': 'Paliers de vitesse · phrase actuelle',
    'Velocidade por etapa': 'Vitesse par étape',
    'Primeira escuta': 'Première écoute',
    'Segunda escuta': 'Deuxième écoute',
    'Terceira escuta': 'Troisième écoute',
    'Navegação principal': 'Navigation principale',
    'Aprendendo Palavras — início': 'Aprendendo Palavras — accueil',
    'O app não carregou': "L'application n'a pas chargé",
    'Atualizar o app': "Actualiser l'application",
    'Ative o JavaScript para usar o Aprendendo Palavras.':
      'Activez JavaScript pour utiliser Aprendendo Palavras.',
    'Seu material': 'Votre matériel',
    'Cole seu texto aqui': 'Collez votre texte ici',
    'Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.':
      'Saisissez, collez ou ouvrez un texte. Écoutez-le, entraînez-vous et téléchargez un PDF à réviser.',
    Editar: 'Modifier',
    Ouvir: 'Écouter',
    Título: 'Titre',
    'Idioma do texto': 'Langue du texte',
    'Idioma da tradução': 'Langue de traduction',
    'Tradução alinhada': 'Traduction alignée',
    'Cole aqui o texto que você quer ouvir e estudar…':
      'Collez ici le texte que vous souhaitez écouter et étudier…',
    'Uma tradução por frase, na mesma ordem do texto.':
      'Une traduction par phrase, dans le même ordre que le texte.',
    'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.':
      'Facultatif. Saisissez une ligne de traduction par phrase, dans le même ordre.',
    '📎 Abrir texto ou legenda': '📎 Ouvrir un texte ou des sous-titres',
    '🧹 Limpar': '🧹 Effacer',
    '🎧 Ouvir texto': '🎧 Écouter le texte',
    'Exportar para estudar depois': 'Exporter pour étudier plus tard',
    'Próxima revisão': 'Prochaine révision',
    'Incluir a tradução no final do PDF': 'Inclure la traduction à la fin du PDF',
    '📦 Exportar kit (PDF + MP3)': '📦 Exporter le kit (PDF + MP3)',
    '📄 Exportar apenas PDF': '📄 Exporter uniquement le PDF',
    '🎵 Exportar apenas áudio MP3': '🎵 Exporter uniquement le MP3',
    'Abrir arquivo para estudar ou revisar': 'Ouvrir un fichier pour étudier ou réviser',
    'Arraste os arquivos aqui ou clique para escolher':
      'Déposez les fichiers ici ou cliquez pour choisir',
    'Nenhum arquivo aberto': 'Aucun fichier ouvert',
    'Cole suas palavras soltas': 'Collez des mots séparés',
    'Cole um texto com frases': 'Collez un texte contenant des phrases',
    '📎 Abrir arquivo .txt': '📎 Ouvrir un fichier .txt',
    '✨ Usar exemplo': '✨ Utiliser un exemple',
    'Continuar →': 'Continuer →',
    'Pratique palavras em flashcards com pronúncia.':
      'Entraînez-vous avec des cartes de vocabulaire et la prononciation.',
    'Pratique frases completas ouvindo a pronúncia de cada uma.':
      'Entraînez-vous avec des phrases complètes et écoutez leur prononciation.',
  },
  'ja-JP': {
    'Pular para o conteúdo': 'コンテンツへスキップ',
    'Cole, ouça e revise': '貼り付けて、聞いて、復習',
    'Alternar tema': 'テーマを切り替え',
    'Idioma da interface': '表示言語',
    Início: 'ホーム',
    Texto: 'テキスト',
    Revisar: '復習',
    'Aprendendo Palavras · código aberto (MIT)': 'Aprendendo Palavras · オープンソース (MIT)',
    'O que você quer estudar?': '何を学習しますか？',
    'Seu conteúdo. Seu ritmo. Seu material de estudo.': '自分の教材を、自分のペースで。',
    'Transforme textos, frases e palavras em prática de escuta e arquivos para revisar quando quiser.':
      '文章、フレーズ、単語をリスニング練習に変えて、いつでも復習できるファイルを作成します。',
    Textos: '文章',
    'Cole um texto para ouvir frase a frase': '文章を貼り付けて、文ごとに聞く',
    Frases: 'フレーズ',
    'Cole um texto com frases para praticar': '練習するフレーズを貼り付ける',
    Palavras: '単語',
    'Cole palavras soltas, uma por linha': '単語を1行に1つずつ貼り付ける',
    'Estudar palavras': '単語を学習',
    'Estudar frases': 'フレーズを学習',
    'Ler e ouvir': '読んで聞く',
    'Abrir arquivos': 'ファイルを開く',
    Original: '原文',
    Tradução: '翻訳',
    'Marcar início A': 'A の開始を指定',
    'Marcar fim B': 'B の終了を指定',
    'Repetir seleção A–B': '選択範囲を A–B リピート',
    'Desativar repetição A–B': 'A–B リピートを停止',
    'Selecione A e B para repetir um trecho.': 'A と B を選択して範囲をリピートします。',
    'Pausa entre frases': '文の間の一時停止',
    'Repetir a frase atual': '現在の文を繰り返す',
    'Modo shadowing (ocultar texto)': 'シャドーイング（テキストを隠す）',
    'Mostrar texto': 'テキストを表示',
    'Escada de velocidade · frase atual': '速度ステップ · 現在の文',
    'Velocidade por etapa': '段階ごとの速度',
    'Primeira escuta': '1回目の聴取',
    'Segunda escuta': '2回目の聴取',
    'Terceira escuta': '3回目の聴取',
    'Navegação principal': 'メインナビゲーション',
    'Aprendendo Palavras — início': 'Aprendendo Palavras — ホーム',
    'O app não carregou': 'アプリを読み込めませんでした',
    'Atualizar o app': 'アプリを更新',
    'Ative o JavaScript para usar o Aprendendo Palavras.':
      'Aprendendo Palavras を使うには JavaScript を有効にしてください。',
    'Seu material': '学習教材',
    'Cole seu texto aqui': 'ここにテキストを貼り付け',
    'Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.':
      'テキストを入力、貼り付け、または開きます。聞いて練習し、復習用の PDF をダウンロードできます。',
    Editar: '編集',
    Ouvir: '聞く',
    Título: 'タイトル',
    'Idioma do texto': 'テキストの言語',
    'Idioma da tradução': '翻訳の言語',
    'Tradução alinhada': '対応する翻訳',
    'Cole aqui o texto que você quer ouvir e estudar…':
      '学習して聞きたいテキストを貼り付けてください…',
    'Uma tradução por frase, na mesma ordem do texto.':
      'テキストと同じ順序で、文ごとに翻訳を入力します。',
    'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.':
      '任意。文ごとに1行、同じ順序で翻訳を入力してください。',
    '📎 Abrir texto ou legenda': '📎 テキストまたは字幕を開く',
    '🧹 Limpar': '🧹 クリア',
    '🎧 Ouvir texto': '🎧 テキストを聞く',
    'Exportar para estudar depois': '後で学習するためにエクスポート',
    'Próxima revisão': '次回の復習',
    'Incluir a tradução no final do PDF': 'PDF の最後に翻訳を含める',
    '📦 Exportar kit (PDF + MP3)': '📦 学習セットをエクスポート (PDF + MP3)',
    '📄 Exportar apenas PDF': '📄 PDF のみエクスポート',
    '🎵 Exportar apenas áudio MP3': '🎵 MP3 のみエクスポート',
    'Abrir arquivo para estudar ou revisar': '学習または復習するファイルを開く',
    'Arraste os arquivos aqui ou clique para escolher':
      'ファイルをここにドロップするか、クリックして選択',
    'Nenhum arquivo aberto': 'ファイルが開かれていません',
    'Cole suas palavras soltas': '単語を貼り付ける',
    'Cole um texto com frases': 'フレーズを含むテキストを貼り付ける',
    '📎 Abrir arquivo .txt': '📎 .txt ファイルを開く',
    '✨ Usar exemplo': '✨ 例を使用',
    'Continuar →': '続行 →',
    'Pratique palavras em flashcards com pronúncia.': '単語カードと発音で練習します。',
    'Pratique frases completas ouvindo a pronúncia de cada uma.':
      '各文の発音を聞きながら、文全体を練習します。',
  },
  'zh-CN': {
    'Pular para o conteúdo': '跳转到内容',
    'Cole, ouça e revise': '粘贴、聆听、复习',
    'Alternar tema': '切换主题',
    'Idioma da interface': '界面语言',
    Início: '首页',
    Texto: '文本',
    Revisar: '复习',
    'Aprendendo Palavras · código aberto (MIT)': 'Aprendendo Palavras · 开源 (MIT)',
    'O que você quer estudar?': '你想学习什么？',
    'Seu conteúdo. Seu ritmo. Seu material de estudo.': '你的内容，你的节奏，你的学习材料。',
    'Transforme textos, frases e palavras em prática de escuta e arquivos para revisar quando quiser.':
      '将文本、句子和单词转化为听力练习，并生成可随时复习的文件。',
    Textos: '文本',
    'Cole um texto para ouvir frase a frase': '粘贴文本，逐句聆听',
    Frases: '句子',
    'Cole um texto com frases para praticar': '粘贴句子进行练习',
    Palavras: '单词',
    'Cole palavras soltas, uma por linha': '粘贴单词，每行一个',
    'Estudar palavras': '学习单词',
    'Estudar frases': '学习句子',
    'Ler e ouvir': '阅读和聆听',
    'Abrir arquivos': '打开文件',
    Original: '原文',
    Tradução: '译文',
    'Marcar início A': '标记 A 起点',
    'Marcar fim B': '标记 B 终点',
    'Repetir seleção A–B': '重复所选 A–B 片段',
    'Desativar repetição A–B': '停止 A–B 重复',
    'Selecione A e B para repetir um trecho.': '选择 A 和 B 以重复片段。',
    'Pausa entre frases': '句子间隔',
    'Repetir a frase atual': '重复当前句子',
    'Modo shadowing (ocultar texto)': '跟读模式（隐藏文本）',
    'Mostrar texto': '显示文本',
    'Escada de velocidade · frase atual': '速度阶梯 · 当前句子',
    'Velocidade por etapa': '分阶段速度',
    'Primeira escuta': '第一次聆听',
    'Segunda escuta': '第二次聆听',
    'Terceira escuta': '第三次聆听',
    'Navegação principal': '主导航',
    'Aprendendo Palavras — início': 'Aprendendo Palavras — 首页',
    'O app não carregou': '应用未能加载',
    'Atualizar o app': '刷新应用',
    'Ative o JavaScript para usar o Aprendendo Palavras.':
      '请启用 JavaScript 以使用 Aprendendo Palavras。',
    'Seu material': '你的学习材料',
    'Cole seu texto aqui': '在此粘贴文本',
    'Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.':
      '输入、粘贴或打开文本，然后聆听、练习并下载 PDF 以便复习。',
    Editar: '编辑',
    Ouvir: '聆听',
    Título: '标题',
    'Idioma do texto': '文本语言',
    'Idioma da tradução': '翻译语言',
    'Tradução alinhada': '对齐翻译',
    'Cole aqui o texto que você quer ouvir e estudar…': '在此粘贴要聆听和学习的文本…',
    'Uma tradução por frase, na mesma ordem do texto.': '按原文顺序，每行输入一个句子的翻译。',
    'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.':
      '可选。按相同顺序为每个句子输入一行翻译。',
    '📎 Abrir texto ou legenda': '📎 打开文本或字幕',
    '🧹 Limpar': '🧹 清除',
    '🎧 Ouvir texto': '🎧 聆听文本',
    'Exportar para estudar depois': '导出以便稍后学习',
    'Próxima revisão': '下次复习',
    'Incluir a tradução no final do PDF': '在 PDF 末尾添加翻译',
    '📦 Exportar kit (PDF + MP3)': '📦 导出学习套件 (PDF + MP3)',
    '📄 Exportar apenas PDF': '📄 仅导出 PDF',
    '🎵 Exportar apenas áudio MP3': '🎵 仅导出 MP3 音频',
    'Abrir arquivo para estudar ou revisar': '打开文件以学习或复习',
    'Arraste os arquivos aqui ou clique para escolher': '将文件拖到此处或点击选择',
    'Nenhum arquivo aberto': '没有打开的文件',
    'Cole suas palavras soltas': '粘贴单词',
    'Cole um texto com frases': '粘贴包含句子的文本',
    '📎 Abrir arquivo .txt': '📎 打开 .txt 文件',
    '✨ Usar exemplo': '✨ 使用示例',
    'Continuar →': '继续 →',
    'Pratique palavras em flashcards com pronúncia.': '通过单词卡和发音练习单词。',
    'Pratique frases completas ouvindo a pronúncia de cada uma.':
      '聆听每个句子的发音并练习完整句子。',
  },
  'ru-RU': {
    'Pular para o conteúdo': 'Перейти к содержимому',
    'Cole, ouça e revise': 'Вставляйте, слушайте, повторяйте',
    'Alternar tema': 'Сменить тему',
    'Idioma da interface': 'Язык интерфейса',
    Início: 'Главная',
    Texto: 'Текст',
    Revisar: 'Повторение',
    'Aprendendo Palavras · código aberto (MIT)': 'Aprendendo Palavras · открытый код (MIT)',
    'O que você quer estudar?': 'Что вы хотите изучать?',
    'Seu conteúdo. Seu ritmo. Seu material de estudo.': 'Ваш материал. Ваш темп. Ваши занятия.',
    'Transforme textos, frases e palavras em prática de escuta e arquivos para revisar quando quiser.':
      'Превращайте тексты, фразы и слова в аудирование и файлы для повторения в удобное время.',
    Textos: 'Тексты',
    'Cole um texto para ouvir frase a frase': 'Вставьте текст и слушайте его по предложениям',
    Frases: 'Фразы',
    'Cole um texto com frases para praticar': 'Вставьте фразы для практики',
    Palavras: 'Слова',
    'Cole palavras soltas, uma por linha': 'Вставьте отдельные слова, по одному в строке',
    'Estudar palavras': 'Изучать слова',
    'Estudar frases': 'Изучать фразы',
    'Ler e ouvir': 'Читать и слушать',
    'Abrir arquivos': 'Открыть файлы',
    Original: 'Оригинал',
    Tradução: 'Перевод',
    'Marcar início A': 'Отметить начало A',
    'Marcar fim B': 'Отметить конец B',
    'Repetir seleção A–B': 'Повторять выбранный фрагмент A–B',
    'Desativar repetição A–B': 'Остановить повтор A–B',
    'Selecione A e B para repetir um trecho.': 'Выберите A и B, чтобы повторять фрагмент.',
    'Pausa entre frases': 'Пауза между фразами',
    'Repetir a frase atual': 'Повторить текущую фразу',
    'Modo shadowing (ocultar texto)': 'Режим shadowing (скрыть текст)',
    'Mostrar texto': 'Показать текст',
    'Escada de velocidade · frase atual': 'Лестница скорости · текущая фраза',
    'Velocidade por etapa': 'Скорость по этапам',
    'Primeira escuta': 'Первое прослушивание',
    'Segunda escuta': 'Второе прослушивание',
    'Terceira escuta': 'Третье прослушивание',
    'Navegação principal': 'Основная навигация',
    'Aprendendo Palavras — início': 'Aprendendo Palavras — главная',
    'O app não carregou': 'Не удалось загрузить приложение',
    'Atualizar o app': 'Обновить приложение',
    'Ative o JavaScript para usar o Aprendendo Palavras.':
      'Включите JavaScript, чтобы пользоваться Aprendendo Palavras.',
    'Seu material': 'Ваш материал',
    'Cole seu texto aqui': 'Вставьте текст сюда',
    'Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.':
      'Введите, вставьте или откройте текст. Слушайте, практикуйтесь и скачайте PDF для повторения.',
    Editar: 'Изменить',
    Ouvir: 'Слушать',
    Título: 'Название',
    'Idioma do texto': 'Язык текста',
    'Idioma da tradução': 'Язык перевода',
    'Tradução alinhada': 'Перевод с выравниванием',
    'Cole aqui o texto que você quer ouvir e estudar…':
      'Вставьте сюда текст для прослушивания и изучения…',
    'Uma tradução por frase, na mesma ordem do texto.':
      'Один перевод на предложение в том же порядке.',
    'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.':
      'Необязательно. Укажите перевод каждого предложения отдельной строкой в том же порядке.',
    '📎 Abrir texto ou legenda': '📎 Открыть текст или субтитры',
    '🧹 Limpar': '🧹 Очистить',
    '🎧 Ouvir texto': '🎧 Слушать текст',
    'Exportar para estudar depois': 'Экспорт для последующих занятий',
    'Próxima revisão': 'Следующее повторение',
    'Incluir a tradução no final do PDF': 'Добавить перевод в конец PDF',
    '📦 Exportar kit (PDF + MP3)': '📦 Экспортировать комплект (PDF + MP3)',
    '📄 Exportar apenas PDF': '📄 Экспортировать только PDF',
    '🎵 Exportar apenas áudio MP3': '🎵 Экспортировать только MP3',
    'Abrir arquivo para estudar ou revisar': 'Открыть файл для занятий или повторения',
    'Arraste os arquivos aqui ou clique para escolher':
      'Перетащите файлы сюда или нажмите, чтобы выбрать',
    'Nenhum arquivo aberto': 'Нет открытых файлов',
    'Cole suas palavras soltas': 'Вставьте отдельные слова',
    'Cole um texto com frases': 'Вставьте текст с фразами',
    '📎 Abrir arquivo .txt': '📎 Открыть файл .txt',
    '✨ Usar exemplo': '✨ Использовать пример',
    'Continuar →': 'Продолжить →',
    'Pratique palavras em flashcards com pronúncia.':
      'Практикуйте слова с карточками и произношением.',
    'Pratique frases completas ouvindo a pronúncia de cada uma.':
      'Практикуйте полные фразы, слушая произношение каждой.',
  },
  'it-IT': {
    'Pular para o conteúdo': 'Vai al contenuto',
    'Cole, ouça e revise': 'Incolla, ascolta e ripassa',
    'Alternar tema': 'Cambia tema',
    'Idioma da interface': "Lingua dell'interfaccia",
    Início: 'Home',
    Texto: 'Testo',
    Revisar: 'Ripassa',
    'Aprendendo Palavras · código aberto (MIT)': 'Aprendendo Palavras · open source (MIT)',
    'O que você quer estudar?': 'Che cosa vuoi studiare?',
    'Seu conteúdo. Seu ritmo. Seu material de estudo.':
      'I tuoi contenuti, il tuo ritmo, il tuo materiale.',
    'Transforme textos, frases e palavras em prática de escuta e arquivos para revisar quando quiser.':
      'Trasforma testi, frasi e parole in esercizi di ascolto e file da ripassare quando vuoi.',
    Textos: 'Testi',
    'Cole um texto para ouvir frase a frase': 'Incolla un testo e ascoltalo frase per frase',
    Frases: 'Frasi',
    'Cole um texto com frases para praticar': 'Incolla frasi da esercitare',
    Palavras: 'Parole',
    'Cole palavras soltas, uma por linha': 'Incolla parole singole, una per riga',
    'Estudar palavras': 'Studia le parole',
    'Estudar frases': 'Studia le frasi',
    'Ler e ouvir': 'Leggi e ascolta',
    'Abrir arquivos': 'Apri file',
    Original: 'Originale',
    Tradução: 'Traduzione',
    'Marcar início A': 'Segna l’inizio A',
    'Marcar fim B': 'Segna la fine B',
    'Repetir seleção A–B': 'Ripeti la selezione A–B',
    'Desativar repetição A–B': 'Disattiva la ripetizione A–B',
    'Selecione A e B para repetir um trecho.': 'Seleziona A e B per ripetere un segmento.',
    'Pausa entre frases': 'Pausa tra le frasi',
    'Repetir a frase atual': 'Ripeti la frase attuale',
    'Modo shadowing (ocultar texto)': 'Modalità shadowing (nascondi il testo)',
    'Mostrar texto': 'Mostra il testo',
    'Escada de velocidade · frase atual': 'Progressione di velocità · frase attuale',
    'Velocidade por etapa': 'Velocità per fase',
    'Primeira escuta': 'Primo ascolto',
    'Segunda escuta': 'Secondo ascolto',
    'Terceira escuta': 'Terzo ascolto',
    'Navegação principal': 'Navigazione principale',
    'Aprendendo Palavras — início': 'Aprendendo Palavras — home',
    'O app não carregou': 'Impossibile caricare l’app',
    'Atualizar o app': 'Aggiorna l’app',
    'Ative o JavaScript para usar o Aprendendo Palavras.':
      'Attiva JavaScript per usare Aprendendo Palavras.',
    'Seu material': 'Il tuo materiale',
    'Cole seu texto aqui': 'Incolla qui il tuo testo',
    'Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.':
      'Scrivi, incolla o apri un testo. Poi ascolta, esercitati e scarica un PDF da ripassare.',
    Editar: 'Modifica',
    Ouvir: 'Ascolta',
    Título: 'Titolo',
    'Idioma do texto': 'Lingua del testo',
    'Idioma da tradução': 'Lingua della traduzione',
    'Tradução alinhada': 'Traduzione allineata',
    'Cole aqui o texto que você quer ouvir e estudar…':
      'Incolla qui il testo da ascoltare e studiare…',
    'Uma tradução por frase, na mesma ordem do texto.':
      'Una traduzione per frase, nello stesso ordine del testo.',
    'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.':
      'Facoltativo. Inserisci una riga di traduzione per ogni frase, nello stesso ordine.',
    '📎 Abrir texto ou legenda': '📎 Apri testo o sottotitoli',
    '🧹 Limpar': '🧹 Cancella',
    '🎧 Ouvir texto': '🎧 Ascolta il testo',
    'Exportar para estudar depois': 'Esporta per studiare in seguito',
    'Próxima revisão': 'Prossimo ripasso',
    'Incluir a tradução no final do PDF': 'Includi la traduzione alla fine del PDF',
    '📦 Exportar kit (PDF + MP3)': '📦 Esporta kit (PDF + MP3)',
    '📄 Exportar apenas PDF': '📄 Esporta solo PDF',
    '🎵 Exportar apenas áudio MP3': '🎵 Esporta solo audio MP3',
    'Abrir arquivo para estudar ou revisar': 'Apri un file per studiare o ripassare',
    'Arraste os arquivos aqui ou clique para escolher':
      'Trascina qui i file o fai clic per sceglierli',
    'Nenhum arquivo aberto': 'Nessun file aperto',
    'Cole suas palavras soltas': 'Incolla parole singole',
    'Cole um texto com frases': 'Incolla un testo con frasi',
    '📎 Abrir arquivo .txt': '📎 Apri un file .txt',
    '✨ Usar exemplo': '✨ Usa un esempio',
    'Continuar →': 'Continua →',
    'Pratique palavras em flashcards com pronúncia.':
      'Esercitati con le parole usando schede audio.',
    'Pratique frases completas ouvindo a pronúncia de cada uma.':
      'Esercitati con frasi complete ascoltandone la pronuncia.',
  },
};

const NOMES_IDIOMAS = {
  'en-US': {
    'Português (Brasil)': 'Portuguese (Brazil)',
    'Português (Portugal)': 'Portuguese (Portugal)',
    'Inglês (EUA)': 'English (US)',
    'Inglês (Reino Unido)': 'English (UK)',
    Espanhol: 'Spanish',
    Francês: 'French',
    Alemão: 'German',
    Italiano: 'Italian',
    Japonês: 'Japanese',
    Coreano: 'Korean',
    'Chinês (Mandarim)': 'Chinese (Mandarin)',
    Russo: 'Russian',
  },
  'es-ES': {
    'Português (Brasil)': 'Portugués (Brasil)',
    'Português (Portugal)': 'Portugués (Portugal)',
    'Inglês (EUA)': 'Inglés (EE. UU.)',
    'Inglês (Reino Unido)': 'Inglés (Reino Unido)',
    Espanhol: 'Español',
    Francês: 'Francés',
    Alemão: 'Alemán',
    Italiano: 'Italiano',
    Japonês: 'Japonés',
    Coreano: 'Coreano',
    'Chinês (Mandarim)': 'Chino (mandarín)',
    Russo: 'Ruso',
  },
  'fr-FR': {
    'Português (Brasil)': 'Portugais (Brésil)',
    'Português (Portugal)': 'Portugais (Portugal)',
    'Inglês (EUA)': 'Anglais (États-Unis)',
    'Inglês (Reino Unido)': 'Anglais (Royaume-Uni)',
    Espanhol: 'Espagnol',
    Francês: 'Français',
    Alemão: 'Allemand',
    Italiano: 'Italien',
    Japonês: 'Japonais',
    Coreano: 'Coréen',
    'Chinês (Mandarim)': 'Chinois (mandarin)',
    Russo: 'Russe',
  },
  'ja-JP': {
    'Português (Brasil)': 'ポルトガル語（ブラジル）',
    'Português (Portugal)': 'ポルトガル語（ポルトガル）',
    'Inglês (EUA)': '英語（米国）',
    'Inglês (Reino Unido)': '英語（英国）',
    Espanhol: 'スペイン語',
    Francês: 'フランス語',
    Alemão: 'ドイツ語',
    Italiano: 'イタリア語',
    Japonês: '日本語',
    Coreano: '韓国語',
    'Chinês (Mandarim)': '中国語（標準中国語）',
    Russo: 'ロシア語',
  },
  'zh-CN': {
    'Português (Brasil)': '葡萄牙语（巴西）',
    'Português (Portugal)': '葡萄牙语（葡萄牙）',
    'Inglês (EUA)': '英语（美国）',
    'Inglês (Reino Unido)': '英语（英国）',
    Espanhol: '西班牙语',
    Francês: '法语',
    Alemão: '德语',
    Italiano: '意大利语',
    Japonês: '日语',
    Coreano: '韩语',
    'Chinês (Mandarim)': '中文（普通话）',
    Russo: '俄语',
  },
  'ru-RU': {
    'Português (Brasil)': 'Португальский (Бразилия)',
    'Português (Portugal)': 'Португальский (Португалия)',
    'Inglês (EUA)': 'Английский (США)',
    'Inglês (Reino Unido)': 'Английский (Великобритания)',
    Espanhol: 'Испанский',
    Francês: 'Французский',
    Alemão: 'Немецкий',
    Italiano: 'Итальянский',
    Japonês: 'Японский',
    Coreano: 'Корейский',
    'Chinês (Mandarim)': 'Китайский (мандаринский)',
    Russo: 'Русский',
  },
  'it-IT': {
    'Português (Brasil)': 'Portoghese (Brasile)',
    'Português (Portugal)': 'Portoghese (Portogallo)',
    'Inglês (EUA)': 'Inglese (USA)',
    'Inglês (Reino Unido)': 'Inglese (Regno Unito)',
    Espanhol: 'Spagnolo',
    Francês: 'Francese',
    Alemão: 'Tedesco',
    Italiano: 'Italiano',
    Japonês: 'Giapponese',
    Coreano: 'Coreano',
    'Chinês (Mandarim)': 'Cinese (mandarino)',
    Russo: 'Russo',
  },
};

for (const [idioma, nomes] of Object.entries(NOMES_IDIOMAS)) {
  Object.assign(CATALOGO[idioma], nomes);
}

const ROTULOS_COMUNS = {
  'en-US': {
    '✏️ Editar': '✏️ Edit',
    '🎧 Ouvir': '🎧 Listen',
    'Idioma da leitura': 'Reading language',
    Voz: 'Voice',
    'Pronto para ouvir': 'Ready to listen',
    'Marcar frase para revisar': 'Mark sentence to review',
    'Remover marcação para revisar': 'Remove review mark',
    'Voltar ao início': 'Back to start',
    'Frase anterior': 'Previous sentence',
    'Próxima frase': 'Next sentence',
    Parar: 'Stop',
    'Ativar modo claro': 'Switch to light mode',
    'Ativar modo escuro': 'Switch to dark mode',
    'Opções de exportação': 'Export options',
    'Texto. Clique em uma frase para ouvir a partir dela.':
      'Text. Select a sentence to listen from that point.',
    'Ouvir tradução da frase {n}': 'Listen to sentence {n} translation',
    'Velocidade da fala': 'Speech rate',
    'Diminuir velocidade': 'Decrease speed',
    'Aumentar velocidade': 'Increase speed',
    'Testar voz': 'Test voice',
    'Controles de leitura': 'Playback controls',
    'Marque a frase atual para destacá-la no PDF.':
      'Mark the current sentence to highlight it in the PDF.',
    'Treinar frase atual': 'Practise current sentence',
    'Guardar vocabulário com contexto': 'Save vocabulary with context',
    'Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e no PDF.':
      'Select a word or expression in a sentence. Its context will be included in your study and PDF.',
    'Adicionar seleção': 'Add selection',
    'Selecione uma palavra ou expressão para guardar seu contexto.':
      'Select a word or expression to save its context.',
    'Velocidade por etapa': 'Speed by stage',
    'Ótimo para treinar a pronúncia.': 'Great for pronunciation practice.',
    'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.':
      'Listen without reading; pause after each sentence to repeat aloud.',
    'Selecione A e B para repetir um trecho.': 'Select A and B to repeat a section.',
    Espaço: 'Space',
    'ouvir/pausar': 'listen/pause',
    'frase anterior/próxima': 'previous/next sentence',
    'ouvir/pausar ·': 'listen/pause ·',
    'frase anterior/próxima ·': 'previous/next sentence ·',
    parar: 'stop',
    'Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem exportar, elas serão perdidas.':
      'Changes are only on this page. Download a new PDF to keep them; they will be lost if you leave without exporting.',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus textos entre visitas.':
      'Choose a PDF + MP3 kit, PDF only, or audio only. The app does not keep your texts between visits.',
    'Amanhã (recomendado)': 'Tomorrow (recommended)',
    'Em 3 dias': 'In 3 days',
    'Em 7 dias': 'In 7 days',
    'Em 14 dias': 'In 14 days',
    'Em 30 dias': 'In 30 days',
    'Em 60 dias': 'In 60 days',
    'Não agendar': 'Do not schedule',
    'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.':
      'An extra page with translated text. Requires the browser translation API to be available.',
    'O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.':
      'MP3 uses the Kokoro English voice and downloads a 90–330 MB model on first use.',
    'Transforme este texto em flashcards:': 'Turn this text into flashcards:',
    'Estudar as palavras': 'Study words',
    'Estudar as frases': 'Study sentences',
    'Frase {atual} de {total}': 'Sentence {atual} of {total}',
    '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.':
      '{n} voice(s) available. Tip: Edge and Chrome offer more natural online voices.',
  },
  'es-ES': {
    '✏️ Editar': '✏️ Editar',
    '🎧 Ouvir': '🎧 Escuchar',
    'Idioma da leitura': 'Idioma de lectura',
    Voz: 'Voz',
    'Pronto para ouvir': 'Listo para escuchar',
    'Marcar frase para revisar': 'Marcar frase para repasar',
    'Remover marcação para revisar': 'Quitar marca de repaso',
    'Voltar ao início': 'Volver al inicio',
    'Frase anterior': 'Frase anterior',
    'Próxima frase': 'Frase siguiente',
    Parar: 'Detener',
    'Ativar modo claro': 'Activar modo claro',
    'Ativar modo escuro': 'Activar modo oscuro',
    'Opções de exportação': 'Opciones de exportación',
    'Texto. Clique em uma frase para ouvir a partir dela.':
      'Texto. Selecciona una frase para escuchar desde ese punto.',
    'Ouvir tradução da frase {n}': 'Escuchar la traducción de la frase {n}',
    'Velocidade da fala': 'Velocidad del habla',
    'Diminuir velocidade': 'Reducir velocidad',
    'Aumentar velocidade': 'Aumentar velocidad',
    'Testar voz': 'Probar voz',
    'Controles de leitura': 'Controles de reproducción',
    'Marque a frase atual para destacá-la no PDF.':
      'Marca la frase actual para resaltarla en el PDF.',
    'Treinar frase atual': 'Practicar la frase actual',
    'Guardar vocabulário com contexto': 'Guardar vocabulario con contexto',
    'Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e no PDF.':
      'Selecciona una palabra o expresión de una frase. Su contexto se incluirá en el estudio y en el PDF.',
    'Adicionar seleção': 'Añadir selección',
    'Selecione uma palavra ou expressão para guardar seu contexto.':
      'Selecciona una palabra o expresión para guardar su contexto.',
    'Velocidade por etapa': 'Velocidad por etapa',
    'Ótimo para treinar a pronúncia.': 'Ideal para practicar la pronunciación.',
    'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.':
      'Escucha sin leer; después de cada frase hay una pausa para repetir en voz alta.',
    'Selecione A e B para repetir um trecho.': 'Selecciona A y B para repetir un fragmento.',
    Espaço: 'Espacio',
    'ouvir/pausar': 'escuchar/pausar',
    'frase anterior/próxima': 'frase anterior/siguiente',
    'ouvir/pausar ·': 'escuchar/pausar ·',
    'frase anterior/próxima ·': 'frase anterior/siguiente ·',
    parar: 'detener',
    'Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem exportar, elas serão perdidas.':
      'Los cambios solo están en esta página. Descarga un PDF nuevo para conservarlos; se perderán si sales sin exportar.',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus textos entre visitas.':
      'Elige el paquete PDF + MP3, solo PDF o solo audio. La app no guarda tus textos entre visitas.',
    'Amanhã (recomendado)': 'Mañana (recomendado)',
    'Em 3 dias': 'En 3 días',
    'Em 7 dias': 'En 7 días',
    'Em 14 dias': 'En 14 días',
    'Em 30 dias': 'En 30 días',
    'Em 60 dias': 'En 60 días',
    'Não agendar': 'No programar',
    'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.':
      'Una página adicional con el texto traducido. Requiere que el navegador disponga de la API de traducción.',
    'O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.':
      'El MP3 usa la voz Kokoro en inglés y descarga un modelo de 90–330 MB la primera vez.',
    'Transforme este texto em flashcards:': 'Convierte este texto en tarjetas:',
    'Estudar as palavras': 'Estudiar palabras',
    'Estudar as frases': 'Estudiar frases',
    'Frase {atual} de {total}': 'Frase {atual} de {total}',
    '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.':
      '{n} voz(ces) disponible(s). Consejo: Edge y Chrome ofrecen voces en línea más naturales.',
  },
  'fr-FR': {
    '✏️ Editar': '✏️ Modifier',
    '🎧 Ouvir': '🎧 Écouter',
    'Idioma da leitura': 'Langue de lecture',
    Voz: 'Voix',
    'Pronto para ouvir': 'Prêt à écouter',
    'Marcar frase para revisar': 'Marquer la phrase à réviser',
    'Remover marcação para revisar': 'Retirer le repère de révision',
    'Voltar ao início': 'Revenir au début',
    'Frase anterior': 'Phrase précédente',
    'Próxima frase': 'Phrase suivante',
    Parar: 'Arrêter',
    'Ativar modo claro': 'Activer le thème clair',
    'Ativar modo escuro': 'Activer le thème sombre',
    'Opções de exportação': "Options d'exportation",
    'Texto. Clique em uma frase para ouvir a partir dela.':
      'Texte. Sélectionnez une phrase pour écouter à partir de celle-ci.',
    'Ouvir tradução da frase {n}': 'Écouter la traduction de la phrase {n}',
    'Velocidade da fala': 'Vitesse de parole',
    'Diminuir velocidade': 'Ralentir',
    'Aumentar velocidade': 'Accélérer',
    'Testar voz': 'Tester la voix',
    'Controles de leitura': 'Commandes de lecture',
    'Marque a frase atual para destacá-la no PDF.':
      'Marquez la phrase actuelle pour la mettre en évidence dans le PDF.',
    'Treinar frase atual': 'Exercer la phrase actuelle',
    'Guardar vocabulário com contexto': 'Enregistrer le vocabulaire avec le contexte',
    'Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e no PDF.':
      'Sélectionnez un mot ou une expression dans une phrase. Son contexte sera inclus dans votre étude et le PDF.',
    'Adicionar seleção': 'Ajouter la sélection',
    'Selecione uma palavra ou expressão para guardar seu contexto.':
      'Sélectionnez un mot ou une expression pour enregistrer son contexte.',
    'Velocidade por etapa': 'Vitesse par étape',
    'Ótimo para treinar a pronúncia.': 'Idéal pour pratiquer la prononciation.',
    'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.':
      'Écoutez sans lire ; une pause après chaque phrase permet de répéter à voix haute.',
    'Selecione A e B para repetir um trecho.': 'Sélectionnez A et B pour répéter un passage.',
    Espaço: 'Espace',
    'ouvir/pausar': 'écouter/mettre en pause',
    'frase anterior/próxima': 'phrase précédente/suivante',
    'ouvir/pausar ·': 'écouter/pause ·',
    'frase anterior/próxima ·': 'phrase précédente/suivante ·',
    parar: 'arrêter',
    'Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem exportar, elas serão perdidas.':
      'Les modifications sont uniquement sur cette page. Téléchargez un nouveau PDF pour les conserver ; elles seront perdues si vous quittez sans exporter.',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus textos entre visitas.':
      'Choisissez le kit PDF + MP3, le PDF seul ou l’audio seul. L’application ne conserve pas vos textes entre les visites.',
    'Amanhã (recomendado)': 'Demain (recommandé)',
    'Em 3 dias': 'Dans 3 jours',
    'Em 7 dias': 'Dans 7 jours',
    'Em 14 dias': 'Dans 14 jours',
    'Em 30 dias': 'Dans 30 jours',
    'Em 60 dias': 'Dans 60 jours',
    'Não agendar': 'Ne pas planifier',
    'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.':
      'Une page supplémentaire avec le texte traduit. Nécessite la disponibilité de l’API de traduction du navigateur.',
    'O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.':
      'Le MP3 utilise la voix anglaise Kokoro et télécharge un modèle de 90 à 330 Mo lors de la première utilisation.',
    'Transforme este texto em flashcards:': 'Transformez ce texte en fiches :',
    'Estudar as palavras': 'Étudier les mots',
    'Estudar as frases': 'Étudier les phrases',
    'Frase {atual} de {total}': 'Phrase {atual} sur {total}',
    '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.':
      '{n} voix disponible(s). Conseil : Edge et Chrome proposent des voix en ligne plus naturelles.',
  },
  'ja-JP': {
    '✏️ Editar': '✏️ 編集',
    '🎧 Ouvir': '🎧 聞く',
    'Idioma da leitura': '読み上げ言語',
    Voz: '音声',
    'Pronto para ouvir': '再生できます',
    'Marcar frase para revisar': '復習する文に印を付ける',
    'Remover marcação para revisar': '復習マークを削除',
    'Voltar ao início': '最初に戻る',
    'Frase anterior': '前の文',
    'Próxima frase': '次の文',
    Parar: '停止',
    'Ativar modo claro': 'ライトモードに切り替え',
    'Ativar modo escuro': 'ダークモードに切り替え',
    'Opções de exportação': 'エクスポート設定',
    'Texto. Clique em uma frase para ouvir a partir dela.':
      'テキスト。文を選択すると、その文から再生します。',
    'Ouvir tradução da frase {n}': '文 {n} の翻訳を聞く',
    'Velocidade da fala': '読み上げ速度',
    'Diminuir velocidade': '速度を下げる',
    'Aumentar velocidade': '速度を上げる',
    'Testar voz': '音声を試聴',
    'Controles de leitura': '再生コントロール',
    'Marque a frase atual para destacá-la no PDF.': '現在の文に印を付けて PDF で強調します。',
    'Treinar frase atual': '現在の文を練習',
    'Guardar vocabulário com contexto': '文脈と一緒に語彙を保存',
    'Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e no PDF.':
      '文中の単語や表現を選択します。文脈は学習内容と PDF に含まれます。',
    'Adicionar seleção': '選択項目を追加',
    'Selecione uma palavra ou expressão para guardar seu contexto.':
      '文脈を保存する単語や表現を選択してください。',
    'Velocidade por etapa': '段階ごとの速度',
    'Ótimo para treinar a pronúncia.': '発音の練習に最適です。',
    'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.':
      '文字を見ずに聞き、各文の後に声に出して繰り返します。',
    'Selecione A e B para repetir um trecho.': 'A と B を選択して区間を繰り返します。',
    Espaço: 'スペース',
    'ouvir/pausar': '再生/一時停止',
    'frase anterior/próxima': '前/次の文',
    'ouvir/pausar ·': '再生/一時停止 ·',
    'frase anterior/próxima ·': '前/次の文 ·',
    parar: '停止',
    'Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem exportar, elas serão perdidas.':
      '変更はこのページにのみあります。保持するには新しい PDF をダウンロードしてください。書き出さずに移動すると失われます。',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus textos entre visitas.':
      'PDF + MP3、PDF のみ、または音声のみを選択してください。テキストは次回の訪問まで保存されません。',
    'Amanhã (recomendado)': '明日（おすすめ）',
    'Em 3 dias': '3 日後',
    'Em 7 dias': '7 日後',
    'Em 14 dias': '14 日後',
    'Em 30 dias': '30 日後',
    'Em 60 dias': '60 日後',
    'Não agendar': '設定しない',
    'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.':
      '翻訳文を含む追加ページです。ブラウザーの翻訳 API が必要です。',
    'O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.':
      'MP3 は英語の Kokoro 音声を使用し、初回に 90～330 MB のモデルをダウンロードします。',
    'Transforme este texto em flashcards:': 'このテキストをフラッシュカードに変換:',
    'Estudar as palavras': '単語を学習',
    'Estudar as frases': '文を学習',
    'Frase {atual} de {total}': '{total} 文中 {atual} 文目',
    '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.':
      '利用可能な音声: {n}。ヒント: Edge と Chrome では、より自然なオンライン音声を利用できます。',
  },
  'zh-CN': {
    '✏️ Editar': '✏️ 编辑',
    '🎧 Ouvir': '🎧 聆听',
    'Idioma da leitura': '朗读语言',
    Voz: '语音',
    'Pronto para ouvir': '准备聆听',
    'Marcar frase para revisar': '标记要复习的句子',
    'Remover marcação para revisar': '移除复习标记',
    'Voltar ao início': '返回开头',
    'Frase anterior': '上一句',
    'Próxima frase': '下一句',
    Parar: '停止',
    'Ativar modo claro': '切换到浅色模式',
    'Ativar modo escuro': '切换到深色模式',
    'Opções de exportação': '导出选项',
    'Texto. Clique em uma frase para ouvir a partir dela.':
      '文本。选择一个句子即可从此处开始聆听。',
    'Ouvir tradução da frase {n}': '聆听第 {n} 句的翻译',
    'Velocidade da fala': '语速',
    'Diminuir velocidade': '减慢速度',
    'Aumentar velocidade': '加快速度',
    'Testar voz': '试听语音',
    'Controles de leitura': '播放控制',
    'Marque a frase atual para destacá-la no PDF.': '标记当前句子，以便在 PDF 中突出显示。',
    'Treinar frase atual': '练习当前句子',
    'Guardar vocabulário com contexto': '保存带上下文的词汇',
    'Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e no PDF.':
      '选择句子中的单词或表达。上下文会包含在学习内容和 PDF 中。',
    'Adicionar seleção': '添加所选内容',
    'Selecione uma palavra ou expressão para guardar seu contexto.':
      '选择要保存上下文的单词或表达。',
    'Velocidade por etapa': '分阶段语速',
    'Ótimo para treinar a pronúncia.': '适合练习发音。',
    'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.':
      '不看文本聆听；每句后暂停并大声复述。',
    'Selecione A e B para repetir um trecho.': '选择 A 和 B 以重复片段。',
    Espaço: '空格键',
    'ouvir/pausar': '聆听/暂停',
    'frase anterior/próxima': '上一句/下一句',
    'ouvir/pausar ·': '聆听/暂停 ·',
    'frase anterior/próxima ·': '上一句/下一句 ·',
    parar: '停止',
    'Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem exportar, elas serão perdidas.':
      '更改仅保存在此页面。下载新的 PDF 以保留更改；离开而不导出将会丢失。',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus textos entre visitas.':
      '选择 PDF + MP3 套件、仅 PDF 或仅音频。应用不会在访问之间保存你的文本。',
    'Amanhã (recomendado)': '明天（推荐）',
    'Em 3 dias': '3 天后',
    'Em 7 dias': '7 天后',
    'Em 14 dias': '14 天后',
    'Em 30 dias': '30 天后',
    'Em 60 dias': '60 天后',
    'Não agendar': '不安排',
    'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.':
      '附加翻译文本页面。需要浏览器提供翻译 API。',
    'O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.':
      'MP3 使用 Kokoro 英语语音，首次使用时会下载 90–330 MB 的模型。',
    'Transforme este texto em flashcards:': '将此文本转换为抽认卡：',
    'Estudar as palavras': '学习单词',
    'Estudar as frases': '学习句子',
    'Frase {atual} de {total}': '第 {atual} 句，共 {total} 句',
    '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.':
      '可用语音：{n}。提示：Edge 和 Chrome 提供更自然的在线语音。',
  },
  'ru-RU': {
    '✏️ Editar': '✏️ Изменить',
    '🎧 Ouvir': '🎧 Слушать',
    'Idioma da leitura': 'Язык озвучивания',
    Voz: 'Голос',
    'Pronto para ouvir': 'Готово к прослушиванию',
    'Marcar frase para revisar': 'Отметить фразу для повторения',
    'Remover marcação para revisar': 'Снять отметку для повторения',
    'Voltar ao início': 'В начало',
    'Frase anterior': 'Предыдущая фраза',
    'Próxima frase': 'Следующая фраза',
    Parar: 'Остановить',
    'Ativar modo claro': 'Включить светлую тему',
    'Ativar modo escuro': 'Включить тёмную тему',
    'Opções de exportação': 'Параметры экспорта',
    'Texto. Clique em uma frase para ouvir a partir dela.':
      'Текст. Выберите фразу, чтобы начать прослушивание с неё.',
    'Ouvir tradução da frase {n}': 'Слушать перевод фразы {n}',
    'Velocidade da fala': 'Скорость речи',
    'Diminuir velocidade': 'Замедлить',
    'Aumentar velocidade': 'Ускорить',
    'Testar voz': 'Проверить голос',
    'Controles de leitura': 'Управление воспроизведением',
    'Marque a frase atual para destacá-la no PDF.':
      'Отметьте текущую фразу, чтобы выделить её в PDF.',
    'Treinar frase atual': 'Тренировать текущую фразу',
    'Guardar vocabulário com contexto': 'Сохранить лексику с контекстом',
    'Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e no PDF.':
      'Выберите слово или выражение в предложении. Контекст будет включён в материал и PDF.',
    'Adicionar seleção': 'Добавить выбранное',
    'Selecione uma palavra ou expressão para guardar seu contexto.':
      'Выберите слово или выражение, чтобы сохранить контекст.',
    'Velocidade por etapa': 'Скорость по этапам',
    'Ótimo para treinar a pronúncia.': 'Подходит для тренировки произношения.',
    'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.':
      'Слушайте, не читая; после каждой фразы делайте паузу и повторяйте вслух.',
    'Selecione A e B para repetir um trecho.': 'Выберите A и B, чтобы повторять фрагмент.',
    Espaço: 'Пробел',
    'ouvir/pausar': 'слушать/пауза',
    'frase anterior/próxima': 'предыдущая/следующая фраза',
    'ouvir/pausar ·': 'слушать/пауза ·',
    'frase anterior/próxima ·': 'предыдущая/следующая фраза ·',
    parar: 'остановить',
    'Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem exportar, elas serão perdidas.':
      'Изменения есть только на этой странице. Скачайте новый PDF, чтобы сохранить их; при выходе без экспорта они будут потеряны.',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus textos entre visitas.':
      'Выберите комплект PDF + MP3, только PDF или только аудио. Приложение не сохраняет тексты между посещениями.',
    'Amanhã (recomendado)': 'Завтра (рекомендуется)',
    'Em 3 dias': 'Через 3 дня',
    'Em 7 dias': 'Через 7 дней',
    'Em 14 dias': 'Через 14 дней',
    'Em 30 dias': 'Через 30 дней',
    'Em 60 dias': 'Через 60 дней',
    'Não agendar': 'Не планировать',
    'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.':
      'Дополнительная страница с переводом. Требуется API перевода браузера.',
    'O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.':
      'MP3 использует английский голос Kokoro и загружает модель размером 90–330 МБ при первом запуске.',
    'Transforme este texto em flashcards:': 'Преобразовать этот текст в карточки:',
    'Estudar as palavras': 'Учить слова',
    'Estudar as frases': 'Учить фразы',
    'Frase {atual} de {total}': 'Фраза {atual} из {total}',
    '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.':
      'Доступно голосов: {n}. Совет: в Edge и Chrome есть более естественные онлайн-голоса.',
  },
  'it-IT': {
    '✏️ Editar': '✏️ Modifica',
    '🎧 Ouvir': '🎧 Ascolta',
    'Idioma da leitura': 'Lingua di lettura',
    Voz: 'Voce',
    'Pronto para ouvir': 'Pronto per ascoltare',
    'Marcar frase para revisar': 'Segna la frase da ripassare',
    'Remover marcação para revisar': 'Rimuovi il segno di ripasso',
    'Voltar ao início': "Torna all'inizio",
    'Frase anterior': 'Frase precedente',
    'Próxima frase': 'Frase successiva',
    Parar: 'Ferma',
    'Ativar modo claro': 'Attiva il tema chiaro',
    'Ativar modo escuro': 'Attiva il tema scuro',
    'Opções de exportação': 'Opzioni di esportazione',
    'Texto. Clique em uma frase para ouvir a partir dela.':
      'Testo. Seleziona una frase per ascoltare a partire da quel punto.',
    'Ouvir tradução da frase {n}': 'Ascolta la traduzione della frase {n}',
    'Velocidade da fala': 'Velocità del parlato',
    'Diminuir velocidade': 'Riduci velocità',
    'Aumentar velocidade': 'Aumenta velocità',
    'Testar voz': 'Prova la voce',
    'Controles de leitura': 'Controlli di riproduzione',
    'Marque a frase atual para destacá-la no PDF.':
      'Segna la frase attuale per evidenziarla nel PDF.',
    'Treinar frase atual': 'Esercitati con la frase attuale',
    'Guardar vocabulário com contexto': 'Salva il vocabolario con il contesto',
    'Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e no PDF.':
      'Seleziona una parola o un’espressione in una frase. Il contesto sarà incluso nello studio e nel PDF.',
    'Adicionar seleção': 'Aggiungi selezione',
    'Selecione uma palavra ou expressão para guardar seu contexto.':
      'Seleziona una parola o un’espressione per salvarne il contesto.',
    'Velocidade por etapa': 'Velocità per fase',
    'Ótimo para treinar a pronúncia.': 'Ideale per esercitarsi nella pronuncia.',
    'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.':
      'Ascolta senza leggere; dopo ogni frase fai una pausa e ripeti ad alta voce.',
    'Selecione A e B para repetir um trecho.': 'Seleziona A e B per ripetere un passaggio.',
    Espaço: 'Spazio',
    'ouvir/pausar': 'ascolta/pausa',
    'frase anterior/próxima': 'frase precedente/successiva',
    'ouvir/pausar ·': 'ascolta/pausa ·',
    'frase anterior/próxima ·': 'frase precedente/successiva ·',
    parar: 'ferma',
    'Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem exportar, elas serão perdidas.':
      'Le modifiche sono solo in questa pagina. Scarica un nuovo PDF per conservarle; uscendo senza esportare verranno perse.',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus textos entre visitas.':
      'Scegli il kit PDF + MP3, solo PDF o solo audio. L’app non conserva i tuoi testi tra una visita e l’altra.',
    'Amanhã (recomendado)': 'Domani (consigliato)',
    'Em 3 dias': 'Tra 3 giorni',
    'Em 7 dias': 'Tra 7 giorni',
    'Em 14 dias': 'Tra 14 giorni',
    'Em 30 dias': 'Tra 30 giorni',
    'Em 60 dias': 'Tra 60 giorni',
    'Não agendar': 'Non pianificare',
    'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.':
      'Una pagina aggiuntiva con il testo tradotto. Richiede l’API di traduzione del browser.',
    'O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.':
      'L’MP3 usa la voce inglese Kokoro e scarica un modello da 90–330 MB al primo utilizzo.',
    'Transforme este texto em flashcards:': 'Trasforma questo testo in flashcard:',
    'Estudar as palavras': 'Studia le parole',
    'Estudar as frases': 'Studia le frasi',
    'Frase {atual} de {total}': 'Frase {atual} di {total}',
    '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.':
      '{n} voce disponibili. Suggerimento: Edge e Chrome offrono voci online più naturali.',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_COMUNS)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

const ATRIBUTOS_TRADUZIVEIS = ['aria-label', 'placeholder', 'title', 'alt'];
const textosOriginais = new WeakMap();
const ultimasTraducoes = new WeakMap();
const atributosOriginais = new WeakMap();
const ultimosAtributos = new WeakMap();
let observador;

function normalizar(texto) {
  return String(texto).replace(/\s+/g, ' ').trim();
}

function buscarTraducao(texto, idioma) {
  const catalogo = CATALOGO[idioma];
  if (!catalogo) return undefined;
  const original = normalizar(texto);
  if (catalogo[original]) return catalogo[original];
  const progresso = original.match(/^Frase (\d+) de (\d+)$/);
  if (progresso && catalogo['Frase {atual} de {total}']) {
    return catalogo['Frase {atual} de {total}']
      .replace('{atual}', progresso[1])
      .replace('{total}', progresso[2]);
  }
  const quantidadeVozes = original.match(
    /^(\d+) voz\(es\) disponível\(is\)\. Dica: no Edge e no Chrome há vozes online mais naturais\.$/
  );
  if (
    quantidadeVozes &&
    catalogo['{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.']
  ) {
    return catalogo[
      '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.'
    ].replace('{n}', quantidadeVozes[1]);
  }
  const comIcone = original.match(
    /^((?:\p{Emoji_Presentation}|\p{Extended_Pictographic})\uFE0F?\s+)(.+)$/u
  );
  if (comIcone && catalogo[comIcone[2]]) {
    return `${comIcone[1]}${catalogo[comIcone[2]]}`;
  }
  const numeroFrase = original.match(/^Ouvir tradução da frase (\d+)$/);
  if (numeroFrase && catalogo['Ouvir tradução da frase {n}']) {
    return catalogo['Ouvir tradução da frase {n}'].replace('{n}', numeroFrase[1]);
  }
  const comBandeira = original.match(/^(\p{Regional_Indicator}{2}\s+)(.+)$/u);
  const nome = comBandeira && catalogo[comBandeira[2]];
  return nome ? `${comBandeira[1]}${nome}` : undefined;
}

export function traduzir(texto, idioma = settings.get('idiomaInterface')) {
  return buscarTraducao(texto, idioma) || texto;
}

function ignorarTexto(no) {
  const elemento = no.nodeType === Node.ELEMENT_NODE ? no : no.parentElement;
  return Boolean(
    elemento?.closest(
      '[contenteditable="true"], [data-i18n-ignore], #leitorTexto, #flashcardTexto, textarea'
    )
  );
}

function traduzirSubarvore(raiz, idioma) {
  if (!raiz) return;
  const texto = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (texto.nextNode()) {
    const no = texto.currentNode;
    if (ignorarTexto(no)) continue;
    const atual = no.nodeValue;
    if (!textosOriginais.has(no) || atual !== ultimasTraducoes.get(no)) {
      textosOriginais.set(no, atual);
    }
    const original = textosOriginais.get(no);
    const traducao = buscarTraducao(original, idioma) || original.trim();
    const inicio = original.search(/\S|$/);
    const fim = original.search(/\s*$/);
    const formatada = `${original.slice(0, inicio)}${traducao}${original.slice(fim)}`;
    if (atual !== formatada) no.nodeValue = formatada;
    ultimasTraducoes.set(no, formatada);
  }

  const elementos = [raiz, ...(raiz.querySelectorAll?.('*') || [])];
  for (const elemento of elementos) {
    if (elemento.closest?.('[contenteditable="true"], [data-i18n-ignore]')) continue;
    for (const atributo of ATRIBUTOS_TRADUZIVEIS) {
      const valor = elemento.getAttribute?.(atributo);
      if (!valor) continue;
      let originais = atributosOriginais.get(elemento);
      if (!originais) {
        originais = new Map();
        atributosOriginais.set(elemento, originais);
      }
      let aplicados = ultimosAtributos.get(elemento);
      if (!aplicados) {
        aplicados = new Map();
        ultimosAtributos.set(elemento, aplicados);
      }
      if (!originais.has(atributo) || valor !== aplicados.get(atributo)) {
        originais.set(atributo, valor);
      }
      const original = originais.get(atributo);
      const traducao = buscarTraducao(original, idioma) || original;
      if (valor !== traducao) elemento.setAttribute(atributo, traducao);
      aplicados.set(atributo, traducao);
    }
  }
}

export function aplicarIdiomaInterface(idioma) {
  const locale = IDIOMAS_INTERFACE[idioma] ? idioma : IDIOMA_INTERFACE_PADRAO;
  const seletor = document.getElementById('idiomaInterface');
  if (seletor) seletor.value = locale;
  document.documentElement.lang = locale;
  traduzirSubarvore(document.body, locale);
  document.dispatchEvent(
    new CustomEvent('idioma-interface-alterado', { detail: { idioma: locale } })
  );
  return locale;
}

export function iniciarIdiomaInterface() {
  const seletor = document.getElementById('idiomaInterface');
  if (!seletor) return;
  seletor.value = settings.get('idiomaInterface') || IDIOMA_INTERFACE_PADRAO;
  aplicarIdiomaInterface(seletor.value);
  seletor.addEventListener('change', () => {
    settings.set('idiomaInterface', seletor.value);
    aplicarIdiomaInterface(seletor.value);
  });

  observador?.disconnect();
  observador = new MutationObserver((mutacoes) => {
    const idioma = settings.get('idiomaInterface') || IDIOMA_INTERFACE_PADRAO;
    for (const mutacao of mutacoes) {
      if (mutacao.type === 'characterData') {
        traduzirSubarvore(mutacao.target.parentElement, idioma);
      } else if (mutacao.type === 'attributes') {
        traduzirSubarvore(mutacao.target, idioma);
      } else {
        mutacao.addedNodes.forEach((no) => {
          if (no.nodeType === Node.ELEMENT_NODE) traduzirSubarvore(no, idioma);
          else if (no.nodeType === Node.TEXT_NODE) traduzirSubarvore(no.parentElement, idioma);
        });
      }
    }
  });
  observador.observe(document.body, {
    attributes: true,
    attributeFilter: ATRIBUTOS_TRADUZIVEIS,
    childList: true,
    subtree: true,
    characterData: true,
  });
}
