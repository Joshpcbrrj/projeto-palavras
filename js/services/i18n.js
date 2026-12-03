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

const ROTULOS_FLUXOS = {
  'en-US': {
    'Idioma da pronúncia': 'Pronunciation language',
    Etapas: 'Steps',
    'Progresso do estudo': 'Study progress',
    'Controles do estudo': 'Study controls',
    'Controles de leitura': 'Reading controls',
    'Opções de resposta': 'Response options',
    'Escuta ativa': 'Active listening',
    Shadowing: 'Shadowing',
    Ditado: 'Dictation',
    'Complete a lacuna': 'Fill in the blank',
    'Quiz de vocabulário': 'Vocabulary quiz',
    'Palavra → significado': 'Word → meaning',
    'Significado → palavra': 'Meaning → word',
    'Progresso desta sessão será perdido se você sair sem exportar o PDF atualizado.':
      'This session’s progress will be lost if you leave without exporting the updated PDF.',
    'Palavra {atual} de {total}': 'Word {atual} of {total}',
    'Frase {atual} de {total}': 'Sentence {atual} of {total}',
    'Página {atual} de {total}': 'Page {atual} of {total}',
    'Mais opções': 'More options',
    'Ouvir novamente': 'Listen again',
    'Marcar como entendi': 'Mark as understood',
    'Marcar para revisar': 'Mark for review',
    'Minhas palavras importantes': 'My important words',
    'Revisar em': 'Review on',
    'Gerado em': 'Generated on',
    Conteúdo: 'Content',
    Contexto: 'Context',
    Significado: 'Meaning',
    Nota: 'Note',
    Fonte: 'Source',
    'Última revisão': 'Last reviewed',
    'Nível de dificuldade': 'Difficulty level',
    Fraca: 'Weak',
    Forte: 'Strong',
    'este item precisa de mais prática.': 'this item needs more practice.',
    'Como revisar este arquivo': 'How to review this file',
    'Marque cada etapa durante o estudo.': 'Check off each step as you study.',
    'Estudei.': 'Studied.',
    'Consegui compreender.': 'I understood it.',
    'Consegui lembrar sem consultar.': 'I recalled it without looking.',
    'Preciso revisar novamente.': 'I need to review it again.',
    'A lista abaixo contém apenas os itens marcados para revisão.':
      'The list below contains only items marked for review.',
    'Inclua todos os itens': 'Include all items',
    'Inclua apenas os itens para revisar': 'Include review items only',
    'Minhas marcações': 'My marks',
    'Não foi possível abrir o arquivo.': 'Could not open the file.',
    'Nenhum arquivo selecionado.': 'No file selected.',
    'A tradução não está disponível neste navegador.':
      'Translation is unavailable in this browser.',
    'A tradução não está disponível para este par de idiomas.':
      'Translation is unavailable for this language pair.',
    'Não foi possível traduzir este conteúdo.': 'Could not translate this content.',
    'O navegador não oferece suporte à síntese de voz.':
      'This browser does not support speech synthesis.',
    'Não foi possível iniciar a reprodução.': 'Could not start playback.',
    'A reprodução foi interrompida.': 'Playback was interrupted.',
    'Não há áudio para reproduzir.': 'There is no audio to play.',
    'Gerando áudio…': 'Generating audio…',
    'Preparando o modelo…': 'Preparing the model…',
    'Cancelando…': 'Cancelling…',
    Cancelar: 'Cancel',
    'Tentar novamente': 'Try again',
    'Baixar novamente': 'Download again',
    'Abrir outro arquivo': 'Open another file',
  },
  'es-ES': {
    'Idioma da pronúncia': 'Idioma de pronunciación',
    Etapas: 'Etapas',
    'Progresso do estudo': 'Progreso del estudio',
    'Controles do estudo': 'Controles del estudio',
    'Controles de leitura': 'Controles de lectura',
    'Opções de resposta': 'Opciones de respuesta',
    'Escuta ativa': 'Escucha activa',
    Shadowing: 'Imitación oral',
    Ditado: 'Dictado',
    'Complete a lacuna': 'Completa el espacio',
    'Quiz de vocabulário': 'Cuestionario de vocabulario',
    'Palavra → significado': 'Palabra → significado',
    'Significado → palavra': 'Significado → palabra',
    'Progresso desta sessão será perdido se você sair sem exportar o PDF atualizado.':
      'El progreso de esta sesión se perderá si sales sin exportar el PDF actualizado.',
    'Palavra {atual} de {total}': 'Palabra {atual} de {total}',
    'Frase {atual} de {total}': 'Frase {atual} de {total}',
    'Página {atual} de {total}': 'Página {atual} de {total}',
    'Mais opções': 'Más opciones',
    'Ouvir novamente': 'Escuchar de nuevo',
    'Marcar como entendi': 'Marcar como entendido',
    'Marcar para revisar': 'Marcar para repasar',
    'Minhas palavras importantes': 'Mis palabras importantes',
    'Revisar em': 'Repasar el',
    'Gerado em': 'Generado el',
    Conteúdo: 'Contenido',
    Contexto: 'Contexto',
    Significado: 'Significado',
    Nota: 'Nota',
    Fonte: 'Fuente',
    'Última revisão': 'Última revisión',
    'Nível de dificuldade': 'Nivel de dificultad',
    Fraca: 'Débil',
    Forte: 'Fuerte',
    'este item precisa de mais prática.': 'este elemento necesita más práctica.',
    'Como revisar este arquivo': 'Cómo repasar este archivo',
    'Marque cada etapa durante o estudo.': 'Marca cada etapa durante el estudio.',
    'Estudei.': 'Lo he estudiado.',
    'Consegui compreender.': 'Lo he comprendido.',
    'Consegui lembrar sem consultar.': 'Lo he recordado sin consultar.',
    'Preciso revisar novamente.': 'Necesito repasarlo de nuevo.',
    'A lista abaixo contém apenas os itens marcados para revisão.':
      'La lista siguiente solo contiene los elementos marcados para repasar.',
    'Inclua todos os itens': 'Incluir todos los elementos',
    'Inclua apenas os itens para revisar': 'Incluir solo los elementos para repasar',
    'Minhas marcações': 'Mis marcas',
    'Não foi possível abrir o arquivo.': 'No se pudo abrir el archivo.',
    'Nenhum arquivo selecionado.': 'No se ha seleccionado ningún archivo.',
    'A tradução não está disponível neste navegador.':
      'La traducción no está disponible en este navegador.',
    'A tradução não está disponível para este par de idiomas.':
      'La traducción no está disponible para este par de idiomas.',
    'Não foi possível traduzir este conteúdo.': 'No se pudo traducir este contenido.',
    'O navegador não oferece suporte à síntese de voz.':
      'Este navegador no admite la síntesis de voz.',
    'Não foi possível iniciar a reprodução.': 'No se pudo iniciar la reproducción.',
    'A reprodução foi interrompida.': 'La reproducción se interrumpió.',
    'Não há áudio para reproduzir.': 'No hay audio para reproducir.',
    'Gerando áudio…': 'Generando audio…',
    'Preparando o modelo…': 'Preparando el modelo…',
    'Cancelando…': 'Cancelando…',
    Cancelar: 'Cancelar',
    'Tentar novamente': 'Intentar de nuevo',
    'Baixar novamente': 'Descargar de nuevo',
    'Abrir outro arquivo': 'Abrir otro archivo',
  },
  'fr-FR': {
    'Idioma da pronúncia': 'Langue de prononciation',
    Etapas: 'Étapes',
    'Progresso do estudo': 'Progression de l’étude',
    'Controles do estudo': 'Commandes de l’étude',
    'Controles de leitura': 'Commandes de lecture',
    'Opções de resposta': 'Options de réponse',
    'Escuta ativa': 'Écoute active',
    Shadowing: 'Répétition en simultané',
    Ditado: 'Dictée',
    'Complete a lacuna': 'Compléter le blanc',
    'Quiz de vocabulário': 'Quiz de vocabulaire',
    'Palavra → significado': 'Mot → signification',
    'Significado → palavra': 'Signification → mot',
    'Progresso desta sessão será perdido se você sair sem exportar o PDF atualizado.':
      'La progression de cette session sera perdue si vous quittez sans exporter le PDF mis à jour.',
    'Palavra {atual} de {total}': 'Mot {atual} sur {total}',
    'Frase {atual} de {total}': 'Phrase {atual} sur {total}',
    'Página {atual} de {total}': 'Page {atual} sur {total}',
    'Mais opções': 'Plus d’options',
    'Ouvir novamente': 'Écouter à nouveau',
    'Marcar como entendi': 'Marquer comme compris',
    'Marcar para revisar': 'Marquer pour réviser',
    'Minhas palavras importantes': 'Mes mots importants',
    'Revisar em': 'À réviser le',
    'Gerado em': 'Généré le',
    Conteúdo: 'Contenu',
    Contexto: 'Contexte',
    Significado: 'Signification',
    Nota: 'Note',
    Fonte: 'Source',
    'Última revisão': 'Dernière révision',
    'Nível de dificuldade': 'Niveau de difficulté',
    Fraca: 'Faible',
    Forte: 'Fort',
    'este item precisa de mais prática.': 'cet élément nécessite plus de pratique.',
    'Como revisar este arquivo': 'Comment réviser ce fichier',
    'Marque cada etapa durante o estudo.': 'Cochez chaque étape pendant l’étude.',
    'Estudei.': 'Étudié.',
    'Consegui compreender.': 'J’ai compris.',
    'Consegui lembrar sem consultar.': 'Je m’en suis souvenu sans consulter.',
    'Preciso revisar novamente.': 'Je dois réviser à nouveau.',
    'A lista abaixo contém apenas os itens marcados para revisão.':
      'La liste ci-dessous contient uniquement les éléments marqués pour révision.',
    'Inclua todos os itens': 'Inclure tous les éléments',
    'Inclua apenas os itens para revisar': 'Inclure uniquement les éléments à réviser',
    'Minhas marcações': 'Mes marques',
    'Não foi possível abrir o arquivo.': 'Impossible d’ouvrir le fichier.',
    'Nenhum arquivo selecionado.': 'Aucun fichier sélectionné.',
    'A tradução não está disponível neste navegador.':
      'La traduction n’est pas disponible dans ce navigateur.',
    'A tradução não está disponível para este par de idiomas.':
      'La traduction n’est pas disponible pour cette paire de langues.',
    'Não foi possível traduzir este conteúdo.': 'Impossible de traduire ce contenu.',
    'O navegador não oferece suporte à síntese de voz.':
      'Ce navigateur ne prend pas en charge la synthèse vocale.',
    'Não foi possível iniciar a reprodução.': 'Impossible de démarrer la lecture.',
    'A reprodução foi interrompida.': 'La lecture a été interrompue.',
    'Não há áudio para reproduzir.': 'Aucun audio à lire.',
    'Gerando áudio…': 'Génération de l’audio…',
    'Preparando o modelo…': 'Préparation du modèle…',
    'Cancelando…': 'Annulation…',
    Cancelar: 'Annuler',
    'Tentar novamente': 'Réessayer',
    'Baixar novamente': 'Télécharger à nouveau',
    'Abrir outro arquivo': 'Ouvrir un autre fichier',
  },
  'ja-JP': {
    'Idioma da pronúncia': '発音の言語',
    Etapas: 'ステップ',
    'Progresso do estudo': '学習の進捗',
    'Controles do estudo': '学習コントロール',
    'Controles de leitura': '読書コントロール',
    'Opções de resposta': '回答オプション',
    'Escuta ativa': 'アクティブリスニング',
    Shadowing: 'シャドーイング',
    Ditado: 'ディクテーション',
    'Complete a lacuna': '空欄を埋める',
    'Quiz de vocabulário': '語彙クイズ',
    'Palavra → significado': '単語 → 意味',
    'Significado → palavra': '意味 → 単語',
    'Progresso desta sessão será perdido se você sair sem exportar o PDF atualizado.':
      '更新したPDFをエクスポートせずに終了すると、このセッションの進捗は失われます。',
    'Palavra {atual} de {total}': '単語 {atual}/{total}',
    'Frase {atual} de {total}': '文 {atual}/{total}',
    'Página {atual} de {total}': 'ページ {atual}/{total}',
    'Mais opções': 'その他のオプション',
    'Ouvir novamente': 'もう一度聞く',
    'Marcar como entendi': '理解済みにする',
    'Marcar para revisar': '復習用にマーク',
    'Minhas palavras importantes': '重要な単語',
    'Revisar em': '復習日',
    'Gerado em': '作成日',
    Conteúdo: '内容',
    Contexto: '文脈',
    Significado: '意味',
    Nota: 'メモ',
    Fonte: '出典',
    'Última revisão': '最終復習日',
    'Nível de dificuldade': '難易度',
    Fraca: '弱い',
    Forte: '強い',
    'este item precisa de mais prática.': 'この項目はさらに練習が必要です。',
    'Como revisar este arquivo': 'このファイルの復習方法',
    'Marque cada etapa durante o estudo.': '学習中に各ステップをチェックしてください。',
    'Estudei.': '学習した。',
    'Consegui compreender.': '理解できた。',
    'Consegui lembrar sem consultar.': '見ずに思い出せた。',
    'Preciso revisar novamente.': 'もう一度復習する必要がある。',
    'A lista abaixo contém apenas os itens marcados para revisão.':
      '以下のリストには復習対象としてマークした項目のみ表示されます。',
    'Inclua todos os itens': 'すべての項目を含める',
    'Inclua apenas os itens para revisar': '復習対象のみを含める',
    'Minhas marcações': 'マークした項目',
    'Não foi possível abrir o arquivo.': 'ファイルを開けませんでした。',
    'Nenhum arquivo selecionado.': 'ファイルが選択されていません。',
    'A tradução não está disponível neste navegador.': 'このブラウザーでは翻訳を利用できません。',
    'A tradução não está disponível para este par de idiomas.':
      'この言語の組み合わせでは翻訳を利用できません。',
    'Não foi possível traduzir este conteúdo.': 'この内容を翻訳できませんでした。',
    'O navegador não oferece suporte à síntese de voz.':
      'このブラウザーは音声合成に対応していません。',
    'Não foi possível iniciar a reprodução.': '再生を開始できませんでした。',
    'A reprodução foi interrompida.': '再生が中断されました。',
    'Não há áudio para reproduzir.': '再生する音声がありません。',
    'Gerando áudio…': '音声を生成しています…',
    'Preparando o modelo…': 'モデルを準備しています…',
    'Cancelando…': 'キャンセルしています…',
    Cancelar: 'キャンセル',
    'Tentar novamente': '再試行',
    'Baixar novamente': '再ダウンロード',
    'Abrir outro arquivo': '別のファイルを開く',
  },
  'zh-CN': {
    'Idioma da pronúncia': '发音语言',
    Etapas: '步骤',
    'Progresso do estudo': '学习进度',
    'Controles do estudo': '学习控制',
    'Controles de leitura': '阅读控制',
    'Opções de resposta': '回答选项',
    'Escuta ativa': '主动听力',
    Shadowing: '跟读',
    Ditado: '听写',
    'Complete a lacuna': '填空',
    'Quiz de vocabulário': '词汇测验',
    'Palavra → significado': '单词 → 含义',
    'Significado → palavra': '含义 → 单词',
    'Progresso desta sessão será perdido se você sair sem exportar o PDF atualizado.':
      '如果退出前未导出更新后的 PDF，本次学习进度将会丢失。',
    'Palavra {atual} de {total}': '单词 {atual}/{total}',
    'Frase {atual} de {total}': '句子 {atual}/{total}',
    'Página {atual} de {total}': '第 {atual}/{total} 页',
    'Mais opções': '更多选项',
    'Ouvir novamente': '再听一次',
    'Marcar como entendi': '标记为已理解',
    'Marcar para revisar': '标记以供复习',
    'Minhas palavras importantes': '我的重点单词',
    'Revisar em': '复习日期',
    'Gerado em': '生成日期',
    Conteúdo: '内容',
    Contexto: '上下文',
    Significado: '含义',
    Nota: '备注',
    Fonte: '来源',
    'Última revisão': '上次复习',
    'Nível de dificuldade': '难度',
    Fraca: '较弱',
    Forte: '较强',
    'este item precisa de mais prática.': '此项目需要更多练习。',
    'Como revisar este arquivo': '如何复习此文件',
    'Marque cada etapa durante o estudo.': '学习时勾选每个步骤。',
    'Estudei.': '已学习。',
    'Consegui compreender.': '已理解。',
    'Consegui lembrar sem consultar.': '未查看提示也能记起。',
    'Preciso revisar novamente.': '需要再次复习。',
    'A lista abaixo contém apenas os itens marcados para revisão.':
      '以下列表仅包含标记为需要复习的项目。',
    'Inclua todos os itens': '包含所有项目',
    'Inclua apenas os itens para revisar': '仅包含需要复习的项目',
    'Minhas marcações': '我的标记',
    'Não foi possível abrir o arquivo.': '无法打开文件。',
    'Nenhum arquivo selecionado.': '未选择文件。',
    'A tradução não está disponível neste navegador.': '此浏览器不支持翻译。',
    'A tradução não está disponível para este par de idiomas.': '此语言组合不支持翻译。',
    'Não foi possível traduzir este conteúdo.': '无法翻译此内容。',
    'O navegador não oferece suporte à síntese de voz.': '此浏览器不支持语音合成。',
    'Não foi possível iniciar a reprodução.': '无法开始播放。',
    'A reprodução foi interrompida.': '播放已中断。',
    'Não há áudio para reproduzir.': '没有可播放的音频。',
    'Gerando áudio…': '正在生成音频…',
    'Preparando o modelo…': '正在准备模型…',
    'Cancelando…': '正在取消…',
    Cancelar: '取消',
    'Tentar novamente': '重试',
    'Baixar novamente': '重新下载',
    'Abrir outro arquivo': '打开其他文件',
  },
  'ru-RU': {
    'Idioma da pronúncia': 'Язык произношения',
    Etapas: 'Этапы',
    'Progresso do estudo': 'Прогресс обучения',
    'Controles do estudo': 'Управление обучением',
    'Controles de leitura': 'Управление чтением',
    'Opções de resposta': 'Варианты ответа',
    'Escuta ativa': 'Активное слушание',
    Shadowing: 'Повторение за диктором',
    Ditado: 'Диктант',
    'Complete a lacuna': 'Заполните пропуск',
    'Quiz de vocabulário': 'Тест словарного запаса',
    'Palavra → significado': 'Слово → значение',
    'Significado → palavra': 'Значение → слово',
    'Progresso desta sessão será perdido se você sair sem exportar o PDF atualizado.':
      'Прогресс этой сессии будет потерян, если вы выйдете, не экспортировав обновлённый PDF.',
    'Palavra {atual} de {total}': 'Слово {atual} из {total}',
    'Frase {atual} de {total}': 'Предложение {atual} из {total}',
    'Página {atual} de {total}': 'Страница {atual} из {total}',
    'Mais opções': 'Другие параметры',
    'Ouvir novamente': 'Прослушать ещё раз',
    'Marcar como entendi': 'Отметить как понятное',
    'Marcar para revisar': 'Отметить для повторения',
    'Minhas palavras importantes': 'Мои важные слова',
    'Revisar em': 'Повторить',
    'Gerado em': 'Создано',
    Conteúdo: 'Содержание',
    Contexto: 'Контекст',
    Significado: 'Значение',
    Nota: 'Заметка',
    Fonte: 'Источник',
    'Última revisão': 'Последнее повторение',
    'Nível de dificuldade': 'Уровень сложности',
    Fraca: 'Низкий',
    Forte: 'Высокий',
    'este item precisa de mais prática.': 'этот материал требует дополнительной практики.',
    'Como revisar este arquivo': 'Как повторять материал из файла',
    'Marque cada etapa durante o estudo.': 'Отмечайте каждый этап во время занятий.',
    'Estudei.': 'Изучено.',
    'Consegui compreender.': 'Понял(а).',
    'Consegui lembrar sem consultar.': 'Вспомнил(а) без подсказки.',
    'Preciso revisar novamente.': 'Нужно повторить ещё раз.',
    'A lista abaixo contém apenas os itens marcados para revisão.':
      'В списке ниже только материалы, отмеченные для повторения.',
    'Inclua todos os itens': 'Включить все материалы',
    'Inclua apenas os itens para revisar': 'Включить только материалы для повторения',
    'Minhas marcações': 'Мои отметки',
    'Não foi possível abrir o arquivo.': 'Не удалось открыть файл.',
    'Nenhum arquivo selecionado.': 'Файл не выбран.',
    'A tradução não está disponível neste navegador.': 'Перевод недоступен в этом браузере.',
    'A tradução não está disponível para este par de idiomas.':
      'Перевод для этой языковой пары недоступен.',
    'Não foi possível traduzir este conteúdo.': 'Не удалось перевести этот материал.',
    'O navegador não oferece suporte à síntese de voz.':
      'Этот браузер не поддерживает синтез речи.',
    'Não foi possível iniciar a reprodução.': 'Не удалось начать воспроизведение.',
    'A reprodução foi interrompida.': 'Воспроизведение прервано.',
    'Não há áudio para reproduzir.': 'Нет аудио для воспроизведения.',
    'Gerando áudio…': 'Создание аудио…',
    'Preparando o modelo…': 'Подготовка модели…',
    'Cancelando…': 'Отмена…',
    Cancelar: 'Отмена',
    'Tentar novamente': 'Повторить попытку',
    'Baixar novamente': 'Скачать ещё раз',
    'Abrir outro arquivo': 'Открыть другой файл',
  },
  'it-IT': {
    'Idioma da pronúncia': 'Lingua di pronuncia',
    Etapas: 'Fasi',
    'Progresso do estudo': 'Progresso dello studio',
    'Controles do estudo': 'Controlli dello studio',
    'Controles de leitura': 'Controlli di lettura',
    'Opções de resposta': 'Opzioni di risposta',
    'Escuta ativa': 'Ascolto attivo',
    Shadowing: 'Shadowing',
    Ditado: 'Dettato',
    'Complete a lacuna': 'Completa lo spazio',
    'Quiz de vocabulário': 'Quiz di vocabolario',
    'Palavra → significado': 'Parola → significato',
    'Significado → palavra': 'Significato → parola',
    'Progresso desta sessão será perdido se você sair sem exportar o PDF atualizado.':
      'I progressi di questa sessione andranno persi se esci senza esportare il PDF aggiornato.',
    'Palavra {atual} de {total}': 'Parola {atual} di {total}',
    'Frase {atual} de {total}': 'Frase {atual} di {total}',
    'Página {atual} de {total}': 'Pagina {atual} di {total}',
    'Mais opções': 'Altre opzioni',
    'Ouvir novamente': 'Ascolta di nuovo',
    'Marcar como entendi': 'Segna come compreso',
    'Marcar para revisar': 'Segna per il ripasso',
    'Minhas palavras importantes': 'Le mie parole importanti',
    'Revisar em': 'Ripassa il',
    'Gerado em': 'Generato il',
    Conteúdo: 'Contenuto',
    Contexto: 'Contesto',
    Significado: 'Significato',
    Nota: 'Nota',
    Fonte: 'Fonte',
    'Última revisão': 'Ultimo ripasso',
    'Nível de dificuldade': 'Livello di difficoltà',
    Fraca: 'Debole',
    Forte: 'Forte',
    'este item precisa de mais prática.': 'questo elemento richiede ulteriore pratica.',
    'Como revisar este arquivo': 'Come ripassare questo file',
    'Marque cada etapa durante o estudo.': 'Spunta ogni fase durante lo studio.',
    'Estudei.': 'Studiato.',
    'Consegui compreender.': 'Ho capito.',
    'Consegui lembrar sem consultar.': 'Ho ricordato senza consultare.',
    'Preciso revisar novamente.': 'Devo ripassare di nuovo.',
    'A lista abaixo contém apenas os itens marcados para revisão.':
      'L’elenco seguente contiene solo gli elementi contrassegnati per il ripasso.',
    'Inclua todos os itens': 'Includi tutti gli elementi',
    'Inclua apenas os itens para revisar': 'Includi solo gli elementi da ripassare',
    'Minhas marcações': 'Le mie selezioni',
    'Não foi possível abrir o arquivo.': 'Impossibile aprire il file.',
    'Nenhum arquivo selecionado.': 'Nessun file selezionato.',
    'A tradução não está disponível neste navegador.':
      'La traduzione non è disponibile in questo browser.',
    'A tradução não está disponível para este par de idiomas.':
      'La traduzione non è disponibile per questa coppia di lingue.',
    'Não foi possível traduzir este conteúdo.': 'Impossibile tradurre questo contenuto.',
    'O navegador não oferece suporte à síntese de voz.':
      'Questo browser non supporta la sintesi vocale.',
    'Não foi possível iniciar a reprodução.': 'Impossibile avviare la riproduzione.',
    'A reprodução foi interrompida.': 'La riproduzione è stata interrotta.',
    'Não há áudio para reproduzir.': 'Non ci sono audio da riprodurre.',
    'Gerando áudio…': 'Generazione audio…',
    'Preparando o modelo…': 'Preparazione del modello…',
    'Cancelando…': 'Annullamento…',
    Cancelar: 'Annulla',
    'Tentar novamente': 'Riprova',
    'Baixar novamente': 'Scarica di nuovo',
    'Abrir outro arquivo': 'Apri un altro file',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_FLUXOS)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

const ROTULOS_PDF = {
  'en-US': {
    palavra: 'word',
    palavras: 'words',
    frase: 'sentence',
    frases: 'sentences',
    texto: 'text',
    textos: 'texts',
    Estudei: 'Studied',
    'Compreendi sem consultar': 'Understood without looking',
    'Lembrei sem consultar': 'Recalled without looking',
    'Preciso revisar novamente': 'Need to review again',
    Licença: 'License',
    'itens destacados precisam de atenção na próxima sessão.':
      'highlighted items need attention in the next session.',
    'Os parágrafos e títulos estão na mesma ordem do texto original.':
      'Paragraphs and headings follow the same order as the original text.',
    'Os números seguem a mesma ordem da lista original.':
      'Numbering follows the same order as the original list.',
    'Checklist da revisão — marque durante o estudo': 'Review checklist — check off while studying',
    'As marcações manuais não atualizam os metadados do arquivo.':
      'Manual checkmarks do not update the file metadata.',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este PDF.':
      'Open Aprendendo Palavras, choose "Review file", and select this PDF.',
  },
  'es-ES': {
    palavra: 'palabra',
    palavras: 'palabras',
    frase: 'frase',
    frases: 'frases',
    texto: 'texto',
    textos: 'textos',
    Estudei: 'Estudié',
    'Compreendi sem consultar': 'Lo comprendí sin consultar',
    'Lembrei sem consultar': 'Lo recordé sin consultar',
    'Preciso revisar novamente': 'Necesito repasarlo de nuevo',
    Licença: 'Licencia',
    'itens destacados precisam de atenção na próxima sessão.':
      'los elementos resaltados necesitan atención en la próxima sesión.',
    'Os parágrafos e títulos estão na mesma ordem do texto original.':
      'Los párrafos y títulos siguen el mismo orden que el texto original.',
    'Os números seguem a mesma ordem da lista original.':
      'La numeración sigue el mismo orden que la lista original.',
    'Checklist da revisão — marque durante o estudo':
      'Lista de repaso — marca cada paso al estudiar',
    'As marcações manuais não atualizam os metadados do arquivo.':
      'Las marcas manuales no actualizan los metadatos del archivo.',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este PDF.':
      'Abre Aprendendo Palavras, elige «Repasar archivo» y selecciona este PDF.',
  },
  'fr-FR': {
    palavra: 'mot',
    palavras: 'mots',
    frase: 'phrase',
    frases: 'phrases',
    texto: 'texte',
    textos: 'textes',
    Estudei: 'Étudié',
    'Compreendi sem consultar': 'Compris sans consulter',
    'Lembrei sem consultar': 'Retenu sans consulter',
    'Preciso revisar novamente': 'Je dois réviser à nouveau',
    Licença: 'Licence',
    'itens destacados precisam de atenção na próxima sessão.':
      'les éléments mis en évidence nécessitent votre attention lors de la prochaine session.',
    'Os parágrafos e títulos estão na mesma ordem do texto original.':
      'Les paragraphes et les titres suivent le même ordre que le texte original.',
    'Os números seguem a mesma ordem da lista original.':
      'La numérotation suit le même ordre que la liste originale.',
    'Checklist da revisão — marque durante o estudo':
      'Liste de révision — cochez les étapes pendant l’étude',
    'As marcações manuais não atualizam os metadados do arquivo.':
      'Les coches manuelles ne mettent pas à jour les métadonnées du fichier.',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este PDF.':
      'Ouvrez Aprendendo Palavras, choisissez « Réviser le fichier » et sélectionnez ce PDF.',
  },
  'ja-JP': {
    palavra: '単語',
    palavras: '単語',
    frase: '文',
    frases: '文',
    texto: 'テキスト',
    textos: 'テキスト',
    Estudei: '学習した',
    'Compreendi sem consultar': '見ずに理解できた',
    'Lembrei sem consultar': '見ずに思い出せた',
    'Preciso revisar novamente': 'もう一度復習する必要がある',
    Licença: 'ライセンス',
    'itens destacados precisam de atenção na próxima sessão.':
      'ハイライトされた項目は次回の学習で確認してください。',
    'Os parágrafos e títulos estão na mesma ordem do texto original.':
      '段落と見出しは元の文章と同じ順序です。',
    'Os números seguem a mesma ordem da lista original.': '番号は元のリストと同じ順序です。',
    'Checklist da revisão — marque durante o estudo':
      '復習チェックリスト — 学習中にチェックしてください',
    'As marcações manuais não atualizam os metadados do arquivo.':
      '手動のチェックはファイルのメタデータを更新しません。',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este PDF.':
      'Aprendendo Palavrasを開き、「ファイルを復習」を選択してこのPDFを選んでください。',
  },
  'zh-CN': {
    palavra: '单词',
    palavras: '单词',
    frase: '句子',
    frases: '句子',
    texto: '文本',
    textos: '文本',
    Estudei: '已学习',
    'Compreendi sem consultar': '未查看提示也能理解',
    'Lembrei sem consultar': '未查看提示也能记起',
    'Preciso revisar novamente': '需要再次复习',
    Licença: '许可',
    'itens destacados precisam de atenção na próxima sessão.': '高亮项目需要在下次学习时重点复习。',
    'Os parágrafos e títulos estão na mesma ordem do texto original.': '段落和标题顺序与原文相同。',
    'Os números seguem a mesma ordem da lista original.': '编号顺序与原列表相同。',
    'Checklist da revisão — marque durante o estudo': '复习清单 — 学习时勾选',
    'As marcações manuais não atualizam os metadados do arquivo.': '手动勾选不会更新文件元数据。',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este PDF.':
      '打开 Aprendendo Palavras，选择“复习文件”，然后选择此 PDF。',
  },
  'ru-RU': {
    palavra: 'слово',
    palavras: 'слова',
    frase: 'предложение',
    frases: 'предложения',
    texto: 'текст',
    textos: 'тексты',
    Estudei: 'Изучено',
    'Compreendi sem consultar': 'Понял(а) без подсказки',
    'Lembrei sem consultar': 'Вспомнил(а) без подсказки',
    'Preciso revisar novamente': 'Нужно повторить ещё раз',
    Licença: 'Лицензия',
    'itens destacados precisam de atenção na próxima sessão.':
      'выделенные материалы требуют внимания на следующем занятии.',
    'Os parágrafos e títulos estão na mesma ordem do texto original.':
      'Абзацы и заголовки расположены в том же порядке, что и в исходном тексте.',
    'Os números seguem a mesma ordem da lista original.':
      'Нумерация соответствует исходному списку.',
    'Checklist da revisão — marque durante o estudo':
      'Список повторения — отмечайте по ходу занятий',
    'As marcações manuais não atualizam os metadados do arquivo.':
      'Ручные отметки не обновляют метаданные файла.',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este PDF.':
      'Откройте Aprendendo Palavras, выберите «Повторить файл» и укажите этот PDF.',
  },
  'it-IT': {
    palavra: 'parola',
    palavras: 'parole',
    frase: 'frase',
    frases: 'frasi',
    texto: 'testo',
    textos: 'testi',
    Estudei: 'Studiato',
    'Compreendi sem consultar': 'Ho capito senza consultare',
    'Lembrei sem consultar': 'Ho ricordato senza consultare',
    'Preciso revisar novamente': 'Devo ripassare di nuovo',
    Licença: 'Licenza',
    'itens destacados precisam de atenção na próxima sessão.':
      'gli elementi evidenziati richiedono attenzione nella prossima sessione.',
    'Os parágrafos e títulos estão na mesma ordem do texto original.':
      'I paragrafi e i titoli seguono lo stesso ordine del testo originale.',
    'Os números seguem a mesma ordem da lista original.':
      'La numerazione segue lo stesso ordine dell’elenco originale.',
    'Checklist da revisão — marque durante o estudo':
      'Lista di ripasso — spunta le fasi durante lo studio',
    'As marcações manuais não atualizam os metadados do arquivo.':
      'Le spunte manuali non aggiornano i metadati del file.',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este PDF.':
      'Apri Aprendendo Palavras, scegli «Ripassa file» e seleziona questo PDF.',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_PDF)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Bloco "Apoie o projeto", no fim de todas as telas. */
const ROTULOS_APOIO = {
  'en-US': {
    'Apoie o projeto': 'Support the project',
    'O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode apoiar o desenvolvimento.':
      'Aprendendo Palavras is free and open source. If it helps you study, you can support its development.',
    'Outras criptomoedas (HiddenSwap)': 'Other cryptocurrencies (HiddenSwap)',
    'Pagar com Pix': 'Pay with Pix',
    'Copiar endereço': 'Copy address',
    'Pagar pelo HiddenSwap': 'Pay with HiddenSwap',
    'QR code para apoiar com Pix': 'QR code to support with Pix',
    'QR code para apoiar com Bitcoin pela BlueWallet':
      'QR code to support with Bitcoin via BlueWallet',
    'QR code para apoiar com outras criptomoedas pelo HiddenSwap':
      'QR code to support with other cryptocurrencies via HiddenSwap',
    'Endereço copiado.': 'Address copied.',
    'Não foi possível copiar. Selecione o endereço e copie manualmente.':
      'Could not copy. Select the address and copy it manually.',
  },
  'es-ES': {
    'Apoie o projeto': 'Apoya el proyecto',
    'O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode apoiar o desenvolvimento.':
      'Aprendendo Palavras es gratuito y abierto. Si te ayuda a estudiar, puedes apoyar su desarrollo.',
    'Outras criptomoedas (HiddenSwap)': 'Otras criptomonedas (HiddenSwap)',
    'Pagar com Pix': 'Pagar con Pix',
    'Copiar endereço': 'Copiar dirección',
    'Pagar pelo HiddenSwap': 'Pagar con HiddenSwap',
    'QR code para apoiar com Pix': 'Código QR para apoyar con Pix',
    'QR code para apoiar com Bitcoin pela BlueWallet':
      'Código QR para apoyar con Bitcoin mediante BlueWallet',
    'QR code para apoiar com outras criptomoedas pelo HiddenSwap':
      'Código QR para apoyar con otras criptomonedas mediante HiddenSwap',
    'Endereço copiado.': 'Dirección copiada.',
    'Não foi possível copiar. Selecione o endereço e copie manualmente.':
      'No se pudo copiar. Selecciona la dirección y cópiala manualmente.',
  },
  'fr-FR': {
    'Apoie o projeto': 'Soutenir le projet',
    'O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode apoiar o desenvolvimento.':
      'Aprendendo Palavras est gratuit et open source. S’il vous aide à étudier, vous pouvez soutenir son développement.',
    'Outras criptomoedas (HiddenSwap)': 'Autres cryptomonnaies (HiddenSwap)',
    'Pagar com Pix': 'Payer avec Pix',
    'Copiar endereço': 'Copier l’adresse',
    'Pagar pelo HiddenSwap': 'Payer avec HiddenSwap',
    'QR code para apoiar com Pix': 'QR code pour soutenir avec Pix',
    'QR code para apoiar com Bitcoin pela BlueWallet':
      'QR code pour soutenir en Bitcoin via BlueWallet',
    'QR code para apoiar com outras criptomoedas pelo HiddenSwap':
      'QR code pour soutenir avec d’autres cryptomonnaies via HiddenSwap',
    'Endereço copiado.': 'Adresse copiée.',
    'Não foi possível copiar. Selecione o endereço e copie manualmente.':
      'Impossible de copier. Sélectionnez l’adresse et copiez-la manuellement.',
  },
  'ja-JP': {
    'Apoie o projeto': 'プロジェクトを支援する',
    'O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode apoiar o desenvolvimento.':
      'Aprendendo Palavras は無料のオープンソースです。学習に役立っているなら、開発を支援できます。',
    'Outras criptomoedas (HiddenSwap)': 'その他の暗号資産 (HiddenSwap)',
    'Pagar com Pix': 'Pix で支払う',
    'Copiar endereço': 'アドレスをコピー',
    'Pagar pelo HiddenSwap': 'HiddenSwap で支払う',
    'QR code para apoiar com Pix': 'Pix で支援するための QR コード',
    'QR code para apoiar com Bitcoin pela BlueWallet':
      'BlueWallet で Bitcoin を使って支援するための QR コード',
    'QR code para apoiar com outras criptomoedas pelo HiddenSwap':
      'HiddenSwap でその他の暗号資産を使って支援するための QR コード',
    'Endereço copiado.': 'アドレスをコピーしました。',
    'Não foi possível copiar. Selecione o endereço e copie manualmente.':
      'コピーできませんでした。アドレスを選択して手動でコピーしてください。',
  },
  'zh-CN': {
    'Apoie o projeto': '支持本项目',
    'O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode apoiar o desenvolvimento.':
      'Aprendendo Palavras 免费且开源。如果它对你的学习有帮助，你可以支持它的开发。',
    'Outras criptomoedas (HiddenSwap)': '其他加密货币 (HiddenSwap)',
    'Pagar com Pix': '使用 Pix 支付',
    'Copiar endereço': '复制地址',
    'Pagar pelo HiddenSwap': '通过 HiddenSwap 支付',
    'QR code para apoiar com Pix': '使用 Pix 支持的二维码',
    'QR code para apoiar com Bitcoin pela BlueWallet': '通过 BlueWallet 使用比特币支持的二维码',
    'QR code para apoiar com outras criptomoedas pelo HiddenSwap':
      '通过 HiddenSwap 使用其他加密货币支持的二维码',
    'Endereço copiado.': '地址已复制。',
    'Não foi possível copiar. Selecione o endereço e copie manualmente.':
      '无法复制。请选中地址并手动复制。',
  },
  'ru-RU': {
    'Apoie o projeto': 'Поддержать проект',
    'O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode apoiar o desenvolvimento.':
      'Aprendendo Palavras — бесплатный проект с открытым кодом. Если он помогает вам учиться, вы можете поддержать его развитие.',
    'Outras criptomoedas (HiddenSwap)': 'Другие криптовалюты (HiddenSwap)',
    'Pagar com Pix': 'Оплатить через Pix',
    'Copiar endereço': 'Скопировать адрес',
    'Pagar pelo HiddenSwap': 'Оплатить через HiddenSwap',
    'QR code para apoiar com Pix': 'QR-код для поддержки через Pix',
    'QR code para apoiar com Bitcoin pela BlueWallet':
      'QR-код для поддержки в биткоинах через BlueWallet',
    'QR code para apoiar com outras criptomoedas pelo HiddenSwap':
      'QR-код для поддержки другими криптовалютами через HiddenSwap',
    'Endereço copiado.': 'Адрес скопирован.',
    'Não foi possível copiar. Selecione o endereço e copie manualmente.':
      'Не удалось скопировать. Выделите адрес и скопируйте его вручную.',
  },
  'it-IT': {
    'Apoie o projeto': 'Sostieni il progetto',
    'O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode apoiar o desenvolvimento.':
      'Aprendendo Palavras è gratuito e open source. Se ti aiuta a studiare, puoi sostenerne lo sviluppo.',
    'Outras criptomoedas (HiddenSwap)': 'Altre criptovalute (HiddenSwap)',
    'Pagar com Pix': 'Paga con Pix',
    'Copiar endereço': 'Copia indirizzo',
    'Pagar pelo HiddenSwap': 'Paga con HiddenSwap',
    'QR code para apoiar com Pix': 'Codice QR per sostenere con Pix',
    'QR code para apoiar com Bitcoin pela BlueWallet':
      'Codice QR per sostenere con Bitcoin tramite BlueWallet',
    'QR code para apoiar com outras criptomoedas pelo HiddenSwap':
      'Codice QR per sostenere con altre criptovalute tramite HiddenSwap',
    'Endereço copiado.': 'Indirizzo copiato.',
    'Não foi possível copiar. Selecione o endereço e copie manualmente.':
      'Impossibile copiare. Seleziona l’indirizzo e copialo manualmente.',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_APOIO)) {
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
  const estadoItem = original.match(/^(Palavra|Frase) (\d+) de (\d+)$/);
  if (estadoItem) {
    const chave = `${estadoItem[1]} {atual} de {total}`;
    if (catalogo[chave]) {
      return catalogo[chave].replace('{atual}', estadoItem[2]).replace('{total}', estadoItem[3]);
    }
  }
  const progressoPagina = original.match(/^Página (\d+) de (\d+)$/);
  if (progressoPagina && catalogo['Página {atual} de {total}']) {
    return catalogo['Página {atual} de {total}']
      .replace('{atual}', progressoPagina[1])
      .replace('{total}', progressoPagina[2]);
  }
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
      '[contenteditable="true"], [data-i18n-ignore], #leitorTexto, #flashcardTexto, textarea, .material__titulo, .material__texto, .lista-itens__texto, .flashcard__contexto'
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
