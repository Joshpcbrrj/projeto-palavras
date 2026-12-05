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
    Português: 'Portuguese',
    Inglês: 'English',
    Chinês: 'Chinese',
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
    Português: 'Portugués',
    Inglês: 'Inglés',
    Chinês: 'Chino',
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
    Português: 'Portugais',
    Inglês: 'Anglais',
    Chinês: 'Chinois',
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
    Português: 'ポルトガル語',
    Inglês: '英語',
    Chinês: '中国語',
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
    Português: '葡萄牙语',
    Inglês: '英语',
    Chinês: '中文',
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
    Português: 'Португальский',
    Inglês: 'Английский',
    Chinês: 'Китайский',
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
    Português: 'Portoghese',
    Inglês: 'Inglese',
    Chinês: 'Cinese',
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
    'itens destacados precisam de atenção na próxima revisão.':
      'highlighted items need attention in the next review.',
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
    'itens destacados precisam de atenção na próxima revisão.':
      'los elementos resaltados necesitan atención en el próximo repaso.',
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
    'itens destacados precisam de atenção na próxima revisão.':
      'les éléments mis en évidence nécessitent votre attention lors de la prochaine révision.',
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
    'itens destacados precisam de atenção na próxima revisão.':
      'ハイライトされた項目は次回の復習で確認してください。',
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
    'itens destacados precisam de atenção na próxima revisão.':
      '高亮项目需要在下次复习时重点关注。',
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
    'itens destacados precisam de atenção na próxima revisão.':
      'выделенные материалы требуют внимания при следующем повторении.',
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
    'itens destacados precisam de atenção na próxima revisão.':
      'gli elementi evidenziati richiedono attenzione nel prossimo ripasso.',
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

/** Exportação EPUB: botão, progresso, mensagens e sumário do livro. */
const ROTULOS_EPUB = {
  'en-US': {
    '📚 Exportar EPUB': '📚 Export EPUB',
    '📦 Exportar kit (EPUB + MP3)': '📦 Export study kit (EPUB + MP3)',
    'Gerando EPUB…': 'Creating EPUB…',
    'EPUB gerado: {x}': 'EPUB created: {x}',
    'Não foi possível gerar o EPUB. {t}': 'Could not generate the EPUB. {t}',
    'Não foi possível gerar o EPUB.': 'Could not generate the EPUB.',
    'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.':
      'Could not load the EPUB library. Check your connection.',
    'Não foi possível baixar o EPUB.': 'Could not download the EPUB.',
    'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.':
      'Automatic translation is not available in this browser. The EPUB was created without it.',
    'Não foi possível traduzir ({t}). O EPUB saiu sem a tradução.':
      'Could not translate ({t}). The EPUB was created without a translation.',
    Sumário: 'Contents',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.':
      'Open Aprendendo Palavras, choose "Review file", and select this EPUB.',
    'Kit de estudo (EPUB + MP3)': 'Study kit (EPUB + MP3)',
    'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome':
      'Downloads the EPUB right away, then the MP3 — both named',
    'Gerando o EPUB e preparando a voz…': 'Creating the EPUB and preparing the voice…',
    'Traduzindo para o EPUB e preparando a voz…':
      'Translating for the EPUB and preparing the voice…',
    'Kit de estudo pronto: EPUB e MP3 baixados.': 'Study kit ready: EPUB and MP3 downloaded.',
    'Arraste arquivos EPUB aqui ou clique para escolher': 'Drop EPUB files here or click to choose',
    'EPUB do app ou de outras fontes · vários arquivos de uma vez':
      'EPUBs from the app or other sources · several files at once',
    'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.':
      'The MP3 was skipped: the kit EPUB already stores the content and the review.',
    '{n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.':
      '{n} audio files skipped: the kit EPUBs already store the content and the review.',
    '"{x}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.':
      '"{x}" is an EPUB. Use the EPUB area just below to open it.',
    'Exportar EPUB combinado': 'Export combined EPUB',
    'Gerar um único EPUB com {n} palavras de {m} arquivos?':
      'Create a single EPUB with {n} words from {m} files?',
    'Gerar um único EPUB com {n} frases de {m} arquivos?':
      'Create a single EPUB with {n} sentences from {m} files?',
    'Gerar EPUB': 'Create EPUB',
    'Não foi possível abrir "{x}". O EPUB pode estar corrompido.':
      'Could not open "{x}". The EPUB may be damaged.',
    '"{x}" não é um EPUB válido (estrutura não reconhecida).':
      '"{x}" is not a valid EPUB (structure not recognized).',
    '"{x}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.':
      '"{x}" is DRM-protected and cannot be opened. Use an EPUB without protection.',
    '"{x}" não tem texto legível (pode conter só imagens).':
      '"{x}" has no readable text (it may contain only images).',
    '"{x}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.':
      '"{x}" is not an EPUB file. Use the PDF and other files area for this format.',
    '“Number 3… window” — para acompanhar o áudio na lista do EPUB.':
      '“Number 3… window” — to follow the audio in the EPUB list.',
    'A numeração falada continua correspondendo à posição no EPUB.':
      'Spoken numbers still match the position in the EPUB.',
  },
  'es-ES': {
    '📚 Exportar EPUB': '📚 Exportar EPUB',
    '📦 Exportar kit (EPUB + MP3)': '📦 Exportar paquete de estudio (EPUB + MP3)',
    'Gerando EPUB…': 'Generando EPUB…',
    'EPUB gerado: {x}': 'EPUB generado: {x}',
    'Não foi possível gerar o EPUB. {t}': 'No se pudo generar el EPUB. {t}',
    'Não foi possível gerar o EPUB.': 'No se pudo generar el EPUB.',
    'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.':
      'No se pudo cargar la biblioteca de EPUB. Revisa tu conexión.',
    'Não foi possível baixar o EPUB.': 'No se pudo descargar el EPUB.',
    'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.':
      'La traducción automática no está disponible en este navegador. El EPUB se generó sin ella.',
    'Não foi possível traduzir ({t}). O EPUB saiu sem a tradução.':
      'No se pudo traducir ({t}). El EPUB salió sin traducción.',
    Sumário: 'Índice',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.':
      'Abre Aprendendo Palavras, elige «Repasar archivo» y selecciona este EPUB.',
    'Kit de estudo (EPUB + MP3)': 'Paquete de estudio (EPUB + MP3)',
    'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome':
      'Descarga el EPUB al instante y después el MP3, ambos con el nombre',
    'Gerando o EPUB e preparando a voz…': 'Generando el EPUB y preparando la voz…',
    'Traduzindo para o EPUB e preparando a voz…': 'Traduciendo para el EPUB y preparando la voz…',
    'Kit de estudo pronto: EPUB e MP3 baixados.':
      'Paquete de estudio listo: EPUB y MP3 descargados.',
    'Arraste arquivos EPUB aqui ou clique para escolher':
      'Arrastra archivos EPUB aquí o haz clic para elegir',
    'EPUB do app ou de outras fontes · vários arquivos de uma vez':
      'EPUB de la app o de otras fuentes · varios archivos a la vez',
    'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.':
      'Se ignoró el MP3: el EPUB del paquete ya guarda el contenido y el repaso.',
    '{n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.':
      'Archivos de audio ignorados: {n}. Los EPUB del paquete ya guardan el contenido y el repaso.',
    '"{x}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.':
      '"{x}" es un EPUB. Usa el área de EPUB justo debajo para abrirlo.',
    'Exportar EPUB combinado': 'Exportar EPUB combinado',
    'Gerar um único EPUB com {n} palavras de {m} arquivos?':
      '¿Generar un único EPUB con {n} palabras de {m} archivos?',
    'Gerar um único EPUB com {n} frases de {m} arquivos?':
      '¿Generar un único EPUB con {n} frases de {m} archivos?',
    'Gerar EPUB': 'Generar EPUB',
    'Não foi possível abrir "{x}". O EPUB pode estar corrompido.':
      'No se pudo abrir "{x}". El EPUB puede estar dañado.',
    '"{x}" não é um EPUB válido (estrutura não reconhecida).':
      '"{x}" no es un EPUB válido (estructura no reconocida).',
    '"{x}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.':
      '"{x}" está protegido con DRM y no se puede abrir. Usa un EPUB sin protección.',
    '"{x}" não tem texto legível (pode conter só imagens).':
      '"{x}" no tiene texto legible (puede contener solo imágenes).',
    '"{x}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.':
      '"{x}" no es un archivo EPUB. Usa el área de PDF y otros archivos para este formato.',
    '“Number 3… window” — para acompanhar o áudio na lista do EPUB.':
      '“Number 3… window”: para seguir el audio en la lista del EPUB.',
    'A numeração falada continua correspondendo à posição no EPUB.':
      'La numeración hablada sigue correspondiendo a la posición en el EPUB.',
  },
  'fr-FR': {
    '📚 Exportar EPUB': '📚 Exporter en EPUB',
    '📦 Exportar kit (EPUB + MP3)': '📦 Exporter le kit d’étude (EPUB + MP3)',
    'Gerando EPUB…': 'Génération de l’EPUB…',
    'EPUB gerado: {x}': 'EPUB généré : {x}',
    'Não foi possível gerar o EPUB. {t}': 'Impossible de générer l’EPUB. {t}',
    'Não foi possível gerar o EPUB.': 'Impossible de générer l’EPUB.',
    'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.':
      'Impossible de charger la bibliothèque EPUB. Vérifiez votre connexion.',
    'Não foi possível baixar o EPUB.': 'Impossible de télécharger l’EPUB.',
    'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.':
      'La traduction automatique n’est pas disponible dans ce navigateur. L’EPUB a été généré sans elle.',
    'Não foi possível traduzir ({t}). O EPUB saiu sem a tradução.':
      'Traduction impossible ({t}). L’EPUB a été créé sans traduction.',
    Sumário: 'Sommaire',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.':
      'Ouvrez Aprendendo Palavras, choisissez « Réviser un fichier » et sélectionnez cet EPUB.',
    'Kit de estudo (EPUB + MP3)': 'Kit d’étude (EPUB + MP3)',
    'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome':
      'Télécharge l’EPUB tout de suite, puis le MP3 — tous deux nommés',
    'Gerando o EPUB e preparando a voz…': 'Génération de l’EPUB et préparation de la voix…',
    'Traduzindo para o EPUB e preparando a voz…':
      'Traduction pour l’EPUB et préparation de la voix…',
    'Kit de estudo pronto: EPUB e MP3 baixados.': 'Kit d’étude prêt : EPUB et MP3 téléchargés.',
    'Arraste arquivos EPUB aqui ou clique para escolher':
      'Déposez des fichiers EPUB ici ou cliquez pour choisir',
    'EPUB do app ou de outras fontes · vários arquivos de uma vez':
      'EPUB de l’application ou d’autres sources · plusieurs fichiers à la fois',
    'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.':
      'Le MP3 a été ignoré : l’EPUB du kit contient déjà le contenu et la révision.',
    '{n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.':
      '{n} fichiers audio ignorés : les EPUB du kit contiennent déjà le contenu et la révision.',
    '"{x}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.':
      '« {x} » est un EPUB. Utilisez la zone EPUB juste en dessous pour l’ouvrir.',
    'Exportar EPUB combinado': 'Exporter l’EPUB combiné',
    'Gerar um único EPUB com {n} palavras de {m} arquivos?':
      'Créer un seul EPUB avec {n} mots de {m} fichiers ?',
    'Gerar um único EPUB com {n} frases de {m} arquivos?':
      'Créer un seul EPUB avec {n} phrases de {m} fichiers ?',
    'Gerar EPUB': 'Créer l’EPUB',
    'Não foi possível abrir "{x}". O EPUB pode estar corrompido.':
      'Impossible d’ouvrir « {x} ». L’EPUB est peut-être endommagé.',
    '"{x}" não é um EPUB válido (estrutura não reconhecida).':
      '« {x} » n’est pas un EPUB valide (structure non reconnue).',
    '"{x}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.':
      '« {x} » est protégé par DRM et ne peut pas être ouvert. Utilisez un EPUB sans protection.',
    '"{x}" não tem texto legível (pode conter só imagens).':
      '« {x} » ne contient pas de texte lisible (il ne contient peut-être que des images).',
    '"{x}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.':
      '« {x} » n’est pas un fichier EPUB. Utilisez la zone PDF et autres fichiers pour ce format.',
    '“Number 3… window” — para acompanhar o áudio na lista do EPUB.':
      '“Number 3… window” — pour suivre l’audio dans la liste de l’EPUB.',
    'A numeração falada continua correspondendo à posição no EPUB.':
      'La numérotation annoncée correspond toujours à la position dans l’EPUB.',
  },
  'ja-JP': {
    '📚 Exportar EPUB': '📚 EPUB をエクスポート',
    '📦 Exportar kit (EPUB + MP3)': '📦 学習キットをエクスポート（EPUB + MP3）',
    'Gerando EPUB…': 'EPUB を作成中…',
    'EPUB gerado: {x}': 'EPUB を作成しました：{x}',
    'Não foi possível gerar o EPUB. {t}': 'EPUB を作成できませんでした。{t}',
    'Não foi possível gerar o EPUB.': 'EPUB を作成できませんでした。',
    'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.':
      'EPUB ライブラリを読み込めませんでした。接続を確認してください。',
    'Não foi possível baixar o EPUB.': 'EPUB をダウンロードできませんでした。',
    'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.':
      'このブラウザーでは自動翻訳を利用できません。EPUB は翻訳なしで作成されました。',
    'Não foi possível traduzir ({t}). O EPUB saiu sem a tradução.':
      '翻訳できませんでした（{t}）。EPUB は翻訳なしです。',
    Sumário: '目次',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.':
      'Aprendendo Palavras を開き、「ファイルを復習」を選んでこの EPUB を選択してください。',
    'Kit de estudo (EPUB + MP3)': '学習キット（EPUB + MP3）',
    'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome':
      'EPUB をすぐにダウンロードし、続けて MP3 をダウンロードします。ファイル名はどちらも',
    'Gerando o EPUB e preparando a voz…': 'EPUB を作成し、音声を準備中…',
    'Traduzindo para o EPUB e preparando a voz…': 'EPUB 用に翻訳し、音声を準備中…',
    'Kit de estudo pronto: EPUB e MP3 baixados.':
      '学習キットの準備ができました。EPUB と MP3 をダウンロードしました。',
    'Arraste arquivos EPUB aqui ou clique para escolher':
      'EPUB ファイルをここにドロップするか、クリックして選択',
    'EPUB do app ou de outras fontes · vários arquivos de uma vez':
      'アプリやほかのソースの EPUB · 複数ファイルを一度に',
    'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.':
      'MP3 はスキップしました。キットの EPUB に内容と復習情報が含まれています。',
    '{n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.':
      '音声ファイル {n} 件をスキップしました。キットの EPUB に内容と復習情報が含まれています。',
    '"{x}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.':
      '「{x}」は EPUB です。すぐ下の EPUB エリアから開いてください。',
    'Exportar EPUB combinado': '結合した EPUB をエクスポート',
    'Gerar um único EPUB com {n} palavras de {m} arquivos?':
      '{m} 件のファイルから {n} 語をまとめた EPUB を作成しますか？',
    'Gerar um único EPUB com {n} frases de {m} arquivos?':
      '{m} 件のファイルから {n} 文をまとめた EPUB を作成しますか？',
    'Gerar EPUB': 'EPUB を作成',
    'Não foi possível abrir "{x}". O EPUB pode estar corrompido.':
      '「{x}」を開けませんでした。EPUB が破損している可能性があります。',
    '"{x}" não é um EPUB válido (estrutura não reconhecida).':
      '「{x}」は有効な EPUB ではありません（構造を認識できません）。',
    '"{x}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.':
      '「{x}」は DRM で保護されているため開けません。保護されていない EPUB を使ってください。',
    '"{x}" não tem texto legível (pode conter só imagens).':
      '「{x}」には読み取れるテキストがありません（画像のみの可能性があります）。',
    '"{x}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.':
      '「{x}」は EPUB ファイルではありません。この形式は PDF とその他のファイルのエリアを使ってください。',
    '“Number 3… window” — para acompanhar o áudio na lista do EPUB.':
      '“Number 3… window” — EPUB の一覧と音声を対応させます。',
    'A numeração falada continua correspondendo à posição no EPUB.':
      '読み上げる番号は EPUB 内の位置と一致します。',
  },
  'zh-CN': {
    '📚 Exportar EPUB': '📚 导出 EPUB',
    '📦 Exportar kit (EPUB + MP3)': '📦 导出学习包（EPUB + MP3）',
    'Gerando EPUB…': '正在生成 EPUB…',
    'EPUB gerado: {x}': '已生成 EPUB：{x}',
    'Não foi possível gerar o EPUB. {t}': '无法生成 EPUB。{t}',
    'Não foi possível gerar o EPUB.': '无法生成 EPUB。',
    'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.':
      '无法加载 EPUB 库。请检查网络连接。',
    'Não foi possível baixar o EPUB.': '无法下载 EPUB。',
    'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.':
      '此浏览器不支持自动翻译。EPUB 已在无翻译的情况下生成。',
    'Não foi possível traduzir ({t}). O EPUB saiu sem a tradução.':
      '无法翻译（{t}）。EPUB 未包含翻译。',
    Sumário: '目录',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.':
      '打开 Aprendendo Palavras，选择“复习文件”，然后选择此 EPUB。',
    'Kit de estudo (EPUB + MP3)': '学习包（EPUB + MP3）',
    'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome':
      '立即下载 EPUB，然后下载 MP3，两个文件的名称都是',
    'Gerando o EPUB e preparando a voz…': '正在生成 EPUB 并准备语音…',
    'Traduzindo para o EPUB e preparando a voz…': '正在为 EPUB 翻译并准备语音…',
    'Kit de estudo pronto: EPUB e MP3 baixados.': '学习包已就绪：EPUB 和 MP3 已下载。',
    'Arraste arquivos EPUB aqui ou clique para escolher': '将 EPUB 文件拖到此处或点击选择',
    'EPUB do app ou de outras fontes · vários arquivos de uma vez':
      '本应用或其他来源的 EPUB · 可一次选择多个文件',
    'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.':
      '已跳过 MP3：学习包中的 EPUB 已保存内容和复习信息。',
    '{n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.':
      '已跳过 {n} 个音频文件：学习包中的 EPUB 已保存内容和复习信息。',
    '"{x}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.':
      '“{x}”是 EPUB 文件。请使用下方的 EPUB 区域打开。',
    'Exportar EPUB combinado': '导出合并的 EPUB',
    'Gerar um único EPUB com {n} palavras de {m} arquivos?':
      '要用 {m} 个文件中的 {n} 个单词生成一个 EPUB 吗？',
    'Gerar um único EPUB com {n} frases de {m} arquivos?':
      '要用 {m} 个文件中的 {n} 个句子生成一个 EPUB 吗？',
    'Gerar EPUB': '生成 EPUB',
    'Não foi possível abrir "{x}". O EPUB pode estar corrompido.':
      '无法打开“{x}”。该 EPUB 可能已损坏。',
    '"{x}" não é um EPUB válido (estrutura não reconhecida).':
      '“{x}”不是有效的 EPUB（无法识别结构）。',
    '"{x}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.':
      '“{x}”受 DRM 保护，无法打开。请使用未加保护的 EPUB。',
    '"{x}" não tem texto legível (pode conter só imagens).':
      '“{x}”没有可读取的文本（可能只包含图片）。',
    '"{x}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.':
      '“{x}”不是 EPUB 文件。此格式请使用 PDF 和其他文件区域。',
    '“Number 3… window” — para acompanhar o áudio na lista do EPUB.':
      '“Number 3… window”——便于对照 EPUB 列表收听。',
    'A numeração falada continua correspondendo à posição no EPUB.':
      '朗读的编号仍对应 EPUB 中的位置。',
  },
  'ru-RU': {
    '📚 Exportar EPUB': '📚 Экспортировать EPUB',
    '📦 Exportar kit (EPUB + MP3)': '📦 Экспортировать учебный набор (EPUB + MP3)',
    'Gerando EPUB…': 'Создание EPUB…',
    'EPUB gerado: {x}': 'EPUB создан: {x}',
    'Não foi possível gerar o EPUB. {t}': 'Не удалось создать EPUB. {t}',
    'Não foi possível gerar o EPUB.': 'Не удалось создать EPUB.',
    'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.':
      'Не удалось загрузить библиотеку EPUB. Проверьте подключение.',
    'Não foi possível baixar o EPUB.': 'Не удалось скачать EPUB.',
    'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.':
      'Автоперевод недоступен в этом браузере. EPUB создан без перевода.',
    'Não foi possível traduzir ({t}). O EPUB saiu sem a tradução.':
      'Не удалось перевести ({t}). EPUB создан без перевода.',
    Sumário: 'Содержание',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.':
      'Откройте Aprendendo Palavras, выберите «Повторить файл» и укажите этот EPUB.',
    'Kit de estudo (EPUB + MP3)': 'Учебный набор (EPUB + MP3)',
    'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome':
      'Сразу скачивает EPUB, а затем MP3 — оба файла с именем',
    'Gerando o EPUB e preparando a voz…': 'Создание EPUB и подготовка голоса…',
    'Traduzindo para o EPUB e preparando a voz…': 'Перевод для EPUB и подготовка голоса…',
    'Kit de estudo pronto: EPUB e MP3 baixados.': 'Учебный набор готов: EPUB и MP3 скачаны.',
    'Arraste arquivos EPUB aqui ou clique para escolher':
      'Перетащите сюда файлы EPUB или нажмите, чтобы выбрать',
    'EPUB do app ou de outras fontes · vários arquivos de uma vez':
      'EPUB из приложения или других источников · несколько файлов сразу',
    'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.':
      'MP3 пропущен: EPUB из набора уже содержит материал и данные повторения.',
    '{n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.':
      'Пропущено аудиофайлов: {n}. EPUB из наборов уже содержат материал и данные повторения.',
    '"{x}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.':
      '«{x}» — это EPUB. Откройте его в области EPUB ниже.',
    'Exportar EPUB combinado': 'Экспортировать объединённый EPUB',
    'Gerar um único EPUB com {n} palavras de {m} arquivos?':
      'Создать один EPUB из {n} слов из {m} файлов?',
    'Gerar um único EPUB com {n} frases de {m} arquivos?':
      'Создать один EPUB из {n} фраз из {m} файлов?',
    'Gerar EPUB': 'Создать EPUB',
    'Não foi possível abrir "{x}". O EPUB pode estar corrompido.':
      'Не удалось открыть «{x}». Возможно, EPUB повреждён.',
    '"{x}" não é um EPUB válido (estrutura não reconhecida).':
      '«{x}» не является корректным EPUB (структура не распознана).',
    '"{x}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.':
      '«{x}» защищён DRM и не может быть открыт. Используйте EPUB без защиты.',
    '"{x}" não tem texto legível (pode conter só imagens).':
      'В «{x}» нет читаемого текста (возможно, только изображения).',
    '"{x}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.':
      '«{x}» — не файл EPUB. Для этого формата используйте область PDF и других файлов.',
    '“Number 3… window” — para acompanhar o áudio na lista do EPUB.':
      '“Number 3… window” — чтобы следить за аудио по списку в EPUB.',
    'A numeração falada continua correspondendo à posição no EPUB.':
      'Озвученные номера соответствуют позиции в EPUB.',
  },
  'it-IT': {
    '📚 Exportar EPUB': '📚 Esporta EPUB',
    '📦 Exportar kit (EPUB + MP3)': '📦 Esporta kit di studio (EPUB + MP3)',
    'Gerando EPUB…': 'Generazione EPUB…',
    'EPUB gerado: {x}': 'EPUB generato: {x}',
    'Não foi possível gerar o EPUB. {t}': 'Impossibile generare l’EPUB. {t}',
    'Não foi possível gerar o EPUB.': 'Impossibile generare l’EPUB.',
    'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.':
      'Impossibile caricare la libreria EPUB. Controlla la connessione.',
    'Não foi possível baixar o EPUB.': 'Impossibile scaricare l’EPUB.',
    'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.':
      'La traduzione automatica non è disponibile in questo browser. L’EPUB è stato generato senza.',
    'Não foi possível traduzir ({t}). O EPUB saiu sem a tradução.':
      'Impossibile tradurre ({t}). L’EPUB è senza traduzione.',
    Sumário: 'Indice',
    'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.':
      'Apri Aprendendo Palavras, scegli «Ripassa file» e seleziona questo EPUB.',
    'Kit de estudo (EPUB + MP3)': 'Kit di studio (EPUB + MP3)',
    'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome':
      'Scarica subito l’EPUB e poi l’MP3, entrambi con il nome',
    'Gerando o EPUB e preparando a voz…': 'Generazione dell’EPUB e preparazione della voce…',
    'Traduzindo para o EPUB e preparando a voz…':
      'Traduzione per l’EPUB e preparazione della voce…',
    'Kit de estudo pronto: EPUB e MP3 baixados.': 'Kit di studio pronto: EPUB e MP3 scaricati.',
    'Arraste arquivos EPUB aqui ou clique para escolher':
      'Trascina qui i file EPUB o fai clic per sceglierli',
    'EPUB do app ou de outras fontes · vários arquivos de uma vez':
      'EPUB dell’app o di altre fonti · più file alla volta',
    'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.':
      'L’MP3 è stato ignorato: l’EPUB del kit contiene già il contenuto e il ripasso.',
    '{n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.':
      '{n} file audio ignorati: gli EPUB del kit contengono già il contenuto e il ripasso.',
    '"{x}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.':
      '«{x}» è un EPUB. Usa l’area EPUB qui sotto per aprirlo.',
    'Exportar EPUB combinado': 'Esporta EPUB combinato',
    'Gerar um único EPUB com {n} palavras de {m} arquivos?':
      'Generare un unico EPUB con {n} parole da {m} file?',
    'Gerar um único EPUB com {n} frases de {m} arquivos?':
      'Generare un unico EPUB con {n} frasi da {m} file?',
    'Gerar EPUB': 'Genera EPUB',
    'Não foi possível abrir "{x}". O EPUB pode estar corrompido.':
      'Impossibile aprire «{x}». L’EPUB potrebbe essere danneggiato.',
    '"{x}" não é um EPUB válido (estrutura não reconhecida).':
      '«{x}» non è un EPUB valido (struttura non riconosciuta).',
    '"{x}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.':
      '«{x}» è protetto da DRM e non può essere aperto. Usa un EPUB senza protezione.',
    '"{x}" não tem texto legível (pode conter só imagens).':
      '«{x}» non contiene testo leggibile (potrebbe contenere solo immagini).',
    '"{x}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.':
      '«{x}» non è un file EPUB. Usa l’area PDF e altri file per questo formato.',
    '“Number 3… window” — para acompanhar o áudio na lista do EPUB.':
      '“Number 3… window” — per seguire l’audio nell’elenco dell’EPUB.',
    'A numeração falada continua correspondendo à posição no EPUB.':
      'La numerazione pronunciata corrisponde sempre alla posizione nell’EPUB.',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_EPUB)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Telas internas, mensagens, estados e fluxos de exportação. */
const ROTULOS_TELAS = {
  'en-US': {
    Material: 'Material',
    Configurar: 'Set up',
    Estudar: 'Study',
    Resultado: 'Result',
    'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.':
      'Paste a text full of sentences. Each one is split by punctuation or line breaks.',
    'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.':
      'Paste one word per line or separate them with spaces. Repeated words are added once.',
    '{n} palavra encontrada(s), sem repetições.': 'Words found: {n}, no duplicates.',
    '{n} palavras encontrada(s), sem repetições.': 'Words found: {n}, no duplicates.',
    '{n} frase encontrada(s), sem repetições.': 'Sentences found: {n}, no duplicates.',
    '{n} frases encontrada(s), sem repetições.': 'Sentences found: {n}, no duplicates.',
    'Nenhuma palavra encontrada.': 'No words found.',
    'Nenhuma frase encontrada.': 'No sentences found.',
    'Tem um PDF exportado pelo app? Use': 'Have a PDF exported by the app? Use',
    'Revisar arquivo': 'Review file',
    'para retomar o estudo.': 'to resume studying.',
    'Quantidade:': 'Quantity:',
    'de {n}': 'of {n}',
    'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.':
      'Listen to each sentence, try to understand it, and mark whether you got it or want to review.',
    'Modo shadowing': 'Shadowing mode',
    'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.':
      'Listen without seeing the sentence; when it ends you can repeat, reveal, or continue without rating.',
    'Modo ditado': 'Dictation mode',
    'Ouça a frase, digite o que entendeu e compare com o original.':
      'Listen to the sentence, type what you heard, and compare it with the original.',
    'Quiz de reconhecimento': 'Recognition quiz',
    'Use os significados do arquivo; serão exibidas até quatro opções.':
      'Uses the meanings in the file; up to four options are shown.',
    'Para usar o quiz, adicione significados a pelo menos duas palavras.':
      'To use the quiz, add meanings to at least two words.',
    'Direção do quiz': 'Quiz direction',
    'voz, repetição, velocidade, pausa e ordem': 'voice, repetition, speed, pause, and order',
    Áudio: 'Audio',
    Sessão: 'Session',
    'Falar cada palavra automaticamente': 'Speak each word automatically',
    'Falar cada frase automaticamente': 'Speak each sentence automatically',
    'Você também pode ouvir a qualquer momento pelo botão 🔊.':
      'You can also listen at any time with the 🔊 button.',
    'Repetir a pronúncia': 'Repeat pronunciation',
    'Pausa entre repetições': 'Pause between repetitions',
    'Pausa entre palavras (segundos)': 'Pause between words (seconds)',
    'Pausa entre frases (segundos)': 'Pause between sentences (seconds)',
    'Com o áudio ligado, a pausa começa depois que a pronúncia termina.':
      'With audio on, the pause starts after pronunciation ends.',
    'Ordem aleatória': 'Random order',
    'Embaralhar ajuda a memorizar sem depender da sequência.':
      'Shuffling helps you memorise without relying on the sequence.',
    Voltar: 'Back',
    'Editar texto': 'Edit text',
    'Iniciar estudo': 'Start studying',
    '— {n} palavras': '— words: {n}',
    '— {n} frases': '— sentences: {n}',
    '≈ {d} para {n} palavras': '≈ {d} for {n} word(s)',
    '≈ {d} para {n} frases': '≈ {d} for {n} sentence(s)',
    'Nenhuma palavra selecionada tem significado para o quiz.':
      'None of the selected words has a meaning for the quiz.',
    'Não há uma voz compatível com este idioma neste dispositivo.':
      'There is no voice for this language on this device.',
    'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.':
      'Audio finished. Repeat aloud or reveal the sentence whenever you like.',
    'Áudio concluído. Revele a frase quando quiser.':
      'Audio finished. Reveal the sentence whenever you like.',
    'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.':
      'Could not play the audio. You can reveal the sentence or check the selected voice.',
    'Não foi possível reproduzir a frase: {t}': 'Could not play the sentence: {t}',
    'Ouvir novamente {x}': 'Listen again {x}',
    'Ouvir {x}': 'Listen {x}',
    'O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair para guardá-lo no arquivo.':
      'This session’s progress exists only on this page. Export a new PDF before leaving to save it in the file.',
    'Preparando…': 'Preparing…',
    'Ouvir (Enter)': 'Listen (Enter)',
    'Revelar frase': 'Reveal sentence',
    Entendi: 'I got it',
    'Preciso revisar': 'Need to review',
    'Continuar sem classificar': 'Continue without rating',
    'Ouça a frase e digite o que entendeu.': 'Listen to the sentence and type what you understood.',
    'Ouça a frase e tente compreendê-la.': 'Listen to the sentence and try to understand it.',
    'Sua resposta': 'Your answer',
    'Sua resposta:': 'Your answer:',
    'Original:': 'Original:',
    Comparar: 'Compare',
    'Revelar resposta': 'Reveal answer',
    Anterior: 'Previous',
    'Anterior (←)': 'Previous (←)',
    Pausar: 'Pause',
    'Pausar (Espaço)': 'Pause (Space)',
    Continuar: 'Continue',
    'Continuar (Espaço)': 'Continue (Space)',
    Próximo: 'Next',
    'Próximo (→)': 'Next (→)',
    Encerrar: 'End',
    'Encerrar (Esc)': 'End (Esc)',
    'Áudio automático': 'Automatic audio',
    'pausar ·': 'pause ·',
    'navegar ·': 'navigate ·',
    'ouvir ·': 'listen ·',
    encerrar: 'end',
    'Marque sua compreensão para continuar.': 'Rate your understanding to continue.',
    Estudando: 'Studying',
    Pausado: 'Paused',
    Pronto: 'Ready',
    'Qual é o significado de {x}?': 'What does {x} mean?',
    'Qual palavra corresponde a “{x}”?': 'Which word matches “{x}”?',
    'Correto!': 'Correct!',
    'Resposta correta: {x}': 'Correct answer: {x}',
    'Digite o que você ouviu antes de comparar.': 'Type what you heard before comparing.',
    'Resposta revelada.': 'Answer revealed.',
    'Corretas: {a} · Ausentes: {b} · Incorretas: {m}':
      'Correct: {a} · Missing: {b} · Incorrect: {m}',
    'Estudo concluído!': 'Study complete!',
    'Sessão encerrada': 'Session ended',
    'palavras estudadas': 'words studied',
    'frases estudadas': 'sentences studied',
    'Entendi:': 'Understood:',
    '· Para revisar:': '· To review:',
    'de estudo': 'of study',
    'Baixe um novo PDF para guardar a próxima revisão:':
      'Download a new PDF to save the next review:',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus materiais entre visitas.':
      'Choose a PDF + MP3 kit, PDF only, or audio only. The app does not keep your materials between visits.',
    'Incluir no PDF': 'Include in PDF',
    'Para revisar ({n})': 'To review ({n})',
    'Entendi ({n})': 'Understood ({n})',
    'Estudadas ({n})': 'Studied ({n})',
    'Todas ({n})': 'All ({n})',
    'Incluir seção “Minhas palavras importantes” no PDF':
      'Include a “My important words” section in the PDF',
    'Marque palavras ou frases importantes na lista de estudo.':
      'Mark important words or sentences in the study list.',
    'Exportar TSV para Anki': 'Export TSV for Anki',
    'Estudar de novo': 'Study again',
    'Ver palavras': 'View words',
    'Ver frases': 'View sentences',
    'Ocultar palavras': 'Hide words',
    'Ocultar frases': 'Hide sentences',
    'Novo estudo': 'New study',
    'Marcar como favorito': 'Add to favourites',
    'Remover dos favoritos': 'Remove from favourites',
    'Marcar como favorito: {x}': 'Add to favourites: {x}',
    'Remover dos favoritos: {x}': 'Remove from favourites: {x}',
    'Significado e nota': 'Meaning and note',
    'Ex.: Viagem a Lisboa': 'E.g.: Trip to Lisbon',
    '{n} palavras · {m} frases · ≈ {d} de leitura':
      'Words: {n} · Sentences: {m} · ≈ {d} reading time',
    '{n} traduções alinhadas ao texto.': 'Translations aligned with the text: {n}.',
    'Informe exatamente {n} linhas não vazias, uma por frase do texto.':
      'Enter exactly {n} non-empty line(s), one per sentence.',
    'Digite ou cole um texto antes de ouvir.': 'Type or paste a text before listening.',
    'Digite ou cole um texto primeiro.': 'Type or paste a text first.',
    'Fonte:': 'Source:',
    'Ouvir frase {n}: {x}': 'Listen to sentence {n}: {x}',
    'Ouvir frase {n}, marcada para revisar: {x}': 'Listen to sentence {n}, marked for review: {x}',
    'Ouvir tradução': 'Listen to translation',
    '{n} frase(s) marcada(s) para destacar no PDF.':
      'Sentences marked to highlight in the PDF: {n}.',
    'Estudar palavras capturadas ({n})': 'Study captured words ({n})',
    'Selecione uma palavra ou expressão dentro de uma frase.':
      'Select a word or expression within a sentence.',
    'Pronta para guardar: {x}': 'Ready to save: {x}',
    '{x} já foi capturada.': '{x} is already saved.',
    '{x} adicionada com a frase de origem.': '{x} added with its source sentence.',
    Dicionário: 'Dictionary',
    'Treinar cloze': 'Practise cloze',
    'Ouvir frase': 'Listen to sentence',
    Verificar: 'Check',
    'Fechar exercício': 'Close exercise',
    'Ainda não. Tente de novo ou revele a resposta.': 'Not yet. Try again or reveal the answer.',
    'Digite uma resposta antes de verificar.': 'Type an answer before checking.',
    'Resposta: {x}': 'Answer: {x}',
    'Frase anterior (←)': 'Previous sentence (←)',
    'Ouvir (Espaço)': 'Listen (Space)',
    'Próxima frase (→)': 'Next sentence (→)',
    'Parar (Esc)': 'Stop (Esc)',
    'A escada usa estas velocidades sem alterar a velocidade geral.':
      'The ladder uses these speeds without changing the general speed.',
    'Marque A antes de B; o fim precisa ser igual ou posterior ao início.':
      'Mark A before B; the end must be at or after the start.',
    'Início A marcado na frase {n}.': 'Start A marked at sentence {n}.',
    'Repetindo frases {a}–{b}. Use Escape ou desative para sair.':
      'Repeating sentences {a}–{b}. Press Escape or turn it off to exit.',
    'Selecione um trecho dentro do texto antes de ativar a repetição A–B.':
      'Select a passage in the text before starting A–B repeat.',
    'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.':
      'Repeating the selected passage. Press Escape or turn off repeat to exit.',
    'Repetição A–B desativada.': 'A–B repeat turned off.',
    'Selecione uma frase válida para treinar.': 'Select a valid sentence to practise.',
    'Não há uma palavra adequada nesta frase para criar a lacuna.':
      'This sentence has no suitable word for a blank.',
    'Não foi possível ocultar a palavra selecionada nesta frase.':
      'Could not hide the selected word in this sentence.',
    'Não foi possível reproduzir a frase neste dispositivo.':
      'Could not play the sentence on this device.',
    'Ocultar texto': 'Hide text',
    'Lendo…': 'Reading…',
    'Leitura concluída': 'Reading finished',
    'Não foi possível reproduzir o áudio': 'Could not play the audio',
    'Escada · {x}': 'Ladder · {x}',
    'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.':
      'The browser could not play the voice. Check that voices for this language are installed.',
    'Leitura concluída. Ao baixar um novo PDF, a próxima revisão será {d}.':
      'Reading finished. When you download a new PDF, the next review will be {d}.',
    'Nenhuma palavra encontrada no texto.': 'No words found in the text.',
    'Nenhuma frase encontrada no texto.': 'No sentences found in the text.',
    'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.':
      'Open PDFs from the app or other PDFs with selectable text, TXT/MD files, or JSON backups. Scanned PDFs without selectable text are not supported.',
    'PDF, TXT, MD ou JSON · vários arquivos de uma vez':
      'PDF, TXT, MD, or JSON · several files at once',
    'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.':
      'Open an exported PDF to resume a review, or a PDF with selectable text to study its content.',
    'Arquivos abertos ({n})': 'Open files ({n})',
    'Limpar lista': 'Clear list',
    'Combinar palavras · {t}': 'Combine words · {t}',
    'Combinar frases · {t}': 'Combine sentences · {t}',
    'palavras únicas em {n} arquivos.': 'unique words across {n} files.',
    'frases únicas em {n} arquivos.': 'unique sentences across {n} files.',
    'Estudar todas': 'Study all',
    'Exportar PDF combinado': 'Export combined PDF',
    'Gerar um único PDF com {n} palavras de {m} arquivos?':
      'Create a single PDF with {n} words from {m} files?',
    'Gerar um único PDF com {n} frases de {m} arquivos?':
      'Create a single PDF with {n} sentences from {m} files?',
    'Gerar PDF': 'Create PDF',
    Confirmar: 'Confirm',
    'Para hoje nesta visita': 'Due today in this visit',
    'Fila temporária calculada somente a partir dos arquivos abertos agora.':
      'Temporary queue built only from the files currently open.',
    '{n} palavras · {t} · {x}': 'Words: {n} · {t} · {x}',
    '{n} frases · {t} · {x}': 'Sentences: {n} · {t} · {x}',
    'formato antigo': 'old format',
    'Gerado por uma versão anterior do app': 'Created by an earlier version of the app',
    'texto simples': 'plain text',
    'Revisar fracas ({n})': 'Review weak ones ({n})',
    'Revisar vencidas ({n})': 'Review overdue ({n})',
    'Exportar TSV': 'Export TSV',
    Ver: 'View',
    'Remover {x} da lista': 'Remove {x} from the list',
    'Contexto: {x}': 'Context: {x}',
    'Significado: {x}': 'Meaning: {x}',
    'Nota: {x}': 'Note: {x}',
    'Revisado: {a} · Revisar: {b} · Nível: {t}': 'Reviewed: {a} · Review: {b} · Level: {t}',
    fraca: 'weak',
    forte: 'strong',
    'Nada encontrado neste texto.': 'Nothing found in this text.',
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.':
      'The MP3 was skipped: the kit PDF already holds the content and review data.',
    '{n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.':
      'Audio files skipped: {n}. The kit PDFs already hold the content and review data.',
    'Lendo {x} ({a} de {b})…': 'Reading {x} ({a} of {b})…',
    'Falha ao ler {x}.': 'Failed to read {x}.',
    'Arquivo aberto.': 'File opened.',
    '{n} arquivos abertos.': 'Files opened: {n}.',
    Automática: 'Automatic',
    'Automática ({x})': 'Automatic ({x})',
    'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.':
      'This browser has no speech synthesis. Use Chrome, Edge, or Safari.',
    'Carregando vozes do dispositivo…': 'Loading device voices…',
    'Nenhuma voz de {t} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.':
      'No {t} voice is installed on this device. Pronunciation may carry another accent. Install the voice in your system speech settings.',
    '{n} voz(es) disponível(is). ★ indica vozes mais naturais.':
      'Voices available: {n}. ★ marks more natural voices.',
    'outro idioma': 'another language',
    Amanhã: 'Tomorrow',
    'Em {n} dias': 'In {n} days',
    'Em {n} dias (recomendado)': 'In {n} days (recommended)',
    'Sem data de revisão': 'No review date',
    'Revisar amanhã': 'Review tomorrow',
    'Revisar hoje': 'Review today',
    'Revisar em {n} dias': 'Review in {n} days',
    'Revisão atrasada há 1 dia': 'Review overdue by 1 day',
    'Revisão atrasada há {n} dias': 'Review overdue by {n} days',
    'Modo claro': 'Light mode',
    'Modo escuro': 'Dark mode',
    'Versão do app': 'App version',
    'Nova versão disponível. Recarregue a página para atualizar.':
      'New version available. Reload the page to update.',
    'Abrir PDF ou arquivo para estudar/revisar': 'Open a PDF or file to study/review',
    '📂 Abrir PDF ou arquivo para estudar/revisar →': '📂 Open a PDF or file to study/review →',
    'PDF gerado: {x}': 'PDF created: {x}',
    'Gerando PDF…': 'Creating PDF…',
    'Traduzindo…': 'Translating…',
    'Não foi possível gerar o PDF. {t}': 'Could not generate the PDF. {t}',
    'Não foi possível gerar o PDF.': 'Could not generate the PDF.',
    'Não há conteúdo para exportar.': 'There is no content to export.',
    'Não há itens para exportar.': 'There are no items to export.',
    'A sessão precisa de pelo menos um item.': 'The session needs at least one item.',
    'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.':
      'Automatic translation is not available in this browser. The PDF was created without it.',
    'Não foi possível traduzir ({t}). O PDF saiu sem a tradução.':
      'Could not translate ({t}). The PDF was created without a translation.',
    'erro desconhecido': 'unknown error',
    'o tradutor do navegador ainda está baixando o pacote do idioma; tente de novo em alguns minutos':
      'the browser translator is still downloading the language pack; try again in a few minutes',
    'Tradução cancelada.': 'Translation cancelled.',
    'A biblioteca de geração de PDF não está disponível.':
      'The PDF creation library is not available.',
    'A biblioteca de leitura de PDF não está disponível.':
      'The PDF reading library is not available.',
    'Não foi possível ler {x}.': 'Could not read {x}.',
    'Não foi possível carregar {x}. Verifique sua conexão.':
      'Could not load {x}. Check your connection.',
    'O arquivo não contém legendas SRT/VTT com texto e timestamps.':
      'The file has no SRT/VTT subtitles with text and timestamps.',
    '"{x}" não contém texto legível.': '"{x}" has no readable text.',
    '"{x}" não é um JSON válido.': '"{x}" is not valid JSON.',
    '"{x}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.':
      '"{x}" is a progress backup from an earlier version and is not compatible with this one.',
    '"{x}" não tem um formato reconhecido.': '"{x}" is not in a recognised format.',
    'Não foi possível abrir "{x}". O PDF pode estar corrompido.':
      'Could not open "{x}". The PDF may be damaged.',
    '"{x}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).':
      '"{x}" has no selectable text (it may be a scanned/image PDF).',
    'Formato não suportado: "{x}". Use PDF, TXT, MD, SRT, VTT ou JSON.':
      'Unsupported format: "{x}". Use PDF, TXT, MD, SRT, VTT, or JSON.',
    'Kit de estudo (PDF + MP3)': 'Study kit (PDF + MP3)',
    'Exportar áudio (MP3)': 'Export audio (MP3)',
    '{x} · {n} trechos · ≈ {d} · MP3 ≈ {v} MB': '{x} · segments: {n} · ≈ {d} · MP3 ≈ {v} MB',
    'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome':
      'Downloads the PDF right away, then the MP3 — both named',
    ', para ficarem juntos na pasta.': ', so they stay together in the folder.',
    'Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe a geração e fecha os Workers. Textos longos podem levar alguns minutos.':
      'Kokoro neural voice, generated in your browser at no cost. The first time, the model downloads about 90–330 MB. Clicking Generate confirms the download; cancelling stops generation and closes the Workers. Long texts may take a few minutes.',
    'O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.':
      'The app uses WebGPU when available, otherwise WASM. If loading via WebGPU fails, you can retry with WASM.',
    'A voz do MP3 fala apenas inglês; em {t} a pronúncia sairá com sotaque inglês.':
      'The MP3 voice only speaks English; in {t} the pronunciation will have an English accent.',
    'Preset de prática': 'Practice preset',
    'Configuração atual': 'Current settings',
    'Leitura corrida': 'Continuous reading',
    'Shadowing com pausa': 'Shadowing with pause',
    'Repetição reforçada': 'Reinforced repetition',
    'Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.':
      'Adjusts speed, repetitions, pauses, and order. The controls below remain editable.',
    'Voz da 1ª pessoa': 'Voice of 1st speaker',
    'Voz da 2ª pessoa': 'Voice of 2nd speaker',
    'Velocidade:': 'Speed:',
    'Repetir cada frase': 'Repeat each sentence',
    'Repetir cada palavra': 'Repeat each word',
    'Pausa entre itens': 'Pause between items',
    '{v} s (tempo para repetir)': '{v} s (time to repeat)',
    'Falar o número de cada item': 'Say each item’s number',
    '“Number 3… window” — para acompanhar o áudio na lista do PDF.':
      '“Number 3… window” — to follow the audio in the PDF list.',
    'Reproduzir em ordem aleatória': 'Play in random order',
    'A numeração falada continua correspondendo à posição no PDF.':
      'Spoken numbers still match the position in the PDF.',
    'Pausa de shadowing para texto corrido': 'Shadowing pause for continuous text',
    'Amplia a pausa entre frases para repetir em voz alta.':
      'Lengthens the pause between sentences so you can repeat aloud.',
    'Ouvir enquanto gera': 'Listen while generating',
    'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.':
      'Starts playing as soon as the first segments are ready.',
    Fechar: 'Close',
    'Gerar kit': 'Generate kit',
    'Gerar MP3': 'Generate MP3',
    'Preparando a voz…': 'Preparing the voice…',
    'Preparando a voz… {n}%': 'Preparing the voice… {n}%',
    'Gerando trecho {a} de {b}…': 'Generating segment {a} of {b}…',
    'Motor selecionado: {x}. A síntese, preparação e codificação ocorrem em Workers.':
      'Selected engine: {x}. Synthesis, preparation, and encoding run in Workers.',
    'Modelo pronto; gerando o áudio…': 'Model ready; generating audio…',
    'Montando o arquivo MP3…': 'Assembling the MP3 file…',
    'Gerando o PDF e preparando a voz…': 'Creating the PDF and preparing the voice…',
    'Traduzindo para o PDF e preparando a voz…': 'Translating for the PDF and preparing the voice…',
    'Desempenho desta geração (medido apenas nesta página)':
      'Performance of this run (measured only on this page)',
    'Modelo {t}: {a} s · síntese {b} s · preparação {m} s · codificação {v} s · total {d} s.':
      'Model {t}: {a} s · synthesis {b} s · preparation {m} s · encoding {v} s · total {d} s.',
    'Kit de estudo pronto: PDF e MP3 baixados.': 'Study kit ready: PDF and MP3 downloaded.',
    'Áudio MP3 gerado.': 'MP3 audio generated.',
    'Não foi possível gerar o áudio.': 'Could not generate the audio.',
    'O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar o motor ou as vozes escolhidas.':
      'Loading with WebGPU failed. You can retry with WASM without changing the engine or the chosen voices.',
    'Tentar novamente com WASM': 'Retry with WASM',
    'Heart — feminina (EUA)': 'Heart — female (US)',
    'Bella — feminina (EUA)': 'Bella — female (US)',
    'Michael — masculina (EUA)': 'Michael — male (US)',
    'Puck — masculina (EUA)': 'Puck — male (US)',
    'Emma — feminina (Reino Unido)': 'Emma — female (UK)',
    'George — masculina (Reino Unido)': 'George — male (UK)',
    frio: 'cold',
    quente: 'warm',
    'Falha no motor de voz Kokoro.': 'The Kokoro voice engine failed.',
    'Não foi possível carregar a voz Kokoro. {t}': 'Could not load the Kokoro voice. {t}',
    'O Worker de voz foi encerrado.': 'The voice Worker was closed.',
    'Falha ao preparar o MP3.': 'Failed to prepare the MP3.',
    'Não há conteúdo para gerar o áudio.': 'There is no content to generate audio from.',
  },
  'es-ES': {
    Material: 'Material',
    Configurar: 'Configurar',
    Estudar: 'Estudiar',
    Resultado: 'Resultado',
    'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.':
      'Pega un texto lleno de frases. Cada frase se separa por la puntuación o los saltos de línea.',
    'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.':
      'Pega una palabra por línea o sepáralas con espacios. Las repetidas se añaden una sola vez.',
    '{n} palavra encontrada(s), sem repetições.': 'Palabras encontradas: {n}, sin repeticiones.',
    '{n} palavras encontrada(s), sem repetições.': 'Palabras encontradas: {n}, sin repeticiones.',
    '{n} frase encontrada(s), sem repetições.': 'Frases encontradas: {n}, sin repeticiones.',
    '{n} frases encontrada(s), sem repetições.': 'Frases encontradas: {n}, sin repeticiones.',
    'Nenhuma palavra encontrada.': 'No se encontraron palabras.',
    'Nenhuma frase encontrada.': 'No se encontraron frases.',
    'Tem um PDF exportado pelo app? Use': '¿Tienes un PDF exportado por la app? Usa',
    'Revisar arquivo': 'Repasar archivo',
    'para retomar o estudo.': 'para retomar el estudio.',
    'Quantidade:': 'Cantidad:',
    'de {n}': 'de {n}',
    'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.':
      'Escucha cada frase, intenta comprenderla y marca si la entendiste o quieres repasarla.',
    'Modo shadowing': 'Modo shadowing',
    'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.':
      'Escucha sin ver la frase; al terminar puedes repetir, revelarla o continuar sin clasificar.',
    'Modo ditado': 'Modo dictado',
    'Ouça a frase, digite o que entendeu e compare com o original.':
      'Escucha la frase, escribe lo que entendiste y compáralo con el original.',
    'Quiz de reconhecimento': 'Cuestionario de reconocimiento',
    'Use os significados do arquivo; serão exibidas até quatro opções.':
      'Usa los significados del archivo; se muestran hasta cuatro opciones.',
    'Para usar o quiz, adicione significados a pelo menos duas palavras.':
      'Para usar el cuestionario, añade significados a al menos dos palabras.',
    'Direção do quiz': 'Dirección del cuestionario',
    'voz, repetição, velocidade, pausa e ordem': 'voz, repetición, velocidad, pausa y orden',
    Áudio: 'Audio',
    Sessão: 'Sesión',
    'Falar cada palavra automaticamente': 'Pronunciar cada palabra automáticamente',
    'Falar cada frase automaticamente': 'Pronunciar cada frase automáticamente',
    'Você também pode ouvir a qualquer momento pelo botão 🔊.':
      'También puedes escuchar en cualquier momento con el botón 🔊.',
    'Repetir a pronúncia': 'Repetir la pronunciación',
    'Pausa entre repetições': 'Pausa entre repeticiones',
    'Pausa entre palavras (segundos)': 'Pausa entre palabras (segundos)',
    'Pausa entre frases (segundos)': 'Pausa entre frases (segundos)',
    'Com o áudio ligado, a pausa começa depois que a pronúncia termina.':
      'Con el audio activado, la pausa empieza cuando termina la pronunciación.',
    'Ordem aleatória': 'Orden aleatorio',
    'Embaralhar ajuda a memorizar sem depender da sequência.':
      'Mezclar ayuda a memorizar sin depender de la secuencia.',
    Voltar: 'Volver',
    'Editar texto': 'Editar texto',
    'Iniciar estudo': 'Empezar a estudiar',
    '— {n} palavras': '— palabras: {n}',
    '— {n} frases': '— frases: {n}',
    '≈ {d} para {n} palavras': '≈ {d} para {n} palabra(s)',
    '≈ {d} para {n} frases': '≈ {d} para {n} frase(s)',
    'Nenhuma palavra selecionada tem significado para o quiz.':
      'Ninguna palabra seleccionada tiene significado para el cuestionario.',
    'Não há uma voz compatível com este idioma neste dispositivo.':
      'No hay una voz compatible con este idioma en este dispositivo.',
    'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.':
      'Audio terminado. Repite en voz alta o revela la frase cuando quieras.',
    'Áudio concluído. Revele a frase quando quiser.':
      'Audio terminado. Revela la frase cuando quieras.',
    'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.':
      'No se pudo reproducir el audio. Puedes revelar la frase o revisar la voz seleccionada.',
    'Não foi possível reproduzir a frase: {t}': 'No se pudo reproducir la frase: {t}',
    'Ouvir novamente {x}': 'Escuchar de nuevo {x}',
    'Ouvir {x}': 'Escuchar {x}',
    'O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair para guardá-lo no arquivo.':
      'El progreso de esta sesión solo existe en esta página. Exporta un PDF nuevo antes de salir para guardarlo en el archivo.',
    'Preparando…': 'Preparando…',
    'Ouvir (Enter)': 'Escuchar (Enter)',
    'Revelar frase': 'Revelar frase',
    Entendi: 'Entendí',
    'Preciso revisar': 'Necesito repasar',
    'Continuar sem classificar': 'Continuar sin clasificar',
    'Ouça a frase e digite o que entendeu.': 'Escucha la frase y escribe lo que entendiste.',
    'Ouça a frase e tente compreendê-la.': 'Escucha la frase e intenta comprenderla.',
    'Sua resposta': 'Tu respuesta',
    'Sua resposta:': 'Tu respuesta:',
    'Original:': 'Original:',
    Comparar: 'Comparar',
    'Revelar resposta': 'Revelar respuesta',
    Anterior: 'Anterior',
    'Anterior (←)': 'Anterior (←)',
    Pausar: 'Pausar',
    'Pausar (Espaço)': 'Pausar (Espacio)',
    Continuar: 'Continuar',
    'Continuar (Espaço)': 'Continuar (Espacio)',
    Próximo: 'Siguiente',
    'Próximo (→)': 'Siguiente (→)',
    Encerrar: 'Terminar',
    'Encerrar (Esc)': 'Terminar (Esc)',
    'Áudio automático': 'Audio automático',
    'pausar ·': 'pausar ·',
    'navegar ·': 'navegar ·',
    'ouvir ·': 'escuchar ·',
    encerrar: 'terminar',
    'Marque sua compreensão para continuar.': 'Marca tu comprensión para continuar.',
    Estudando: 'Estudiando',
    Pausado: 'En pausa',
    Pronto: 'Listo',
    'Qual é o significado de {x}?': '¿Qué significa {x}?',
    'Qual palavra corresponde a “{x}”?': '¿Qué palabra corresponde a “{x}”?',
    'Correto!': '¡Correcto!',
    'Resposta correta: {x}': 'Respuesta correcta: {x}',
    'Digite o que você ouviu antes de comparar.': 'Escribe lo que oíste antes de comparar.',
    'Resposta revelada.': 'Respuesta revelada.',
    'Corretas: {a} · Ausentes: {b} · Incorretas: {m}':
      'Correctas: {a} · Ausentes: {b} · Incorrectas: {m}',
    'Estudo concluído!': '¡Estudio completado!',
    'Sessão encerrada': 'Sesión terminada',
    'palavras estudadas': 'palabras estudiadas',
    'frases estudadas': 'frases estudiadas',
    'Entendi:': 'Entendidas:',
    '· Para revisar:': '· Para repasar:',
    'de estudo': 'de estudio',
    'Baixe um novo PDF para guardar a próxima revisão:':
      'Descarga un PDF nuevo para guardar el próximo repaso:',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus materiais entre visitas.':
      'Elige el paquete PDF + MP3, solo PDF o solo audio. La app no guarda tus materiales entre visitas.',
    'Incluir no PDF': 'Incluir en el PDF',
    'Para revisar ({n})': 'Para repasar ({n})',
    'Entendi ({n})': 'Entendidas ({n})',
    'Estudadas ({n})': 'Estudiadas ({n})',
    'Todas ({n})': 'Todas ({n})',
    'Incluir seção “Minhas palavras importantes” no PDF':
      'Incluir la sección «Mis palabras importantes» en el PDF',
    'Marque palavras ou frases importantes na lista de estudo.':
      'Marca palabras o frases importantes en la lista de estudio.',
    'Exportar TSV para Anki': 'Exportar TSV para Anki',
    'Estudar de novo': 'Estudiar de nuevo',
    'Ver palavras': 'Ver palabras',
    'Ver frases': 'Ver frases',
    'Ocultar palavras': 'Ocultar palabras',
    'Ocultar frases': 'Ocultar frases',
    'Novo estudo': 'Nuevo estudio',
    'Marcar como favorito': 'Marcar como favorito',
    'Remover dos favoritos': 'Quitar de favoritos',
    'Marcar como favorito: {x}': 'Marcar como favorito: {x}',
    'Remover dos favoritos: {x}': 'Quitar de favoritos: {x}',
    'Significado e nota': 'Significado y nota',
    'Ex.: Viagem a Lisboa': 'Ej.: Viaje a Lisboa',
    '{n} palavras · {m} frases · ≈ {d} de leitura':
      'Palabras: {n} · Frases: {m} · ≈ {d} de lectura',
    '{n} traduções alinhadas ao texto.': 'Traducciones alineadas con el texto: {n}.',
    'Informe exatamente {n} linhas não vazias, uma por frase do texto.':
      'Escribe exactamente {n} línea(s) no vacía(s), una por frase del texto.',
    'Digite ou cole um texto antes de ouvir.': 'Escribe o pega un texto antes de escuchar.',
    'Digite ou cole um texto primeiro.': 'Primero escribe o pega un texto.',
    'Fonte:': 'Fuente:',
    'Ouvir frase {n}: {x}': 'Escuchar la frase {n}: {x}',
    'Ouvir frase {n}, marcada para revisar: {x}':
      'Escuchar la frase {n}, marcada para repasar: {x}',
    'Ouvir tradução': 'Escuchar la traducción',
    '{n} frase(s) marcada(s) para destacar no PDF.':
      'Frases marcadas para resaltar en el PDF: {n}.',
    'Estudar palavras capturadas ({n})': 'Estudiar palabras guardadas ({n})',
    'Selecione uma palavra ou expressão dentro de uma frase.':
      'Selecciona una palabra o expresión dentro de una frase.',
    'Pronta para guardar: {x}': 'Lista para guardar: {x}',
    '{x} já foi capturada.': '{x} ya está guardada.',
    '{x} adicionada com a frase de origem.': '{x} añadida con su frase de origen.',
    Dicionário: 'Diccionario',
    'Treinar cloze': 'Practicar huecos',
    'Ouvir frase': 'Escuchar frase',
    Verificar: 'Comprobar',
    'Fechar exercício': 'Cerrar ejercicio',
    'Ainda não. Tente de novo ou revele a resposta.':
      'Todavía no. Inténtalo de nuevo o revela la respuesta.',
    'Digite uma resposta antes de verificar.': 'Escribe una respuesta antes de comprobar.',
    'Resposta: {x}': 'Respuesta: {x}',
    'Frase anterior (←)': 'Frase anterior (←)',
    'Ouvir (Espaço)': 'Escuchar (Espacio)',
    'Próxima frase (→)': 'Frase siguiente (→)',
    'Parar (Esc)': 'Detener (Esc)',
    'A escada usa estas velocidades sem alterar a velocidade geral.':
      'La escala usa estas velocidades sin cambiar la velocidad general.',
    'Marque A antes de B; o fim precisa ser igual ou posterior ao início.':
      'Marca A antes que B; el final debe ser igual o posterior al inicio.',
    'Início A marcado na frase {n}.': 'Inicio A marcado en la frase {n}.',
    'Repetindo frases {a}–{b}. Use Escape ou desative para sair.':
      'Repitiendo las frases {a}–{b}. Pulsa Escape o desactívalo para salir.',
    'Selecione um trecho dentro do texto antes de ativar a repetição A–B.':
      'Selecciona un fragmento del texto antes de activar la repetición A–B.',
    'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.':
      'Repitiendo el fragmento seleccionado. Pulsa Escape o desactiva la repetición para salir.',
    'Repetição A–B desativada.': 'Repetición A–B desactivada.',
    'Selecione uma frase válida para treinar.': 'Selecciona una frase válida para practicar.',
    'Não há uma palavra adequada nesta frase para criar a lacuna.':
      'Esta frase no tiene una palabra adecuada para crear el hueco.',
    'Não foi possível ocultar a palavra selecionada nesta frase.':
      'No se pudo ocultar la palabra seleccionada en esta frase.',
    'Não foi possível reproduzir a frase neste dispositivo.':
      'No se pudo reproducir la frase en este dispositivo.',
    'Ocultar texto': 'Ocultar texto',
    'Lendo…': 'Leyendo…',
    'Leitura concluída': 'Lectura terminada',
    'Não foi possível reproduzir o áudio': 'No se pudo reproducir el audio',
    'Escada · {x}': 'Escala · {x}',
    'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.':
      'El navegador no pudo reproducir la voz. Comprueba que haya voces instaladas para este idioma.',
    'Leitura concluída. Ao baixar um novo PDF, a próxima revisão será {d}.':
      'Lectura terminada. Al descargar un PDF nuevo, el próximo repaso será {d}.',
    'Nenhuma palavra encontrada no texto.': 'No se encontraron palabras en el texto.',
    'Nenhuma frase encontrada no texto.': 'No se encontraron frases en el texto.',
    'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.':
      'Abre PDF de la app u otros PDF con texto seleccionable, archivos TXT/MD o copias JSON. No se admiten PDF escaneados sin texto seleccionable.',
    'PDF, TXT, MD ou JSON · vários arquivos de uma vez':
      'PDF, TXT, MD o JSON · varios archivos a la vez',
    'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.':
      'Abre un PDF exportado para retomar un repaso o un PDF con texto seleccionable para estudiar su contenido.',
    'Arquivos abertos ({n})': 'Archivos abiertos ({n})',
    'Limpar lista': 'Vaciar lista',
    'Combinar palavras · {t}': 'Combinar palabras · {t}',
    'Combinar frases · {t}': 'Combinar frases · {t}',
    'palavras únicas em {n} arquivos.': 'palabras únicas en {n} archivos.',
    'frases únicas em {n} arquivos.': 'frases únicas en {n} archivos.',
    'Estudar todas': 'Estudiar todo',
    'Exportar PDF combinado': 'Exportar PDF combinado',
    'Gerar um único PDF com {n} palavras de {m} arquivos?':
      '¿Crear un solo PDF con {n} palabras de {m} archivos?',
    'Gerar um único PDF com {n} frases de {m} arquivos?':
      '¿Crear un solo PDF con {n} frases de {m} archivos?',
    'Gerar PDF': 'Generar PDF',
    Confirmar: 'Confirmar',
    'Para hoje nesta visita': 'Para hoy en esta visita',
    'Fila temporária calculada somente a partir dos arquivos abertos agora.':
      'Cola temporal calculada solo con los archivos abiertos ahora.',
    '{n} palavras · {t} · {x}': 'Palabras: {n} · {t} · {x}',
    '{n} frases · {t} · {x}': 'Frases: {n} · {t} · {x}',
    'formato antigo': 'formato antiguo',
    'Gerado por uma versão anterior do app': 'Generado por una versión anterior de la app',
    'texto simples': 'texto simple',
    'Revisar fracas ({n})': 'Repasar débiles ({n})',
    'Revisar vencidas ({n})': 'Repasar vencidas ({n})',
    'Exportar TSV': 'Exportar TSV',
    Ver: 'Ver',
    'Remover {x} da lista': 'Quitar {x} de la lista',
    'Contexto: {x}': 'Contexto: {x}',
    'Significado: {x}': 'Significado: {x}',
    'Nota: {x}': 'Nota: {x}',
    'Revisado: {a} · Revisar: {b} · Nível: {t}': 'Repasado: {a} · Repasar: {b} · Nivel: {t}',
    fraca: 'débil',
    forte: 'fuerte',
    'Nada encontrado neste texto.': 'No se encontró nada en este texto.',
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.':
      'Se ignoró el MP3: el PDF del paquete ya guarda el contenido y el repaso.',
    '{n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.':
      'Archivos de audio ignorados: {n}. Los PDF del paquete ya guardan el contenido y el repaso.',
    'Lendo {x} ({a} de {b})…': 'Leyendo {x} ({a} de {b})…',
    'Falha ao ler {x}.': 'Error al leer {x}.',
    'Arquivo aberto.': 'Archivo abierto.',
    '{n} arquivos abertos.': 'Archivos abiertos: {n}.',
    Automática: 'Automática',
    'Automática ({x})': 'Automática ({x})',
    'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.':
      'Este navegador no ofrece síntesis de voz. Usa Chrome, Edge o Safari.',
    'Carregando vozes do dispositivo…': 'Cargando voces del dispositivo…',
    'Nenhuma voz de {t} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.':
      'No hay voz de {t} instalada en este dispositivo. La pronunciación puede tener otro acento. Instala la voz en los ajustes de voz del sistema.',
    '{n} voz(es) disponível(is). ★ indica vozes mais naturais.':
      'Voces disponibles: {n}. ★ indica voces más naturales.',
    'outro idioma': 'otro idioma',
    Amanhã: 'Mañana',
    'Em {n} dias': 'En {n} días',
    'Em {n} dias (recomendado)': 'En {n} días (recomendado)',
    'Sem data de revisão': 'Sin fecha de repaso',
    'Revisar amanhã': 'Repasar mañana',
    'Revisar hoje': 'Repasar hoy',
    'Revisar em {n} dias': 'Repasar en {n} días',
    'Revisão atrasada há 1 dia': 'Repaso atrasado 1 día',
    'Revisão atrasada há {n} dias': 'Repaso atrasado {n} días',
    'Modo claro': 'Modo claro',
    'Modo escuro': 'Modo oscuro',
    'Versão do app': 'Versión de la app',
    'Nova versão disponível. Recarregue a página para atualizar.':
      'Nueva versión disponible. Recarga la página para actualizar.',
    'Isso pode acontecer logo depois de uma atualização. Clique abaixo para baixar a versão mais nova. Os PDFs baixados não são afetados.':
      'Esto puede ocurrir justo después de una actualización. Pulsa abajo para cargar la versión más reciente. Los PDF descargados no se ven afectados.',
    'Tem um PDF exportado pelo app? Use Revisar arquivo para retomar o estudo.':
      '¿Tienes un PDF exportado por la app? Usa Revisar archivo para retomar el estudio.',
    'Abrir PDF ou arquivo para estudar/revisar': 'Abrir PDF o archivo para estudiar/repasar',
    '📂 Abrir PDF ou arquivo para estudar/revisar': '📂 Abrir PDF o archivo para estudiar/repasar',
    'PDF gerado: {x}': 'PDF generado: {x}',
    'Gerando PDF…': 'Generando PDF…',
    'Traduzindo…': 'Traduciendo…',
    'Não foi possível gerar o PDF. {t}': 'No se pudo generar el PDF. {t}',
    'Não foi possível gerar o PDF.': 'No se pudo generar el PDF.',
    'Não há conteúdo para exportar.': 'No hay contenido para exportar.',
    'Não há itens para exportar.': 'No hay elementos para exportar.',
    'A sessão precisa de pelo menos um item.': 'La sesión necesita al menos un elemento.',
    'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.':
      'La traducción automática no está disponible en este navegador. El PDF se generó sin ella.',
    'Não foi possível traduzir ({t}). O PDF saiu sem a tradução.':
      'No se pudo traducir ({t}). El PDF salió sin traducción.',
    'erro desconhecido': 'error desconocido',
    'o tradutor do navegador ainda está baixando o pacote do idioma; tente de novo em alguns minutos':
      'el traductor del navegador aún está descargando el paquete de idioma; inténtalo en unos minutos',
    'Tradução cancelada.': 'Traducción cancelada.',
    'A biblioteca de geração de PDF não está disponível.':
      'La biblioteca para generar PDF no está disponible.',
    'A biblioteca de leitura de PDF não está disponível.':
      'La biblioteca para leer PDF no está disponible.',
    'Não foi possível ler {x}.': 'No se pudo leer {x}.',
    'Não foi possível carregar {x}. Verifique sua conexão.':
      'No se pudo cargar {x}. Revisa tu conexión.',
    'O arquivo não contém legendas SRT/VTT com texto e timestamps.':
      'El archivo no contiene subtítulos SRT/VTT con texto y marcas de tiempo.',
    '"{x}" não contém texto legível.': '"{x}" no contiene texto legible.',
    '"{x}" não é um JSON válido.': '"{x}" no es un JSON válido.',
    '"{x}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.':
      '"{x}" es una copia de progreso de una versión anterior y no es compatible con esta.',
    '"{x}" não tem um formato reconhecido.': '"{x}" no tiene un formato reconocido.',
    'Não foi possível abrir "{x}". O PDF pode estar corrompido.':
      'No se pudo abrir "{x}". El PDF puede estar dañado.',
    '"{x}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).':
      '"{x}" no tiene texto seleccionable (puede ser un PDF escaneado o de imagen).',
    'Formato não suportado: "{x}". Use PDF, TXT, MD, SRT, VTT ou JSON.':
      'Formato no admitido: "{x}". Usa PDF, TXT, MD, SRT, VTT o JSON.',
    'Kit de estudo (PDF + MP3)': 'Paquete de estudio (PDF + MP3)',
    'Exportar áudio (MP3)': 'Exportar audio (MP3)',
    '{x} · {n} trechos · ≈ {d} · MP3 ≈ {v} MB': '{x} · fragmentos: {n} · ≈ {d} · MP3 ≈ {v} MB',
    'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome':
      'Descarga el PDF al momento y luego el MP3, ambos con el nombre',
    ', para ficarem juntos na pasta.': ', para que queden juntos en la carpeta.',
    'Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe a geração e fecha os Workers. Textos longos podem levar alguns minutos.':
      'Voz neuronal Kokoro, generada en tu navegador sin coste. La primera vez, el modelo descarga unos 90–330 MB. Al pulsar Generar confirmas la descarga; cancelar detiene la generación y cierra los Workers. Los textos largos pueden tardar unos minutos.',
    'O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.':
      'La app usa WebGPU cuando está disponible; si no, WASM. Si falla la carga con WebGPU, podrás reintentar con WASM.',
    'A voz do MP3 fala apenas inglês; em {t} a pronúncia sairá com sotaque inglês.':
      'La voz del MP3 solo habla inglés; en {t} la pronunciación tendrá acento inglés.',
    'Preset de prática': 'Ajuste de práctica',
    'Configuração atual': 'Configuración actual',
    'Leitura corrida': 'Lectura seguida',
    'Shadowing com pausa': 'Shadowing con pausa',
    'Repetição reforçada': 'Repetición reforzada',
    'Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.':
      'Ajusta velocidad, repeticiones, pausas y orden. Los controles de abajo siguen editables.',
    'Voz da 1ª pessoa': 'Voz de la 1.ª persona',
    'Voz da 2ª pessoa': 'Voz de la 2.ª persona',
    'Velocidade:': 'Velocidad:',
    'Repetir cada frase': 'Repetir cada frase',
    'Repetir cada palavra': 'Repetir cada palabra',
    'Pausa entre itens': 'Pausa entre elementos',
    '{v} s (tempo para repetir)': '{v} s (tiempo para repetir)',
    'Falar o número de cada item': 'Decir el número de cada elemento',
    '“Number 3… window” — para acompanhar o áudio na lista do PDF.':
      '“Number 3… window”: para seguir el audio en la lista del PDF.',
    'Reproduzir em ordem aleatória': 'Reproducir en orden aleatorio',
    'A numeração falada continua correspondendo à posição no PDF.':
      'La numeración hablada sigue correspondiendo a la posición en el PDF.',
    'Pausa de shadowing para texto corrido': 'Pausa de shadowing para texto seguido',
    'Amplia a pausa entre frases para repetir em voz alta.':
      'Amplía la pausa entre frases para repetir en voz alta.',
    'Ouvir enquanto gera': 'Escuchar mientras se genera',
    'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.':
      'Empieza a sonar en cuanto estén listos los primeros fragmentos.',
    Fechar: 'Cerrar',
    'Gerar kit': 'Generar paquete',
    'Gerar MP3': 'Generar MP3',
    'Preparando a voz…': 'Preparando la voz…',
    'Preparando a voz… {n}%': 'Preparando la voz… {n}%',
    'Gerando trecho {a} de {b}…': 'Generando fragmento {a} de {b}…',
    'Motor selecionado: {x}. A síntese, preparação e codificação ocorrem em Workers.':
      'Motor seleccionado: {x}. La síntesis, preparación y codificación se hacen en Workers.',
    'Modelo pronto; gerando o áudio…': 'Modelo listo; generando el audio…',
    'Montando o arquivo MP3…': 'Montando el archivo MP3…',
    'Gerando o PDF e preparando a voz…': 'Generando el PDF y preparando la voz…',
    'Traduzindo para o PDF e preparando a voz…': 'Traduciendo para el PDF y preparando la voz…',
    'Desempenho desta geração (medido apenas nesta página)':
      'Rendimiento de esta generación (medido solo en esta página)',
    'Modelo {t}: {a} s · síntese {b} s · preparação {m} s · codificação {v} s · total {d} s.':
      'Modelo {t}: {a} s · síntesis {b} s · preparación {m} s · codificación {v} s · total {d} s.',
    'Kit de estudo pronto: PDF e MP3 baixados.': 'Paquete listo: PDF y MP3 descargados.',
    'Áudio MP3 gerado.': 'Audio MP3 generado.',
    'Não foi possível gerar o áudio.': 'No se pudo generar el audio.',
    'O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar o motor ou as vozes escolhidas.':
      'Falló la carga con WebGPU. Puedes reintentar con WASM sin cambiar el motor ni las voces elegidas.',
    'Tentar novamente com WASM': 'Reintentar con WASM',
    'Heart — feminina (EUA)': 'Heart — femenina (EE. UU.)',
    'Bella — feminina (EUA)': 'Bella — femenina (EE. UU.)',
    'Michael — masculina (EUA)': 'Michael — masculina (EE. UU.)',
    'Puck — masculina (EUA)': 'Puck — masculina (EE. UU.)',
    'Emma — feminina (Reino Unido)': 'Emma — femenina (Reino Unido)',
    'George — masculina (Reino Unido)': 'George — masculina (Reino Unido)',
    frio: 'en frío',
    quente: 'en caliente',
    'Falha no motor de voz Kokoro.': 'Error en el motor de voz Kokoro.',
    'Não foi possível carregar a voz Kokoro. {t}': 'No se pudo cargar la voz Kokoro. {t}',
    'O Worker de voz foi encerrado.': 'El Worker de voz se cerró.',
    'Falha ao preparar o MP3.': 'Error al preparar el MP3.',
    'Não há conteúdo para gerar o áudio.': 'No hay contenido para generar el audio.',
  },
  'fr-FR': {
    Material: 'Contenu',
    Configurar: 'Configurer',
    Estudar: 'Étudier',
    Resultado: 'Résultat',
    'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.':
      'Collez un texte riche en phrases. Chaque phrase est séparée par la ponctuation ou les retours à la ligne.',
    'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.':
      'Collez un mot par ligne ou séparez-les par des espaces. Les mots répétés ne comptent qu’une fois.',
    '{n} palavra encontrada(s), sem repetições.': 'Mots trouvés : {n}, sans doublons.',
    '{n} palavras encontrada(s), sem repetições.': 'Mots trouvés : {n}, sans doublons.',
    '{n} frase encontrada(s), sem repetições.': 'Phrases trouvées : {n}, sans doublons.',
    '{n} frases encontrada(s), sem repetições.': 'Phrases trouvées : {n}, sans doublons.',
    'Nenhuma palavra encontrada.': 'Aucun mot trouvé.',
    'Nenhuma frase encontrada.': 'Aucune phrase trouvée.',
    'Tem um PDF exportado pelo app? Use': 'Vous avez un PDF exporté par l’application ? Utilisez',
    'Revisar arquivo': 'Réviser le fichier',
    'para retomar o estudo.': 'pour reprendre l’étude.',
    'Quantidade:': 'Quantité :',
    'de {n}': 'sur {n}',
    'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.':
      'Écoutez chaque phrase, essayez de la comprendre et indiquez si vous avez compris ou voulez la réviser.',
    'Modo shadowing': 'Mode shadowing',
    'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.':
      'Écoutez sans voir la phrase ; ensuite vous pouvez répéter, la révéler ou continuer sans la classer.',
    'Modo ditado': 'Mode dictée',
    'Ouça a frase, digite o que entendeu e compare com o original.':
      'Écoutez la phrase, saisissez ce que vous avez compris et comparez avec l’original.',
    'Quiz de reconhecimento': 'Quiz de reconnaissance',
    'Use os significados do arquivo; serão exibidas até quatro opções.':
      'Utilise les définitions du fichier ; jusqu’à quatre options sont affichées.',
    'Para usar o quiz, adicione significados a pelo menos duas palavras.':
      'Pour utiliser le quiz, ajoutez des définitions à au moins deux mots.',
    'Direção do quiz': 'Sens du quiz',
    'voz, repetição, velocidade, pausa e ordem': 'voix, répétition, vitesse, pause et ordre',
    Áudio: 'Audio',
    Sessão: 'Séance',
    'Falar cada palavra automaticamente': 'Prononcer chaque mot automatiquement',
    'Falar cada frase automaticamente': 'Prononcer chaque phrase automatiquement',
    'Você também pode ouvir a qualquer momento pelo botão 🔊.':
      'Vous pouvez aussi écouter à tout moment avec le bouton 🔊.',
    'Repetir a pronúncia': 'Répéter la prononciation',
    'Pausa entre repetições': 'Pause entre les répétitions',
    'Pausa entre palavras (segundos)': 'Pause entre les mots (secondes)',
    'Pausa entre frases (segundos)': 'Pause entre les phrases (secondes)',
    'Com o áudio ligado, a pausa começa depois que a pronúncia termina.':
      'Avec l’audio activé, la pause commence après la prononciation.',
    'Ordem aleatória': 'Ordre aléatoire',
    'Embaralhar ajuda a memorizar sem depender da sequência.':
      'Mélanger aide à mémoriser sans dépendre de l’ordre.',
    Voltar: 'Retour',
    'Editar texto': 'Modifier le texte',
    'Iniciar estudo': 'Commencer l’étude',
    '— {n} palavras': '— mots : {n}',
    '— {n} frases': '— phrases : {n}',
    '≈ {d} para {n} palavras': '≈ {d} pour {n} mot(s)',
    '≈ {d} para {n} frases': '≈ {d} pour {n} phrase(s)',
    'Nenhuma palavra selecionada tem significado para o quiz.':
      'Aucun mot sélectionné n’a de définition pour le quiz.',
    'Não há uma voz compatível com este idioma neste dispositivo.':
      'Aucune voix compatible avec cette langue sur cet appareil.',
    'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.':
      'Audio terminé. Répétez à voix haute ou révélez la phrase quand vous voulez.',
    'Áudio concluído. Revele a frase quando quiser.':
      'Audio terminé. Révélez la phrase quand vous voulez.',
    'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.':
      'Impossible de lire l’audio. Vous pouvez révéler la phrase ou vérifier la voix choisie.',
    'Não foi possível reproduzir a frase: {t}': 'Impossible de lire la phrase : {t}',
    'Ouvir novamente {x}': 'Réécouter {x}',
    'Ouvir {x}': 'Écouter {x}',
    'O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair para guardá-lo no arquivo.':
      'La progression de cette séance n’existe que sur cette page. Exportez un nouveau PDF avant de quitter pour la conserver.',
    'Preparando…': 'Préparation…',
    'Ouvir (Enter)': 'Écouter (Enter)',
    'Revelar frase': 'Révéler la phrase',
    Entendi: 'J’ai compris',
    'Preciso revisar': 'À réviser',
    'Continuar sem classificar': 'Continuer sans classer',
    'Ouça a frase e digite o que entendeu.':
      'Écoutez la phrase et saisissez ce que vous avez compris.',
    'Ouça a frase e tente compreendê-la.': 'Écoutez la phrase et essayez de la comprendre.',
    'Sua resposta': 'Votre réponse',
    'Sua resposta:': 'Votre réponse :',
    'Original:': 'Original :',
    Comparar: 'Comparer',
    'Revelar resposta': 'Révéler la réponse',
    Anterior: 'Précédent',
    'Anterior (←)': 'Précédent (←)',
    Pausar: 'Mettre en pause',
    'Pausar (Espaço)': 'Pause (Espace)',
    Continuar: 'Continuer',
    'Continuar (Espaço)': 'Continuer (Espace)',
    Próximo: 'Suivant',
    'Próximo (→)': 'Suivant (→)',
    Encerrar: 'Terminer',
    'Encerrar (Esc)': 'Terminer (Esc)',
    'Áudio automático': 'Audio automatique',
    'pausar ·': 'pause ·',
    'navegar ·': 'naviguer ·',
    'ouvir ·': 'écouter ·',
    encerrar: 'terminer',
    'Marque sua compreensão para continuar.': 'Indiquez votre compréhension pour continuer.',
    Estudando: 'En cours',
    Pausado: 'En pause',
    Pronto: 'Prêt',
    'Qual é o significado de {x}?': 'Que signifie {x} ?',
    'Qual palavra corresponde a “{x}”?': 'Quel mot correspond à « {x} » ?',
    'Correto!': 'Correct !',
    'Resposta correta: {x}': 'Bonne réponse : {x}',
    'Digite o que você ouviu antes de comparar.':
      'Saisissez ce que vous avez entendu avant de comparer.',
    'Resposta revelada.': 'Réponse révélée.',
    'Corretas: {a} · Ausentes: {b} · Incorretas: {m}':
      'Justes : {a} · Manquants : {b} · Erronés : {m}',
    'Estudo concluído!': 'Étude terminée !',
    'Sessão encerrada': 'Séance terminée',
    'palavras estudadas': 'mots étudiés',
    'frases estudadas': 'phrases étudiées',
    'Entendi:': 'Comprises :',
    '· Para revisar:': '· À réviser :',
    'de estudo': 'd’étude',
    'Baixe um novo PDF para guardar a próxima revisão:':
      'Téléchargez un nouveau PDF pour enregistrer la prochaine révision :',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus materiais entre visitas.':
      'Choisissez le kit PDF + MP3, le PDF seul ou l’audio seul. L’application ne conserve pas vos contenus entre les visites.',
    'Incluir no PDF': 'Inclure dans le PDF',
    'Para revisar ({n})': 'À réviser ({n})',
    'Entendi ({n})': 'Comprises ({n})',
    'Estudadas ({n})': 'Étudiés ({n})',
    'Todas ({n})': 'Tout ({n})',
    'Incluir seção “Minhas palavras importantes” no PDF':
      'Inclure la section « Mes mots importants » dans le PDF',
    'Marque palavras ou frases importantes na lista de estudo.':
      'Marquez les mots ou phrases importants dans la liste d’étude.',
    'Exportar TSV para Anki': 'Exporter en TSV pour Anki',
    'Estudar de novo': 'Étudier à nouveau',
    'Ver palavras': 'Voir les mots',
    'Ver frases': 'Voir les phrases',
    'Ocultar palavras': 'Masquer les mots',
    'Ocultar frases': 'Masquer les phrases',
    'Novo estudo': 'Nouvelle étude',
    'Marcar como favorito': 'Ajouter aux favoris',
    'Remover dos favoritos': 'Retirer des favoris',
    'Marcar como favorito: {x}': 'Ajouter aux favoris : {x}',
    'Remover dos favoritos: {x}': 'Retirer des favoris : {x}',
    'Significado e nota': 'Définition et note',
    'Ex.: Viagem a Lisboa': 'Ex. : Voyage à Lisbonne',
    '{n} palavras · {m} frases · ≈ {d} de leitura': 'Mots : {n} · Phrases : {m} · ≈ {d} de lecture',
    '{n} traduções alinhadas ao texto.': 'Traductions alignées avec le texte : {n}.',
    'Informe exatamente {n} linhas não vazias, uma por frase do texto.':
      'Saisissez exactement {n} ligne(s) non vide(s), une par phrase.',
    'Digite ou cole um texto antes de ouvir.': 'Saisissez ou collez un texte avant d’écouter.',
    'Digite ou cole um texto primeiro.': 'Saisissez ou collez d’abord un texte.',
    'Fonte:': 'Source :',
    'Ouvir frase {n}: {x}': 'Écouter la phrase {n} : {x}',
    'Ouvir frase {n}, marcada para revisar: {x}': 'Écouter la phrase {n}, marquée à réviser : {x}',
    'Ouvir tradução': 'Écouter la traduction',
    '{n} frase(s) marcada(s) para destacar no PDF.':
      'Phrases marquées à mettre en évidence dans le PDF : {n}.',
    'Estudar palavras capturadas ({n})': 'Étudier les mots enregistrés ({n})',
    'Selecione uma palavra ou expressão dentro de uma frase.':
      'Sélectionnez un mot ou une expression dans une phrase.',
    'Pronta para guardar: {x}': 'Prêt à enregistrer : {x}',
    '{x} já foi capturada.': '{x} est déjà enregistré.',
    '{x} adicionada com a frase de origem.': '{x} ajouté avec sa phrase d’origine.',
    Dicionário: 'Dictionnaire',
    'Treinar cloze': 'S’exercer à trous',
    'Ouvir frase': 'Écouter la phrase',
    Verificar: 'Vérifier',
    'Fechar exercício': 'Fermer l’exercice',
    'Ainda não. Tente de novo ou revele a resposta.':
      'Pas encore. Réessayez ou révélez la réponse.',
    'Digite uma resposta antes de verificar.': 'Saisissez une réponse avant de vérifier.',
    'Resposta: {x}': 'Réponse : {x}',
    'Frase anterior (←)': 'Phrase précédente (←)',
    'Ouvir (Espaço)': 'Écouter (Espace)',
    'Próxima frase (→)': 'Phrase suivante (→)',
    'Parar (Esc)': 'Arrêter (Esc)',
    'A escada usa estas velocidades sem alterar a velocidade geral.':
      'Les paliers utilisent ces vitesses sans modifier la vitesse générale.',
    'Marque A antes de B; o fim precisa ser igual ou posterior ao início.':
      'Marquez A avant B ; la fin doit être égale ou postérieure au début.',
    'Início A marcado na frase {n}.': 'Début A marqué à la phrase {n}.',
    'Repetindo frases {a}–{b}. Use Escape ou desative para sair.':
      'Répétition des phrases {a}–{b}. Appuyez sur Échap ou désactivez pour quitter.',
    'Selecione um trecho dentro do texto antes de ativar a repetição A–B.':
      'Sélectionnez un passage avant d’activer la répétition A–B.',
    'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.':
      'Répétition du passage sélectionné. Appuyez sur Échap ou désactivez pour quitter.',
    'Repetição A–B desativada.': 'Répétition A–B désactivée.',
    'Selecione uma frase válida para treinar.': 'Sélectionnez une phrase valide pour vous exercer.',
    'Não há uma palavra adequada nesta frase para criar a lacuna.':
      'Aucun mot de cette phrase ne convient pour créer un blanc.',
    'Não foi possível ocultar a palavra selecionada nesta frase.':
      'Impossible de masquer le mot sélectionné dans cette phrase.',
    'Não foi possível reproduzir a frase neste dispositivo.':
      'Impossible de lire la phrase sur cet appareil.',
    'Ocultar texto': 'Masquer le texte',
    'Lendo…': 'Lecture…',
    'Leitura concluída': 'Lecture terminée',
    'Não foi possível reproduzir o áudio': 'Impossible de lire l’audio',
    'Escada · {x}': 'Palier · {x}',
    'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.':
      'Le navigateur n’a pas pu lire la voix. Vérifiez que des voix sont installées pour cette langue.',
    'Leitura concluída. Ao baixar um novo PDF, a próxima revisão será {d}.':
      'Lecture terminée. Avec un nouveau PDF, la prochaine révision sera le {d}.',
    'Nenhuma palavra encontrada no texto.': 'Aucun mot trouvé dans le texte.',
    'Nenhuma frase encontrada no texto.': 'Aucune phrase trouvée dans le texte.',
    'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.':
      'Ouvrez des PDF de l’application ou d’autres PDF avec texte sélectionnable, des fichiers TXT/MD ou des sauvegardes JSON. Les PDF numérisés sans texte sélectionnable ne sont pas pris en charge.',
    'PDF, TXT, MD ou JSON · vários arquivos de uma vez':
      'PDF, TXT, MD ou JSON · plusieurs fichiers à la fois',
    'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.':
      'Ouvrez un PDF exporté pour reprendre une révision, ou un PDF avec texte sélectionnable pour l’étudier.',
    'Arquivos abertos ({n})': 'Fichiers ouverts ({n})',
    'Limpar lista': 'Vider la liste',
    'Combinar palavras · {t}': 'Combiner les mots · {t}',
    'Combinar frases · {t}': 'Combiner les phrases · {t}',
    'palavras únicas em {n} arquivos.': 'mots uniques dans {n} fichiers.',
    'frases únicas em {n} arquivos.': 'phrases uniques dans {n} fichiers.',
    'Estudar todas': 'Tout étudier',
    'Exportar PDF combinado': 'Exporter le PDF combiné',
    'Gerar um único PDF com {n} palavras de {m} arquivos?':
      'Créer un seul PDF avec {n} mots issus de {m} fichiers ?',
    'Gerar um único PDF com {n} frases de {m} arquivos?':
      'Créer un seul PDF avec {n} phrases issues de {m} fichiers ?',
    'Gerar PDF': 'Générer le PDF',
    Confirmar: 'Confirmer',
    'Para hoje nesta visita': 'Pour aujourd’hui (cette visite)',
    'Fila temporária calculada somente a partir dos arquivos abertos agora.':
      'File temporaire calculée uniquement à partir des fichiers ouverts.',
    '{n} palavras · {t} · {x}': 'Mots : {n} · {t} · {x}',
    '{n} frases · {t} · {x}': 'Phrases : {n} · {t} · {x}',
    'formato antigo': 'ancien format',
    'Gerado por uma versão anterior do app': 'Généré par une version antérieure de l’application',
    'texto simples': 'texte brut',
    'Revisar fracas ({n})': 'Réviser les points faibles ({n})',
    'Revisar vencidas ({n})': 'Réviser les échéances ({n})',
    'Exportar TSV': 'Exporter en TSV',
    Ver: 'Voir',
    'Remover {x} da lista': 'Retirer {x} de la liste',
    'Contexto: {x}': 'Contexte : {x}',
    'Significado: {x}': 'Définition : {x}',
    'Nota: {x}': 'Note : {x}',
    'Revisado: {a} · Revisar: {b} · Nível: {t}': 'Révisé : {a} · À réviser : {b} · Niveau : {t}',
    fraca: 'faible',
    forte: 'fort',
    'Nada encontrado neste texto.': 'Rien trouvé dans ce texte.',
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.':
      'Le MP3 a été ignoré : le PDF du kit contient déjà le contenu et la révision.',
    '{n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.':
      'Fichiers audio ignorés : {n}. Les PDF des kits contiennent déjà le contenu et la révision.',
    'Lendo {x} ({a} de {b})…': 'Lecture de {x} ({a} sur {b})…',
    'Falha ao ler {x}.': 'Échec de lecture de {x}.',
    'Arquivo aberto.': 'Fichier ouvert.',
    '{n} arquivos abertos.': 'Fichiers ouverts : {n}.',
    Automática: 'Automatique',
    'Automática ({x})': 'Automatique ({x})',
    'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.':
      'Ce navigateur ne propose pas de synthèse vocale. Utilisez Chrome, Edge ou Safari.',
    'Carregando vozes do dispositivo…': 'Chargement des voix de l’appareil…',
    'Nenhuma voz de {t} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.':
      'Aucune voix {t} installée sur cet appareil. La prononciation peut avoir un autre accent. Installez la voix dans les réglages vocaux du système.',
    '{n} voz(es) disponível(is). ★ indica vozes mais naturais.':
      'Voix disponibles : {n}. ★ indique les voix les plus naturelles.',
    'outro idioma': 'une autre langue',
    Amanhã: 'Demain',
    'Em {n} dias': 'Dans {n} jours',
    'Em {n} dias (recomendado)': 'Dans {n} jours (recommandé)',
    'Sem data de revisão': 'Sans date de révision',
    'Revisar amanhã': 'À réviser demain',
    'Revisar hoje': 'À réviser aujourd’hui',
    'Revisar em {n} dias': 'À réviser dans {n} jours',
    'Revisão atrasada há 1 dia': 'Révision en retard d’1 jour',
    'Revisão atrasada há {n} dias': 'Révision en retard de {n} jours',
    'Modo claro': 'Thème clair',
    'Modo escuro': 'Thème sombre',
    'Versão do app': 'Version de l’application',
    'Nova versão disponível. Recarregue a página para atualizar.':
      'Nouvelle version disponible. Rechargez la page pour mettre à jour.',
    'Isso pode acontecer logo depois de uma atualização. Clique abaixo para baixar a versão mais nova. Os PDFs baixados não são afetados.':
      'Cela peut arriver juste après une mise à jour. Cliquez ci-dessous pour charger la dernière version. Les PDF téléchargés ne sont pas touchés.',
    'Tem um PDF exportado pelo app? Use Revisar arquivo para retomar o estudo.':
      'Vous avez un PDF exporté par l’application ? Utilisez Réviser le fichier pour reprendre.',
    'Abrir PDF ou arquivo para estudar/revisar': 'Ouvrir un PDF ou un fichier à étudier/réviser',
    '📂 Abrir PDF ou arquivo para estudar/revisar':
      '📂 Ouvrir un PDF ou un fichier à étudier/réviser',
    '📂 Abrir PDF ou arquivo para estudar/revisar →':
      '📂 Ouvrir un PDF ou un fichier à étudier/réviser →',
    'PDF gerado: {x}': 'PDF généré : {x}',
    'Gerando PDF…': 'Génération du PDF…',
    'Traduzindo…': 'Traduction…',
    'Não foi possível gerar o PDF. {t}': 'Impossible de générer le PDF. {t}',
    'Não foi possível gerar o PDF.': 'Impossible de générer le PDF.',
    'Não há conteúdo para exportar.': 'Aucun contenu à exporter.',
    'Não há itens para exportar.': 'Aucun élément à exporter.',
    'A sessão precisa de pelo menos um item.': 'La séance nécessite au moins un élément.',
    'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.':
      'La traduction automatique n’est pas disponible dans ce navigateur. Le PDF a été généré sans elle.',
    'Não foi possível traduzir ({t}). O PDF saiu sem a tradução.':
      'Traduction impossible ({t}). Le PDF a été créé sans traduction.',
    'erro desconhecido': 'erreur inconnue',
    'o tradutor do navegador ainda está baixando o pacote do idioma; tente de novo em alguns minutos':
      'le traducteur du navigateur télécharge encore le module de langue ; réessayez dans quelques minutes',
    'Tradução cancelada.': 'Traduction annulée.',
    'A biblioteca de geração de PDF não está disponível.':
      'La bibliothèque de génération PDF n’est pas disponible.',
    'A biblioteca de leitura de PDF não está disponível.':
      'La bibliothèque de lecture PDF n’est pas disponible.',
    'Não foi possível ler {x}.': 'Impossible de lire {x}.',
    'Não foi possível carregar {x}. Verifique sua conexão.':
      'Impossible de charger {x}. Vérifiez votre connexion.',
    'O arquivo não contém legendas SRT/VTT com texto e timestamps.':
      'Le fichier ne contient pas de sous-titres SRT/VTT avec texte et horodatage.',
    '"{x}" não contém texto legível.': '« {x} » ne contient pas de texte lisible.',
    '"{x}" não é um JSON válido.': '« {x} » n’est pas un JSON valide.',
    '"{x}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.':
      '« {x} » est une sauvegarde de progression d’une ancienne version, incompatible avec celle-ci.',
    '"{x}" não tem um formato reconhecido.': '« {x} » n’a pas un format reconnu.',
    'Não foi possível abrir "{x}". O PDF pode estar corrompido.':
      'Impossible d’ouvrir « {x} ». Le PDF est peut-être endommagé.',
    '"{x}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).':
      '« {x} » n’a pas de texte sélectionnable (PDF numérisé ou image ?).',
    'Formato não suportado: "{x}". Use PDF, TXT, MD, SRT, VTT ou JSON.':
      'Format non pris en charge : « {x} ». Utilisez PDF, TXT, MD, SRT, VTT ou JSON.',
    'Kit de estudo (PDF + MP3)': 'Kit d’étude (PDF + MP3)',
    'Exportar áudio (MP3)': 'Exporter l’audio (MP3)',
    '{x} · {n} trechos · ≈ {d} · MP3 ≈ {v} MB': '{x} · segments : {n} · ≈ {d} · MP3 ≈ {v} MB',
    'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome':
      'Télécharge le PDF immédiatement, puis le MP3, tous deux nommés',
    ', para ficarem juntos na pasta.': ', pour qu’ils restent ensemble dans le dossier.',
    'Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe a geração e fecha os Workers. Textos longos podem levar alguns minutos.':
      'Voix neuronale Kokoro, générée gratuitement dans votre navigateur. La première fois, le modèle télécharge environ 90 à 330 MB. Cliquer sur Générer confirme le téléchargement ; annuler arrête la génération et ferme les Workers. Les longs textes peuvent prendre quelques minutes.',
    'O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.':
      'L’application utilise WebGPU si disponible, sinon WASM. Si le chargement via WebGPU échoue, vous pourrez réessayer avec WASM.',
    'A voz do MP3 fala apenas inglês; em {t} a pronúncia sairá com sotaque inglês.':
      'La voix du MP3 ne parle qu’anglais ; en {t}, la prononciation aura un accent anglais.',
    'Preset de prática': 'Préréglage d’entraînement',
    'Configuração atual': 'Réglages actuels',
    'Leitura corrida': 'Lecture continue',
    'Shadowing com pausa': 'Shadowing avec pause',
    'Repetição reforçada': 'Répétition renforcée',
    'Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.':
      'Règle vitesse, répétitions, pauses et ordre. Les commandes ci-dessous restent modifiables.',
    'Voz da 1ª pessoa': 'Voix de la 1re personne',
    'Voz da 2ª pessoa': 'Voix de la 2e personne',
    'Velocidade:': 'Vitesse :',
    'Repetir cada frase': 'Répéter chaque phrase',
    'Repetir cada palavra': 'Répéter chaque mot',
    'Pausa entre itens': 'Pause entre les éléments',
    '{v} s (tempo para repetir)': '{v} s (temps pour répéter)',
    'Falar o número de cada item': 'Annoncer le numéro de chaque élément',
    '“Number 3… window” — para acompanhar o áudio na lista do PDF.':
      '“Number 3… window” — pour suivre l’audio dans la liste du PDF.',
    'Reproduzir em ordem aleatória': 'Lire en ordre aléatoire',
    'A numeração falada continua correspondendo à posição no PDF.':
      'La numérotation annoncée correspond toujours à la position dans le PDF.',
    'Pausa de shadowing para texto corrido': 'Pause de shadowing pour texte continu',
    'Amplia a pausa entre frases para repetir em voz alta.':
      'Allonge la pause entre les phrases pour répéter à voix haute.',
    'Ouvir enquanto gera': 'Écouter pendant la génération',
    'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.':
      'La lecture commence dès que les premiers segments sont prêts.',
    Fechar: 'Fermer',
    'Gerar kit': 'Générer le kit',
    'Gerar MP3': 'Générer le MP3',
    'Preparando a voz…': 'Préparation de la voix…',
    'Preparando a voz… {n}%': 'Préparation de la voix… {n} %',
    'Gerando trecho {a} de {b}…': 'Génération du segment {a} sur {b}…',
    'Motor selecionado: {x}. A síntese, preparação e codificação ocorrem em Workers.':
      'Moteur sélectionné : {x}. Synthèse, préparation et encodage s’exécutent dans des Workers.',
    'Modelo pronto; gerando o áudio…': 'Modèle prêt ; génération de l’audio…',
    'Montando o arquivo MP3…': 'Assemblage du fichier MP3…',
    'Gerando o PDF e preparando a voz…': 'Génération du PDF et préparation de la voix…',
    'Traduzindo para o PDF e preparando a voz…':
      'Traduction pour le PDF et préparation de la voix…',
    'Desempenho desta geração (medido apenas nesta página)':
      'Performances de cette génération (mesurées sur cette page uniquement)',
    'Modelo {t}: {a} s · síntese {b} s · preparação {m} s · codificação {v} s · total {d} s.':
      'Modèle {t} : {a} s · synthèse {b} s · préparation {m} s · encodage {v} s · total {d} s.',
    'Kit de estudo pronto: PDF e MP3 baixados.': 'Kit prêt : PDF et MP3 téléchargés.',
    'Áudio MP3 gerado.': 'Audio MP3 généré.',
    'Não foi possível gerar o áudio.': 'Impossible de générer l’audio.',
    'O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar o motor ou as vozes escolhidas.':
      'Le chargement avec WebGPU a échoué. Vous pouvez réessayer avec WASM sans changer de moteur ni de voix.',
    'Tentar novamente com WASM': 'Réessayer avec WASM',
    'Heart — feminina (EUA)': 'Heart — féminine (États-Unis)',
    'Bella — feminina (EUA)': 'Bella — féminine (États-Unis)',
    'Michael — masculina (EUA)': 'Michael — masculine (États-Unis)',
    'Puck — masculina (EUA)': 'Puck — masculine (États-Unis)',
    'Emma — feminina (Reino Unido)': 'Emma — féminine (Royaume-Uni)',
    'George — masculina (Reino Unido)': 'George — masculine (Royaume-Uni)',
    frio: 'à froid',
    quente: 'à chaud',
    'Falha no motor de voz Kokoro.': 'Échec du moteur vocal Kokoro.',
    'Não foi possível carregar a voz Kokoro. {t}': 'Impossible de charger la voix Kokoro. {t}',
    'O Worker de voz foi encerrado.': 'Le Worker vocal a été fermé.',
    'Falha ao preparar o MP3.': 'Échec de la préparation du MP3.',
    'Não há conteúdo para gerar o áudio.': 'Aucun contenu pour générer l’audio.',
  },
  'ja-JP': {
    Material: '教材',
    Configurar: '設定',
    Estudar: '学習',
    Resultado: '結果',
    'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.':
      '文がたくさん入ったテキストを貼り付けてください。文は句読点または改行で区切られます。',
    'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.':
      '1行に1単語、または空白で区切って貼り付けてください。重複する単語は1回だけ追加されます。',
    '{n} palavra encontrada(s), sem repetições.': '見つかった単語：{n}（重複なし）',
    '{n} palavras encontrada(s), sem repetições.': '見つかった単語：{n}（重複なし）',
    '{n} frase encontrada(s), sem repetições.': '見つかった文：{n}（重複なし）',
    '{n} frases encontrada(s), sem repetições.': '見つかった文：{n}（重複なし）',
    'Nenhuma palavra encontrada.': '単語が見つかりません。',
    'Nenhuma frase encontrada.': '文が見つかりません。',
    'Tem um PDF exportado pelo app? Use':
      'このアプリで書き出した PDF がありますか？次を使ってください：',
    'Revisar arquivo': 'ファイルを復習',
    'para retomar o estudo.': '学習を再開できます。',
    'Quantidade:': '数：',
    'de {n}': '／全{n}',
    'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.':
      '各文を聞いて理解を試み、理解できたか復習したいかを記録します。',
    'Modo shadowing': 'シャドーイングモード',
    'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.':
      '文を見ずに聞きます。再生後は繰り返す、表示する、評価せずに進むことができます。',
    'Modo ditado': 'ディクテーションモード',
    'Ouça a frase, digite o que entendeu e compare com o original.':
      '文を聞いて聞き取った内容を入力し、原文と比べます。',
    'Quiz de reconhecimento': '認識クイズ',
    'Use os significados do arquivo; serão exibidas até quatro opções.':
      'ファイル内の意味を使います。選択肢は最大4つです。',
    'Para usar o quiz, adicione significados a pelo menos duas palavras.':
      'クイズを使うには、少なくとも2つの単語に意味を追加してください。',
    'Direção do quiz': 'クイズの向き',
    'voz, repetição, velocidade, pausa e ordem': '音声、繰り返し、速度、休止、順序',
    Áudio: '音声',
    Sessão: 'セッション',
    'Falar cada palavra automaticamente': '各単語を自動で読み上げる',
    'Falar cada frase automaticamente': '各文を自動で読み上げる',
    'Você também pode ouvir a qualquer momento pelo botão 🔊.': '🔊 ボタンでいつでも聞けます。',
    'Repetir a pronúncia': '発音を繰り返す',
    'Pausa entre repetições': '繰り返しの間の休止',
    'Pausa entre palavras (segundos)': '単語間の休止（秒）',
    'Pausa entre frases (segundos)': '文の間の休止（秒）',
    'Com o áudio ligado, a pausa começa depois que a pronúncia termina.':
      '音声がオンの場合、休止は読み上げ終了後に始まります。',
    'Ordem aleatória': 'ランダム順',
    'Embaralhar ajuda a memorizar sem depender da sequência.':
      'シャッフルすると順番に頼らず覚えられます。',
    Voltar: '戻る',
    'Editar texto': 'テキストを編集',
    'Iniciar estudo': '学習を開始',
    '— {n} palavras': '— 単語：{n}',
    '— {n} frases': '— 文：{n}',
    '≈ {d} para {n} palavras': '約{d}（単語：{n}）',
    '≈ {d} para {n} frases': '約{d}（文：{n}）',
    'Nenhuma palavra selecionada tem significado para o quiz.':
      '選択した単語にはクイズ用の意味がありません。',
    'Não há uma voz compatível com este idioma neste dispositivo.':
      'この端末にはこの言語に対応する音声がありません。',
    'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.':
      '再生が終わりました。声に出して繰り返すか、好きなときに文を表示してください。',
    'Áudio concluído. Revele a frase quando quiser.':
      '再生が終わりました。好きなときに文を表示してください。',
    'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.':
      '音声を再生できませんでした。文を表示するか、選択中の音声を確認してください。',
    'Não foi possível reproduzir a frase: {t}': '文を再生できませんでした：{t}',
    'Ouvir novamente {x}': 'もう一度聞く {x}',
    'Ouvir {x}': '聞く {x}',
    'O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair para guardá-lo no arquivo.':
      'このセッションの進捗はこのページ内にしかありません。保存するには、離れる前に新しい PDF を書き出してください。',
    'Preparando…': '準備中…',
    'Ouvir (Enter)': '聞く (Enter)',
    'Revelar frase': '文を表示',
    Entendi: '理解できた',
    'Preciso revisar': '復習が必要',
    'Continuar sem classificar': '評価せずに続行',
    'Ouça a frase e digite o que entendeu.': '文を聞いて、聞き取った内容を入力してください。',
    'Ouça a frase e tente compreendê-la.': '文を聞いて理解してみましょう。',
    'Sua resposta': 'あなたの回答',
    'Sua resposta:': 'あなたの回答：',
    'Original:': '原文：',
    Comparar: '比較',
    'Revelar resposta': '答えを表示',
    Anterior: '前へ',
    'Anterior (←)': '前へ (←)',
    Pausar: '一時停止',
    'Pausar (Espaço)': '一時停止 (Space)',
    Continuar: '再開',
    'Continuar (Espaço)': '再開 (Space)',
    Próximo: '次へ',
    'Próximo (→)': '次へ (→)',
    Encerrar: '終了',
    'Encerrar (Esc)': '終了 (Esc)',
    'Áudio automático': '自動音声',
    'pausar ·': '一時停止 ·',
    'navegar ·': '移動 ·',
    'ouvir ·': '聞く ·',
    encerrar: '終了',
    'Marque sua compreensão para continuar.': '続けるには理解度を選んでください。',
    Estudando: '学習中',
    Pausado: '一時停止中',
    Pronto: '準備完了',
    'Qual é o significado de {x}?': '{x} の意味は？',
    'Qual palavra corresponde a “{x}”?': '「{x}」に合う単語は？',
    'Correto!': '正解！',
    'Resposta correta: {x}': '正しい答え：{x}',
    'Digite o que você ouviu antes de comparar.': '比較する前に聞き取った内容を入力してください。',
    'Resposta revelada.': '答えを表示しました。',
    'Corretas: {a} · Ausentes: {b} · Incorretas: {m}': '正解：{a} · 不足：{b} · 誤り：{m}',
    'Estudo concluído!': '学習完了！',
    'Sessão encerrada': 'セッション終了',
    'palavras estudadas': '学習した単語',
    'frases estudadas': '学習した文',
    'Entendi:': '理解できた：',
    '· Para revisar:': '· 要復習：',
    'de estudo': '学習時間',
    'Baixe um novo PDF para guardar a próxima revisão:':
      '次回の復習日を保存するには新しい PDF をダウンロードしてください：',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus materiais entre visitas.':
      'PDF と MP3 のセット、PDF のみ、音声のみから選べます。アプリは教材を次回の訪問まで保存しません。',
    'Incluir no PDF': 'PDF に含める',
    'Para revisar ({n})': '要復習 ({n})',
    'Entendi ({n})': '理解できた ({n})',
    'Estudadas ({n})': '学習済み ({n})',
    'Todas ({n})': 'すべて ({n})',
    'Incluir seção “Minhas palavras importantes” no PDF': 'PDF に「大切な単語」欄を含める',
    'Marque palavras ou frases importantes na lista de estudo.':
      '学習リストで大切な単語や文に印を付けます。',
    'Exportar TSV para Anki': 'Anki 用 TSV を書き出す',
    'Estudar de novo': 'もう一度学習',
    'Ver palavras': '単語を表示',
    'Ver frases': '文を表示',
    'Ocultar palavras': '単語を隠す',
    'Ocultar frases': '文を隠す',
    'Novo estudo': '新しい学習',
    'Marcar como favorito': 'お気に入りに追加',
    'Remover dos favoritos': 'お気に入りから削除',
    'Marcar como favorito: {x}': 'お気に入りに追加：{x}',
    'Remover dos favoritos: {x}': 'お気に入りから削除：{x}',
    'Significado e nota': '意味とメモ',
    'Ex.: Viagem a Lisboa': '例：リスボン旅行',
    '{n} palavras · {m} frases · ≈ {d} de leitura': '単語：{n} · 文：{m} · 読了目安 {d}',
    '{n} traduções alinhadas ao texto.': 'テキストに対応した翻訳：{n}',
    'Informe exatamente {n} linhas não vazias, uma por frase do texto.':
      '空でない行をちょうど{n}行、文ごとに1行入力してください。',
    'Digite ou cole um texto antes de ouvir.': '聞く前にテキストを入力または貼り付けてください。',
    'Digite ou cole um texto primeiro.': '先にテキストを入力または貼り付けてください。',
    'Fonte:': '出典：',
    'Ouvir frase {n}: {x}': '文{n}を聞く：{x}',
    'Ouvir frase {n}, marcada para revisar: {x}': '文{n}を聞く（要復習）：{x}',
    'Ouvir tradução': '翻訳を聞く',
    '{n} frase(s) marcada(s) para destacar no PDF.': 'PDF で強調する文：{n}',
    'Estudar palavras capturadas ({n})': '保存した単語を学習 ({n})',
    'Selecione uma palavra ou expressão dentro de uma frase.':
      '1つの文の中で単語や表現を選択してください。',
    'Pronta para guardar: {x}': '保存できます：{x}',
    '{x} já foi capturada.': '{x} は保存済みです。',
    '{x} adicionada com a frase de origem.': '{x} を元の文と一緒に追加しました。',
    Dicionário: '辞書',
    'Treinar cloze': '穴埋め練習',
    'Ouvir frase': '文を聞く',
    Verificar: '確認',
    'Fechar exercício': '練習を閉じる',
    'Ainda não. Tente de novo ou revele a resposta.':
      'まだ違います。もう一度試すか、答えを表示してください。',
    'Digite uma resposta antes de verificar.': '確認する前に回答を入力してください。',
    'Resposta: {x}': '答え：{x}',
    'Frase anterior (←)': '前の文 (←)',
    'Ouvir (Espaço)': '聞く (Space)',
    'Próxima frase (→)': '次の文 (→)',
    'Parar (Esc)': '停止 (Esc)',
    'A escada usa estas velocidades sem alterar a velocidade geral.':
      '速度ステップはこれらの速度を使い、全体の速度は変えません。',
    'Marque A antes de B; o fim precisa ser igual ou posterior ao início.':
      'B より先に A を指定してください。終点は始点以降である必要があります。',
    'Início A marcado na frase {n}.': '始点 A を文{n}に設定しました。',
    'Repetindo frases {a}–{b}. Use Escape ou desative para sair.':
      '文{a}～{b}を繰り返し中。終了するには Escape を押すか無効にしてください。',
    'Selecione um trecho dentro do texto antes de ativar a repetição A–B.':
      'A–B リピートを始める前にテキスト内の範囲を選択してください。',
    'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.':
      '選択範囲を繰り返し中。終了するには Escape を押すかリピートを無効にしてください。',
    'Repetição A–B desativada.': 'A–B リピートを停止しました。',
    'Selecione uma frase válida para treinar.': '練習する有効な文を選んでください。',
    'Não há uma palavra adequada nesta frase para criar a lacuna.':
      'この文には空欄にできる単語がありません。',
    'Não foi possível ocultar a palavra selecionada nesta frase.':
      'この文で選択した単語を隠せませんでした。',
    'Não foi possível reproduzir a frase neste dispositivo.':
      'この端末では文を再生できませんでした。',
    'Ocultar texto': 'テキストを隠す',
    'Lendo…': '読み上げ中…',
    'Leitura concluída': '読み上げ完了',
    'Não foi possível reproduzir o áudio': '音声を再生できませんでした',
    'Escada · {x}': '速度ステップ · {x}',
    'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.':
      'ブラウザーで音声を再生できませんでした。この言語の音声がインストールされているか確認してください。',
    'Leitura concluída. Ao baixar um novo PDF, a próxima revisão será {d}.':
      '読み上げ完了。新しい PDF をダウンロードすると、次回の復習は {d} になります。',
    'Nenhuma palavra encontrada no texto.': 'テキストに単語が見つかりません。',
    'Nenhuma frase encontrada no texto.': 'テキストに文が見つかりません。',
    'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.':
      'アプリの PDF、テキスト選択可能な PDF、TXT/MD ファイル、JSON バックアップを開けます。テキストを選択できないスキャン PDF には対応していません。',
    'PDF, TXT, MD ou JSON · vários arquivos de uma vez':
      'PDF、TXT、MD、JSON · 複数ファイルを同時に',
    'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.':
      '書き出した PDF を開いて復習を再開するか、テキスト選択可能な PDF を開いて学習します。',
    'Arquivos abertos ({n})': '開いているファイル ({n})',
    'Limpar lista': 'リストを消去',
    'Combinar palavras · {t}': '単語をまとめる · {t}',
    'Combinar frases · {t}': '文をまとめる · {t}',
    'palavras únicas em {n} arquivos.': '重複のない単語（ファイル数：{n}）',
    'frases únicas em {n} arquivos.': '重複のない文（ファイル数：{n}）',
    'Estudar todas': 'すべて学習',
    'Exportar PDF combinado': '結合 PDF を書き出す',
    'Gerar um único PDF com {n} palavras de {m} arquivos?':
      '{m}件のファイルの単語{n}語を1つの PDF にまとめますか？',
    'Gerar um único PDF com {n} frases de {m} arquivos?':
      '{m}件のファイルの文{n}件を1つの PDF にまとめますか？',
    'Gerar PDF': 'PDF を作成',
    Confirmar: '確認',
    'Para hoje nesta visita': '今回の訪問で今日の分',
    'Fila temporária calculada somente a partir dos arquivos abertos agora.':
      '現在開いているファイルだけから作る一時的なリストです。',
    '{n} palavras · {t} · {x}': '単語：{n} · {t} · {x}',
    '{n} frases · {t} · {x}': '文：{n} · {t} · {x}',
    'formato antigo': '旧形式',
    'Gerado por uma versão anterior do app': '以前のバージョンのアプリで作成',
    'texto simples': 'プレーンテキスト',
    'Revisar fracas ({n})': '苦手を復習 ({n})',
    'Revisar vencidas ({n})': '期限分を復習 ({n})',
    'Exportar TSV': 'TSV を書き出す',
    Ver: '表示',
    'Remover {x} da lista': '{x} をリストから削除',
    'Contexto: {x}': '文脈：{x}',
    'Significado: {x}': '意味：{x}',
    'Nota: {x}': 'メモ：{x}',
    'Revisado: {a} · Revisar: {b} · Nível: {t}': '復習日：{a} · 次回：{b} · レベル：{t}',
    fraca: '苦手',
    forte: '得意',
    'Nada encontrado neste texto.': 'このテキストには何も見つかりません。',
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.':
      'MP3 は無視しました。内容と復習情報はセットの PDF に入っています。',
    '{n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.':
      '音声ファイル{n}件を無視しました。内容と復習情報はセットの PDF に入っています。',
    'Lendo {x} ({a} de {b})…': '{x} を読み込み中 ({a}/{b})…',
    'Falha ao ler {x}.': '{x} の読み込みに失敗しました。',
    'Arquivo aberto.': 'ファイルを開きました。',
    '{n} arquivos abertos.': '開いたファイル：{n}',
    Automática: '自動',
    'Automática ({x})': '自動 ({x})',
    'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.':
      'このブラウザーは音声合成に対応していません。Chrome、Edge、Safari を使ってください。',
    'Carregando vozes do dispositivo…': '端末の音声を読み込み中…',
    'Nenhuma voz de {t} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.':
      'この端末には{t}の音声がありません。別の言語のなまりになる場合があります。システムの音声設定でインストールしてください。',
    '{n} voz(es) disponível(is). ★ indica vozes mais naturais.':
      '利用可能な音声：{n}。★ はより自然な音声です。',
    'outro idioma': '別の言語',
    Amanhã: '明日',
    'Em {n} dias': '{n}日後',
    'Em {n} dias (recomendado)': '{n}日後（おすすめ）',
    'Sem data de revisão': '復習日なし',
    'Revisar amanhã': '明日復習',
    'Revisar hoje': '今日復習',
    'Revisar em {n} dias': '{n}日後に復習',
    'Revisão atrasada há 1 dia': '復習が1日遅れ',
    'Revisão atrasada há {n} dias': '復習が{n}日遅れ',
    'Modo claro': 'ライトモード',
    'Modo escuro': 'ダークモード',
    'Versão do app': 'アプリのバージョン',
    'Nova versão disponível. Recarregue a página para atualizar.':
      '新しいバージョンがあります。更新するにはページを再読み込みしてください。',
    'Isso pode acontecer logo depois de uma atualização. Clique abaixo para baixar a versão mais nova. Os PDFs baixados não são afetados.':
      '更新直後に起こることがあります。下をクリックして最新版を読み込んでください。ダウンロードした PDF には影響しません。',
    'Tem um PDF exportado pelo app? Use Revisar arquivo para retomar o estudo.':
      'このアプリで書き出した PDF は「ファイルを復習」から学習を再開できます。',
    'Abrir PDF ou arquivo para estudar/revisar': 'PDF やファイルを開いて学習・復習',
    '📂 Abrir PDF ou arquivo para estudar/revisar': '📂 PDF やファイルを開いて学習・復習',
    '📂 Abrir PDF ou arquivo para estudar/revisar →': '📂 PDF やファイルを開いて学習・復習 →',
    'PDF gerado: {x}': 'PDF を作成しました：{x}',
    'Gerando PDF…': 'PDF を作成中…',
    'Traduzindo…': '翻訳中…',
    'Não foi possível gerar o PDF. {t}': 'PDF を作成できませんでした。{t}',
    'Não foi possível gerar o PDF.': 'PDF を作成できませんでした。',
    'Não há conteúdo para exportar.': '書き出す内容がありません。',
    'Não há itens para exportar.': '書き出す項目がありません。',
    'A sessão precisa de pelo menos um item.': 'セッションには少なくとも1項目が必要です。',
    'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.':
      'このブラウザーでは自動翻訳を利用できません。PDF は翻訳なしで作成されました。',
    'Não foi possível traduzir ({t}). O PDF saiu sem a tradução.':
      '翻訳できませんでした（{t}）。PDF は翻訳なしです。',
    'erro desconhecido': '不明なエラー',
    'o tradutor do navegador ainda está baixando o pacote do idioma; tente de novo em alguns minutos':
      'ブラウザーの翻訳機能が言語パックをダウンロード中です。数分後にもう一度お試しください',
    'Tradução cancelada.': '翻訳をキャンセルしました。',
    'A biblioteca de geração de PDF não está disponível.': 'PDF 作成ライブラリを利用できません。',
    'A biblioteca de leitura de PDF não está disponível.':
      'PDF 読み込みライブラリを利用できません。',
    'Não foi possível ler {x}.': '{x} を読み込めませんでした。',
    'Não foi possível carregar {x}. Verifique sua conexão.':
      '{x} を読み込めませんでした。接続を確認してください。',
    'O arquivo não contém legendas SRT/VTT com texto e timestamps.':
      'ファイルに本文とタイムスタンプを持つ SRT/VTT 字幕がありません。',
    '"{x}" não contém texto legível.': '「{x}」に読み取れるテキストがありません。',
    '"{x}" não é um JSON válido.': '「{x}」は有効な JSON ではありません。',
    '"{x}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.':
      '「{x}」は旧バージョンの進捗バックアップで、このバージョンには対応していません。',
    '"{x}" não tem um formato reconhecido.': '「{x}」の形式を認識できません。',
    'Não foi possível abrir "{x}". O PDF pode estar corrompido.':
      '「{x}」を開けませんでした。PDF が破損している可能性があります。',
    '"{x}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).':
      '「{x}」には選択できるテキストがありません（スキャン画像の PDF かもしれません）。',
    'Formato não suportado: "{x}". Use PDF, TXT, MD, SRT, VTT ou JSON.':
      '未対応の形式です：「{x}」。PDF、TXT、MD、SRT、VTT、JSON を使ってください。',
    'Kit de estudo (PDF + MP3)': '学習セット (PDF + MP3)',
    'Exportar áudio (MP3)': '音声を書き出す (MP3)',
    '{x} · {n} trechos · ≈ {d} · MP3 ≈ {v} MB': '{x} · 区間：{n} · 約{d} · MP3 約{v} MB',
    'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome':
      'PDF をすぐにダウンロードし、続いて MP3 を保存します。ファイル名はどちらも',
    ', para ficarem juntos na pasta.': 'です。フォルダー内で並びます。',
    'Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe a geração e fecha os Workers. Textos longos podem levar alguns minutos.':
      'Kokoro のニューラル音声をブラウザー内で無料生成します。初回はモデル（約90～330 MB）をダウンロードします。「生成」を押すとダウンロードに同意したことになり、キャンセルすると生成を中止して Workers を終了します。長いテキストは数分かかることがあります。',
    'O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.':
      '利用可能なら WebGPU、それ以外は WASM を使います。WebGPU での読み込みに失敗した場合は WASM で再試行できます。',
    'A voz do MP3 fala apenas inglês; em {t} a pronúncia sairá com sotaque inglês.':
      'MP3 の音声は英語専用です。{t}では英語なまりの発音になります。',
    'Preset de prática': '練習プリセット',
    'Configuração atual': '現在の設定',
    'Leitura corrida': '通し読み',
    'Shadowing com pausa': '休止付きシャドーイング',
    'Repetição reforçada': '反復強化',
    'Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.':
      '速度、繰り返し、休止、順序を調整します。下の項目は引き続き変更できます。',
    'Voz da 1ª pessoa': '話者1の音声',
    'Voz da 2ª pessoa': '話者2の音声',
    'Velocidade:': '速度：',
    'Repetir cada frase': '各文を繰り返す',
    'Repetir cada palavra': '各単語を繰り返す',
    'Pausa entre itens': '項目間の休止',
    '{v} s (tempo para repetir)': '{v} 秒（繰り返す時間）',
    'Falar o número de cada item': '各項目の番号を読み上げる',
    '“Number 3… window” — para acompanhar o áudio na lista do PDF.':
      '“Number 3… window” — PDF の一覧と音声を対応させます。',
    'Reproduzir em ordem aleatória': 'ランダム順で再生',
    'A numeração falada continua correspondendo à posição no PDF.':
      '読み上げる番号は PDF 内の位置と一致します。',
    'Pausa de shadowing para texto corrido': '本文向けシャドーイング休止',
    'Amplia a pausa entre frases para repetir em voz alta.':
      '声に出して繰り返せるよう文の間の休止を長くします。',
    'Ouvir enquanto gera': '生成しながら聞く',
    'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.':
      '最初の区間ができ次第、再生を始めます。',
    Fechar: '閉じる',
    'Gerar kit': 'セットを生成',
    'Gerar MP3': 'MP3 を生成',
    'Preparando a voz…': '音声を準備中…',
    'Preparando a voz… {n}%': '音声を準備中… {n}%',
    'Gerando trecho {a} de {b}…': '区間を生成中 {a}/{b}…',
    'Motor selecionado: {x}. A síntese, preparação e codificação ocorrem em Workers.':
      '使用エンジン：{x}。合成、前処理、エンコードは Workers で実行します。',
    'Modelo pronto; gerando o áudio…': 'モデル準備完了。音声を生成中…',
    'Montando o arquivo MP3…': 'MP3 ファイルを作成中…',
    'Gerando o PDF e preparando a voz…': 'PDF を作成し、音声を準備中…',
    'Traduzindo para o PDF e preparando a voz…': 'PDF 用に翻訳し、音声を準備中…',
    'Desempenho desta geração (medido apenas nesta página)':
      '今回の生成性能（このページ内でのみ計測）',
    'Modelo {t}: {a} s · síntese {b} s · preparação {m} s · codificação {v} s · total {d} s.':
      'モデル（{t}）：{a} 秒 · 合成 {b} 秒 · 前処理 {m} 秒 · エンコード {v} 秒 · 合計 {d} 秒',
    'Kit de estudo pronto: PDF e MP3 baixados.':
      '学習セット完成：PDF と MP3 をダウンロードしました。',
    'Áudio MP3 gerado.': 'MP3 音声を生成しました。',
    'Não foi possível gerar o áudio.': '音声を生成できませんでした。',
    'O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar o motor ou as vozes escolhidas.':
      'WebGPU での読み込みに失敗しました。エンジンや音声を変えずに WASM で再試行できます。',
    'Tentar novamente com WASM': 'WASM で再試行',
    'Heart — feminina (EUA)': 'Heart — 女性（米国）',
    'Bella — feminina (EUA)': 'Bella — 女性（米国）',
    'Michael — masculina (EUA)': 'Michael — 男性（米国）',
    'Puck — masculina (EUA)': 'Puck — 男性（米国）',
    'Emma — feminina (Reino Unido)': 'Emma — 女性（英国）',
    'George — masculina (Reino Unido)': 'George — 男性（英国）',
    frio: '初回読み込み',
    quente: '読み込み済み',
    'Falha no motor de voz Kokoro.': 'Kokoro 音声エンジンでエラーが発生しました。',
    'Não foi possível carregar a voz Kokoro. {t}': 'Kokoro 音声を読み込めませんでした。{t}',
    'O Worker de voz foi encerrado.': '音声 Worker が終了しました。',
    'Falha ao preparar o MP3.': 'MP3 の準備に失敗しました。',
    'Não há conteúdo para gerar o áudio.': '音声を生成する内容がありません。',
  },
  'zh-CN': {
    Material: '材料',
    Configurar: '设置',
    Estudar: '学习',
    Resultado: '结果',
    'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.':
      '粘贴包含多个句子的文本。句子按标点或换行分隔。',
    'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.':
      '每行粘贴一个单词，或用空格分隔。重复的单词只添加一次。',
    '{n} palavra encontrada(s), sem repetições.': '找到单词：{n}（无重复）',
    '{n} palavras encontrada(s), sem repetições.': '找到单词：{n}（无重复）',
    '{n} frase encontrada(s), sem repetições.': '找到句子：{n}（无重复）',
    '{n} frases encontrada(s), sem repetições.': '找到句子：{n}（无重复）',
    'Nenhuma palavra encontrada.': '未找到单词。',
    'Nenhuma frase encontrada.': '未找到句子。',
    'Tem um PDF exportado pelo app? Use': '有本应用导出的 PDF 吗？请使用',
    'Revisar arquivo': '复习文件',
    'para retomar o estudo.': '继续学习。',
    'Quantidade:': '数量：',
    'de {n}': '／共 {n}',
    'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.':
      '聆听每个句子，尝试理解，并标记已听懂或需要复习。',
    'Modo shadowing': '跟读模式',
    'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.':
      '不看句子聆听；结束后可以重复、显示或不评分继续。',
    'Modo ditado': '听写模式',
    'Ouça a frase, digite o que entendeu e compare com o original.':
      '聆听句子，输入听到的内容并与原文对比。',
    'Quiz de reconhecimento': '识别测验',
    'Use os significados do arquivo; serão exibidas até quatro opções.':
      '使用文件中的释义，最多显示四个选项。',
    'Para usar o quiz, adicione significados a pelo menos duas palavras.':
      '要使用测验，请至少为两个单词添加释义。',
    'Direção do quiz': '测验方向',
    'voz, repetição, velocidade, pausa e ordem': '语音、重复、速度、停顿和顺序',
    Áudio: '音频',
    Sessão: '学习时段',
    'Falar cada palavra automaticamente': '自动朗读每个单词',
    'Falar cada frase automaticamente': '自动朗读每个句子',
    'Você também pode ouvir a qualquer momento pelo botão 🔊.': '也可以随时点击 🔊 按钮聆听。',
    'Repetir a pronúncia': '重复发音',
    'Pausa entre repetições': '重复间隔',
    'Pausa entre palavras (segundos)': '单词间隔（秒）',
    'Pausa entre frases (segundos)': '句子间隔（秒）',
    'Com o áudio ligado, a pausa começa depois que a pronúncia termina.':
      '开启音频时，停顿在朗读结束后开始。',
    'Ordem aleatória': '随机顺序',
    'Embaralhar ajuda a memorizar sem depender da sequência.': '打乱顺序有助于不依赖次序记忆。',
    Voltar: '返回',
    'Editar texto': '编辑文本',
    'Iniciar estudo': '开始学习',
    '— {n} palavras': '— 单词：{n}',
    '— {n} frases': '— 句子：{n}',
    '≈ {d} para {n} palavras': '约 {d}（单词：{n}）',
    '≈ {d} para {n} frases': '约 {d}（句子：{n}）',
    'Nenhuma palavra selecionada tem significado para o quiz.': '所选单词均没有可用于测验的释义。',
    'Não há uma voz compatível com este idioma neste dispositivo.': '此设备没有支持该语言的语音。',
    'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.':
      '音频已播放完毕。可大声跟读，或随时显示句子。',
    'Áudio concluído. Revele a frase quando quiser.': '音频已播放完毕。可随时显示句子。',
    'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.':
      '无法播放音频。可以显示句子或检查所选语音。',
    'Não foi possível reproduzir a frase: {t}': '无法播放句子：{t}',
    'Ouvir novamente {x}': '再听一次 {x}',
    'Ouvir {x}': '聆听 {x}',
    'O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair para guardá-lo no arquivo.':
      '本次学习进度仅存在于此页面。离开前请导出新的 PDF 以保存到文件中。',
    'Preparando…': '准备中…',
    'Ouvir (Enter)': '聆听 (Enter)',
    'Revelar frase': '显示句子',
    Entendi: '听懂了',
    'Preciso revisar': '需要复习',
    'Continuar sem classificar': '不评分继续',
    'Ouça a frase e digite o que entendeu.': '聆听句子并输入听到的内容。',
    'Ouça a frase e tente compreendê-la.': '聆听句子并尝试理解。',
    'Sua resposta': '你的答案',
    'Sua resposta:': '你的答案：',
    'Original:': '原文：',
    Comparar: '对比',
    'Revelar resposta': '显示答案',
    Anterior: '上一个',
    'Anterior (←)': '上一个 (←)',
    Pausar: '暂停',
    'Pausar (Espaço)': '暂停（空格）',
    Continuar: '继续',
    'Continuar (Espaço)': '继续（空格）',
    Próximo: '下一个',
    'Próximo (→)': '下一个 (→)',
    Encerrar: '结束',
    'Encerrar (Esc)': '结束 (Esc)',
    'Áudio automático': '自动播放',
    'pausar ·': '暂停 ·',
    'navegar ·': '切换 ·',
    'ouvir ·': '聆听 ·',
    encerrar: '结束',
    'Marque sua compreensão para continuar.': '请标记理解程度后继续。',
    Estudando: '学习中',
    Pausado: '已暂停',
    Pronto: '就绪',
    'Qual é o significado de {x}?': '{x} 是什么意思？',
    'Qual palavra corresponde a “{x}”?': '哪个单词对应“{x}”？',
    'Correto!': '正确！',
    'Resposta correta: {x}': '正确答案：{x}',
    'Digite o que você ouviu antes de comparar.': '对比前请先输入听到的内容。',
    'Resposta revelada.': '已显示答案。',
    'Corretas: {a} · Ausentes: {b} · Incorretas: {m}': '正确：{a} · 缺失：{b} · 错误：{m}',
    'Estudo concluído!': '学习完成！',
    'Sessão encerrada': '学习已结束',
    'palavras estudadas': '已学单词',
    'frases estudadas': '已学句子',
    'Entendi:': '已听懂：',
    '· Para revisar:': '· 待复习：',
    'de estudo': '学习时长',
    'Baixe um novo PDF para guardar a próxima revisão:': '下载新的 PDF 以保存下次复习日期：',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus materiais entre visitas.':
      '可选择 PDF + MP3 套件、仅 PDF 或仅音频。应用不会在两次访问之间保存材料。',
    'Incluir no PDF': '包含在 PDF 中',
    'Para revisar ({n})': '待复习 ({n})',
    'Entendi ({n})': '已听懂 ({n})',
    'Estudadas ({n})': '已学 ({n})',
    'Todas ({n})': '全部 ({n})',
    'Incluir seção “Minhas palavras importantes” no PDF': '在 PDF 中加入“我的重点词”部分',
    'Marque palavras ou frases importantes na lista de estudo.':
      '在学习列表中标记重要的单词或句子。',
    'Exportar TSV para Anki': '导出 Anki 用 TSV',
    'Estudar de novo': '再学一次',
    'Ver palavras': '查看单词',
    'Ver frases': '查看句子',
    'Ocultar palavras': '隐藏单词',
    'Ocultar frases': '隐藏句子',
    'Novo estudo': '新的学习',
    'Marcar como favorito': '标记为收藏',
    'Remover dos favoritos': '取消收藏',
    'Marcar como favorito: {x}': '标记为收藏：{x}',
    'Remover dos favoritos: {x}': '取消收藏：{x}',
    'Significado e nota': '释义和备注',
    'Ex.: Viagem a Lisboa': '例如：里斯本之旅',
    '{n} palavras · {m} frases · ≈ {d} de leitura': '单词：{n} · 句子：{m} · 阅读约 {d}',
    '{n} traduções alinhadas ao texto.': '与原文对齐的翻译：{n}',
    'Informe exatamente {n} linhas não vazias, uma por frase do texto.':
      '请输入正好 {n} 行非空内容，每句一行。',
    'Digite ou cole um texto antes de ouvir.': '聆听前请先输入或粘贴文本。',
    'Digite ou cole um texto primeiro.': '请先输入或粘贴文本。',
    'Fonte:': '来源：',
    'Ouvir frase {n}: {x}': '聆听第 {n} 句：{x}',
    'Ouvir frase {n}, marcada para revisar: {x}': '聆听第 {n} 句（已标记复习）：{x}',
    'Ouvir tradução': '聆听翻译',
    '{n} frase(s) marcada(s) para destacar no PDF.': 'PDF 中要高亮的句子：{n}',
    'Estudar palavras capturadas ({n})': '学习已保存的单词 ({n})',
    'Selecione uma palavra ou expressão dentro de uma frase.': '请在一个句子内选择单词或短语。',
    'Pronta para guardar: {x}': '可以保存：{x}',
    '{x} já foi capturada.': '{x} 已保存过。',
    '{x} adicionada com a frase de origem.': '已添加 {x} 及其原句。',
    Dicionário: '词典',
    'Treinar cloze': '填空练习',
    'Ouvir frase': '聆听句子',
    Verificar: '检查',
    'Fechar exercício': '关闭练习',
    'Ainda não. Tente de novo ou revele a resposta.': '还不对。请重试或显示答案。',
    'Digite uma resposta antes de verificar.': '检查前请先输入答案。',
    'Resposta: {x}': '答案：{x}',
    'Frase anterior (←)': '上一句 (←)',
    'Ouvir (Espaço)': '聆听（空格）',
    'Próxima frase (→)': '下一句 (→)',
    'Parar (Esc)': '停止 (Esc)',
    'A escada usa estas velocidades sem alterar a velocidade geral.':
      '速度阶梯使用这些速度，不改变整体语速。',
    'Marque A antes de B; o fim precisa ser igual ou posterior ao início.':
      '请先标记 A 再标记 B；终点不能早于起点。',
    'Início A marcado na frase {n}.': 'A 起点已标记在第 {n} 句。',
    'Repetindo frases {a}–{b}. Use Escape ou desative para sair.':
      '正在重复第 {a}–{b} 句。按 Escape 或关闭即可退出。',
    'Selecione um trecho dentro do texto antes de ativar a repetição A–B.':
      '启用 A–B 重复前请先在文本中选择片段。',
    'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.':
      '正在重复所选片段。按 Escape 或关闭重复即可退出。',
    'Repetição A–B desativada.': 'A–B 重复已关闭。',
    'Selecione uma frase válida para treinar.': '请选择一个有效的句子进行练习。',
    'Não há uma palavra adequada nesta frase para criar a lacuna.': '该句中没有适合挖空的单词。',
    'Não foi possível ocultar a palavra selecionada nesta frase.': '无法在该句中隐藏所选单词。',
    'Não foi possível reproduzir a frase neste dispositivo.': '无法在此设备上播放句子。',
    'Ocultar texto': '隐藏文本',
    'Lendo…': '朗读中…',
    'Leitura concluída': '朗读完成',
    'Não foi possível reproduzir o áudio': '无法播放音频',
    'Escada · {x}': '速度阶梯 · {x}',
    'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.':
      '浏览器无法播放语音。请检查是否已安装该语言的语音。',
    'Leitura concluída. Ao baixar um novo PDF, a próxima revisão será {d}.':
      '朗读完成。下载新的 PDF 后，下次复习日期为 {d}。',
    'Nenhuma palavra encontrada no texto.': '文本中未找到单词。',
    'Nenhuma frase encontrada no texto.': '文本中未找到句子。',
    'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.':
      '可打开本应用的 PDF、其他可选取文字的 PDF、TXT/MD 文件或 JSON 备份。不支持无法选取文字的扫描版 PDF。',
    'PDF, TXT, MD ou JSON · vários arquivos de uma vez':
      'PDF、TXT、MD 或 JSON · 可一次选择多个文件',
    'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.':
      '打开导出的 PDF 以继续复习，或打开可选取文字的 PDF 学习其内容。',
    'Arquivos abertos ({n})': '已打开的文件 ({n})',
    'Limpar lista': '清空列表',
    'Combinar palavras · {t}': '合并单词 · {t}',
    'Combinar frases · {t}': '合并句子 · {t}',
    'palavras únicas em {n} arquivos.': '个不重复单词（文件数：{n}）',
    'frases únicas em {n} arquivos.': '个不重复句子（文件数：{n}）',
    'Estudar todas': '全部学习',
    'Exportar PDF combinado': '导出合并 PDF',
    'Gerar um único PDF com {n} palavras de {m} arquivos?':
      '将 {m} 个文件中的 {n} 个单词生成一个 PDF？',
    'Gerar um único PDF com {n} frases de {m} arquivos?':
      '将 {m} 个文件中的 {n} 个句子生成一个 PDF？',
    'Gerar PDF': '生成 PDF',
    Confirmar: '确认',
    'Para hoje nesta visita': '本次访问的今日任务',
    'Fila temporária calculada somente a partir dos arquivos abertos agora.':
      '仅根据当前打开的文件生成的临时队列。',
    '{n} palavras · {t} · {x}': '单词：{n} · {t} · {x}',
    '{n} frases · {t} · {x}': '句子：{n} · {t} · {x}',
    'formato antigo': '旧格式',
    'Gerado por uma versão anterior do app': '由应用的旧版本生成',
    'texto simples': '纯文本',
    'Revisar fracas ({n})': '复习薄弱项 ({n})',
    'Revisar vencidas ({n})': '复习到期项 ({n})',
    'Exportar TSV': '导出 TSV',
    Ver: '查看',
    'Remover {x} da lista': '从列表中移除 {x}',
    'Contexto: {x}': '语境：{x}',
    'Significado: {x}': '释义：{x}',
    'Nota: {x}': '备注：{x}',
    'Revisado: {a} · Revisar: {b} · Nível: {t}': '已复习：{a} · 待复习：{b} · 水平：{t}',
    fraca: '薄弱',
    forte: '熟练',
    'Nada encontrado neste texto.': '此文本中未找到内容。',
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.':
      '已忽略 MP3：套件中的 PDF 已包含内容和复习信息。',
    '{n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.':
      '已忽略 {n} 个音频文件：套件中的 PDF 已包含内容和复习信息。',
    'Lendo {x} ({a} de {b})…': '正在读取 {x}（{a}/{b}）…',
    'Falha ao ler {x}.': '读取 {x} 失败。',
    'Arquivo aberto.': '文件已打开。',
    '{n} arquivos abertos.': '已打开文件：{n}',
    Automática: '自动',
    'Automática ({x})': '自动 ({x})',
    'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.':
      '此浏览器不支持语音合成。请使用 Chrome、Edge 或 Safari。',
    'Carregando vozes do dispositivo…': '正在加载设备语音…',
    'Nenhuma voz de {t} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.':
      '此设备未安装{t}语音。发音可能带有其他语言口音。请在系统语音设置中安装。',
    '{n} voz(es) disponível(is). ★ indica vozes mais naturais.':
      '可用语音：{n}。★ 表示更自然的语音。',
    'outro idioma': '其他语言',
    Amanhã: '明天',
    'Em {n} dias': '{n} 天后',
    'Em {n} dias (recomendado)': '{n} 天后（推荐）',
    'Sem data de revisão': '无复习日期',
    'Revisar amanhã': '明天复习',
    'Revisar hoje': '今天复习',
    'Revisar em {n} dias': '{n} 天后复习',
    'Revisão atrasada há 1 dia': '复习已逾期 1 天',
    'Revisão atrasada há {n} dias': '复习已逾期 {n} 天',
    'Modo claro': '浅色模式',
    'Modo escuro': '深色模式',
    'Versão do app': '应用版本',
    'Nova versão disponível. Recarregue a página para atualizar.': '有新版本。请刷新页面以更新。',
    'Isso pode acontecer logo depois de uma atualização. Clique abaixo para baixar a versão mais nova. Os PDFs baixados não são afetados.':
      '更新后可能会出现此情况。点击下方加载最新版本。已下载的 PDF 不受影响。',
    'Tem um PDF exportado pelo app? Use Revisar arquivo para retomar o estudo.':
      '有本应用导出的 PDF？使用“复习文件”继续学习。',
    'Abrir PDF ou arquivo para estudar/revisar': '打开 PDF 或文件进行学习/复习',
    '📂 Abrir PDF ou arquivo para estudar/revisar': '📂 打开 PDF 或文件进行学习/复习',
    '📂 Abrir PDF ou arquivo para estudar/revisar →': '📂 打开 PDF 或文件进行学习/复习 →',
    'PDF gerado: {x}': '已生成 PDF：{x}',
    'Gerando PDF…': '正在生成 PDF…',
    'Traduzindo…': '翻译中…',
    'Não foi possível gerar o PDF. {t}': '无法生成 PDF。{t}',
    'Não foi possível gerar o PDF.': '无法生成 PDF。',
    'Não há conteúdo para exportar.': '没有可导出的内容。',
    'Não há itens para exportar.': '没有可导出的项目。',
    'A sessão precisa de pelo menos um item.': '学习时段至少需要一个项目。',
    'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.':
      '此浏览器不支持自动翻译。PDF 已在无翻译的情况下生成。',
    'Não foi possível traduzir ({t}). O PDF saiu sem a tradução.':
      '无法翻译（{t}）。PDF 未包含翻译。',
    'erro desconhecido': '未知错误',
    'o tradutor do navegador ainda está baixando o pacote do idioma; tente de novo em alguns minutos':
      '浏览器翻译器仍在下载语言包，请几分钟后重试',
    'Tradução cancelada.': '翻译已取消。',
    'A biblioteca de geração de PDF não está disponível.': 'PDF 生成库不可用。',
    'A biblioteca de leitura de PDF não está disponível.': 'PDF 读取库不可用。',
    'Não foi possível ler {x}.': '无法读取 {x}。',
    'Não foi possível carregar {x}. Verifique sua conexão.': '无法加载 {x}。请检查网络连接。',
    'O arquivo não contém legendas SRT/VTT com texto e timestamps.':
      '文件不包含带文字和时间戳的 SRT/VTT 字幕。',
    '"{x}" não contém texto legível.': '“{x}”不包含可读文本。',
    '"{x}" não é um JSON válido.': '“{x}”不是有效的 JSON。',
    '"{x}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.':
      '“{x}”是旧版本的进度备份，与当前版本不兼容。',
    '"{x}" não tem um formato reconhecido.': '无法识别“{x}”的格式。',
    'Não foi possível abrir "{x}". O PDF pode estar corrompido.': '无法打开“{x}”。PDF 可能已损坏。',
    '"{x}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).':
      '“{x}”没有可选取的文字（可能是扫描或图片版 PDF）。',
    'Formato não suportado: "{x}". Use PDF, TXT, MD, SRT, VTT ou JSON.':
      '不支持的格式：“{x}”。请使用 PDF、TXT、MD、SRT、VTT 或 JSON。',
    'Kit de estudo (PDF + MP3)': '学习套件 (PDF + MP3)',
    'Exportar áudio (MP3)': '导出音频 (MP3)',
    '{x} · {n} trechos · ≈ {d} · MP3 ≈ {v} MB': '{x} · 片段：{n} · 约 {d} · MP3 约 {v} MB',
    'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome':
      '立即下载 PDF，随后下载 MP3，两者名称均为',
    ', para ficarem juntos na pasta.': '，便于在文件夹中放在一起。',
    'Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe a geração e fecha os Workers. Textos longos podem levar alguns minutos.':
      'Kokoro 神经语音，在浏览器中免费生成。首次使用需下载约 90–330 MB 的模型。点击生成即确认下载；取消将停止生成并关闭 Workers。长文本可能需要几分钟。',
    'O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.':
      '应用优先使用 WebGPU，否则使用 WASM。若 WebGPU 加载失败，可改用 WASM 重试。',
    'A voz do MP3 fala apenas inglês; em {t} a pronúncia sairá com sotaque inglês.':
      'MP3 语音仅支持英语；{t}内容会带英语口音。',
    'Preset de prática': '练习预设',
    'Configuração atual': '当前设置',
    'Leitura corrida': '连续朗读',
    'Shadowing com pausa': '带停顿的跟读',
    'Repetição reforçada': '强化重复',
    'Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.':
      '调整速度、重复、停顿和顺序。下方控件仍可修改。',
    'Voz da 1ª pessoa': '第一位说话人语音',
    'Voz da 2ª pessoa': '第二位说话人语音',
    'Velocidade:': '速度：',
    'Repetir cada frase': '重复每个句子',
    'Repetir cada palavra': '重复每个单词',
    'Pausa entre itens': '项目间隔',
    '{v} s (tempo para repetir)': '{v} 秒（跟读时间）',
    'Falar o número de cada item': '朗读每项编号',
    '“Number 3… window” — para acompanhar o áudio na lista do PDF.':
      '“Number 3… window”——便于对照 PDF 列表收听。',
    'Reproduzir em ordem aleatória': '随机顺序播放',
    'A numeração falada continua correspondendo à posição no PDF.':
      '朗读的编号仍对应 PDF 中的位置。',
    'Pausa de shadowing para texto corrido': '连续文本的跟读停顿',
    'Amplia a pausa entre frases para repetir em voz alta.': '延长句间停顿，便于大声跟读。',
    'Ouvir enquanto gera': '生成时试听',
    'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.':
      '首批片段就绪后立即开始播放。',
    Fechar: '关闭',
    'Gerar kit': '生成套件',
    'Gerar MP3': '生成 MP3',
    'Preparando a voz…': '正在准备语音…',
    'Preparando a voz… {n}%': '正在准备语音… {n}%',
    'Gerando trecho {a} de {b}…': '正在生成片段 {a}/{b}…',
    'Motor selecionado: {x}. A síntese, preparação e codificação ocorrem em Workers.':
      '所选引擎：{x}。合成、处理和编码在 Workers 中进行。',
    'Modelo pronto; gerando o áudio…': '模型就绪，正在生成音频…',
    'Montando o arquivo MP3…': '正在合成 MP3 文件…',
    'Gerando o PDF e preparando a voz…': '正在生成 PDF 并准备语音…',
    'Traduzindo para o PDF e preparando a voz…': '正在为 PDF 翻译并准备语音…',
    'Desempenho desta geração (medido apenas nesta página)': '本次生成性能（仅在此页面测量）',
    'Modelo {t}: {a} s · síntese {b} s · preparação {m} s · codificação {v} s · total {d} s.':
      '模型（{t}）：{a} 秒 · 合成 {b} 秒 · 处理 {m} 秒 · 编码 {v} 秒 · 总计 {d} 秒',
    'Kit de estudo pronto: PDF e MP3 baixados.': '学习套件已就绪：PDF 和 MP3 已下载。',
    'Áudio MP3 gerado.': 'MP3 音频已生成。',
    'Não foi possível gerar o áudio.': '无法生成音频。',
    'O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar o motor ou as vozes escolhidas.':
      'WebGPU 加载失败。可改用 WASM 重试，引擎和所选语音不变。',
    'Tentar novamente com WASM': '使用 WASM 重试',
    'Heart — feminina (EUA)': 'Heart — 女声（美国）',
    'Bella — feminina (EUA)': 'Bella — 女声（美国）',
    'Michael — masculina (EUA)': 'Michael — 男声（美国）',
    'Puck — masculina (EUA)': 'Puck — 男声（美国）',
    'Emma — feminina (Reino Unido)': 'Emma — 女声（英国）',
    'George — masculina (Reino Unido)': 'George — 男声（英国）',
    frio: '冷启动',
    quente: '热启动',
    'Falha no motor de voz Kokoro.': 'Kokoro 语音引擎出错。',
    'Não foi possível carregar a voz Kokoro. {t}': '无法加载 Kokoro 语音。{t}',
    'O Worker de voz foi encerrado.': '语音 Worker 已关闭。',
    'Falha ao preparar o MP3.': '准备 MP3 失败。',
    'Não há conteúdo para gerar o áudio.': '没有可生成音频的内容。',
  },
  'ru-RU': {
    Material: 'Материал',
    Configurar: 'Настройка',
    Estudar: 'Учить',
    Resultado: 'Результат',
    'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.':
      'Вставьте текст с предложениями. Они разделяются по знакам препинания или переносам строк.',
    'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.':
      'Вставляйте по слову в строке или разделяйте пробелами. Повторы добавляются один раз.',
    '{n} palavra encontrada(s), sem repetições.': 'Найдено слов: {n}, без повторов.',
    '{n} palavras encontrada(s), sem repetições.': 'Найдено слов: {n}, без повторов.',
    '{n} frase encontrada(s), sem repetições.': 'Найдено предложений: {n}, без повторов.',
    '{n} frases encontrada(s), sem repetições.': 'Найдено предложений: {n}, без повторов.',
    'Nenhuma palavra encontrada.': 'Слова не найдены.',
    'Nenhuma frase encontrada.': 'Предложения не найдены.',
    'Tem um PDF exportado pelo app? Use': 'Есть PDF, экспортированный приложением? Откройте раздел',
    'Revisar arquivo': 'Повторить файл',
    'para retomar o estudo.': 'чтобы продолжить занятия.',
    'Quantidade:': 'Количество:',
    'de {n}': 'из {n}',
    'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.':
      'Слушайте каждое предложение, постарайтесь понять и отметьте, поняли ли вы или хотите повторить.',
    'Modo shadowing': 'Режим shadowing',
    'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.':
      'Слушайте, не видя предложения; затем можно повторить, показать его или продолжить без оценки.',
    'Modo ditado': 'Режим диктанта',
    'Ouça a frase, digite o que entendeu e compare com o original.':
      'Прослушайте предложение, напишите услышанное и сравните с оригиналом.',
    'Quiz de reconhecimento': 'Тест на узнавание',
    'Use os significados do arquivo; serão exibidas até quatro opções.':
      'Используются значения из файла; показывается до четырёх вариантов.',
    'Para usar o quiz, adicione significados a pelo menos duas palavras.':
      'Для теста добавьте значения минимум к двум словам.',
    'Direção do quiz': 'Направление теста',
    'voz, repetição, velocidade, pausa e ordem': 'голос, повторы, скорость, пауза и порядок',
    Áudio: 'Аудио',
    Sessão: 'Занятие',
    'Falar cada palavra automaticamente': 'Озвучивать каждое слово автоматически',
    'Falar cada frase automaticamente': 'Озвучивать каждое предложение автоматически',
    'Você também pode ouvir a qualquer momento pelo botão 🔊.':
      'Можно также слушать в любой момент кнопкой 🔊.',
    'Repetir a pronúncia': 'Повторять произношение',
    'Pausa entre repetições': 'Пауза между повторами',
    'Pausa entre palavras (segundos)': 'Пауза между словами (секунды)',
    'Pausa entre frases (segundos)': 'Пауза между предложениями (секунды)',
    'Com o áudio ligado, a pausa começa depois que a pronúncia termina.':
      'При включённом звуке пауза начинается после окончания произношения.',
    'Ordem aleatória': 'Случайный порядок',
    'Embaralhar ajuda a memorizar sem depender da sequência.':
      'Перемешивание помогает запоминать без опоры на порядок.',
    Voltar: 'Назад',
    'Editar texto': 'Изменить текст',
    'Iniciar estudo': 'Начать занятие',
    '— {n} palavras': '— слов: {n}',
    '— {n} frases': '— предложений: {n}',
    '≈ {d} para {n} palavras': '≈ {d}, слов: {n}',
    '≈ {d} para {n} frases': '≈ {d}, предложений: {n}',
    'Nenhuma palavra selecionada tem significado para o quiz.':
      'Ни у одного выбранного слова нет значения для теста.',
    'Não há uma voz compatível com este idioma neste dispositivo.':
      'На этом устройстве нет голоса для этого языка.',
    'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.':
      'Аудио закончено. Повторите вслух или откройте предложение, когда захотите.',
    'Áudio concluído. Revele a frase quando quiser.':
      'Аудио закончено. Откройте предложение, когда захотите.',
    'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.':
      'Не удалось воспроизвести аудио. Можно открыть предложение или проверить выбранный голос.',
    'Não foi possível reproduzir a frase: {t}': 'Не удалось воспроизвести предложение: {t}',
    'Ouvir novamente {x}': 'Прослушать ещё раз {x}',
    'Ouvir {x}': 'Слушать {x}',
    'O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair para guardá-lo no arquivo.':
      'Прогресс занятия существует только на этой странице. Экспортируйте новый PDF перед уходом, чтобы сохранить его.',
    'Preparando…': 'Подготовка…',
    'Ouvir (Enter)': 'Слушать (Enter)',
    'Revelar frase': 'Показать предложение',
    Entendi: 'Понятно',
    'Preciso revisar': 'Нужно повторить',
    'Continuar sem classificar': 'Продолжить без оценки',
    'Ouça a frase e digite o que entendeu.': 'Прослушайте предложение и напишите, что поняли.',
    'Ouça a frase e tente compreendê-la.': 'Прослушайте предложение и постарайтесь понять его.',
    'Sua resposta': 'Ваш ответ',
    'Sua resposta:': 'Ваш ответ:',
    'Original:': 'Оригинал:',
    Comparar: 'Сравнить',
    'Revelar resposta': 'Показать ответ',
    Anterior: 'Назад',
    'Anterior (←)': 'Назад (←)',
    Pausar: 'Пауза',
    'Pausar (Espaço)': 'Пауза (пробел)',
    Continuar: 'Продолжить',
    'Continuar (Espaço)': 'Продолжить (пробел)',
    Próximo: 'Далее',
    'Próximo (→)': 'Далее (→)',
    Encerrar: 'Завершить',
    'Encerrar (Esc)': 'Завершить (Esc)',
    'Áudio automático': 'Автоозвучивание',
    'pausar ·': 'пауза ·',
    'navegar ·': 'переход ·',
    'ouvir ·': 'слушать ·',
    encerrar: 'завершить',
    'Marque sua compreensão para continuar.': 'Отметьте, насколько поняли, чтобы продолжить.',
    Estudando: 'Идёт занятие',
    Pausado: 'На паузе',
    Pronto: 'Готово',
    'Qual é o significado de {x}?': 'Что означает {x}?',
    'Qual palavra corresponde a “{x}”?': 'Какое слово соответствует «{x}»?',
    'Correto!': 'Верно!',
    'Resposta correta: {x}': 'Правильный ответ: {x}',
    'Digite o que você ouviu antes de comparar.': 'Напишите услышанное перед сравнением.',
    'Resposta revelada.': 'Ответ показан.',
    'Corretas: {a} · Ausentes: {b} · Incorretas: {m}': 'Верно: {a} · Пропущено: {b} · Ошибок: {m}',
    'Estudo concluído!': 'Занятие завершено!',
    'Sessão encerrada': 'Занятие остановлено',
    'palavras estudadas': 'изучено слов',
    'frases estudadas': 'изучено предложений',
    'Entendi:': 'Понятно:',
    '· Para revisar:': '· Повторить:',
    'de estudo': 'занятий',
    'Baixe um novo PDF para guardar a próxima revisão:':
      'Скачайте новый PDF, чтобы сохранить дату повторения:',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus materiais entre visitas.':
      'Выберите комплект PDF + MP3, только PDF или только аудио. Приложение не хранит материалы между посещениями.',
    'Incluir no PDF': 'Включить в PDF',
    'Para revisar ({n})': 'Повторить ({n})',
    'Entendi ({n})': 'Понятно ({n})',
    'Estudadas ({n})': 'Изученные ({n})',
    'Todas ({n})': 'Все ({n})',
    'Incluir seção “Minhas palavras importantes” no PDF':
      'Добавить в PDF раздел «Мои важные слова»',
    'Marque palavras ou frases importantes na lista de estudo.':
      'Отметьте важные слова или предложения в списке.',
    'Exportar TSV para Anki': 'Экспорт TSV для Anki',
    'Estudar de novo': 'Повторить занятие',
    'Ver palavras': 'Показать слова',
    'Ver frases': 'Показать предложения',
    'Ocultar palavras': 'Скрыть слова',
    'Ocultar frases': 'Скрыть предложения',
    'Novo estudo': 'Новое занятие',
    'Marcar como favorito': 'Добавить в избранное',
    'Remover dos favoritos': 'Убрать из избранного',
    'Marcar como favorito: {x}': 'Добавить в избранное: {x}',
    'Remover dos favoritos: {x}': 'Убрать из избранного: {x}',
    'Significado e nota': 'Значение и заметка',
    'Ex.: Viagem a Lisboa': 'Напр.: Поездка в Лиссабон',
    '{n} palavras · {m} frases · ≈ {d} de leitura': 'Слов: {n} · Предложений: {m} · чтение ≈ {d}',
    '{n} traduções alinhadas ao texto.': 'Переводов, выровненных с текстом: {n}.',
    'Informe exatamente {n} linhas não vazias, uma por frase do texto.':
      'Нужно ровно {n} непустых строк, по одной на предложение.',
    'Digite ou cole um texto antes de ouvir.': 'Введите или вставьте текст перед прослушиванием.',
    'Digite ou cole um texto primeiro.': 'Сначала введите или вставьте текст.',
    'Fonte:': 'Источник:',
    'Ouvir frase {n}: {x}': 'Слушать предложение {n}: {x}',
    'Ouvir frase {n}, marcada para revisar: {x}':
      'Слушать предложение {n}, отмечено для повторения: {x}',
    'Ouvir tradução': 'Прослушать перевод',
    '{n} frase(s) marcada(s) para destacar no PDF.':
      'Отмечено предложений для выделения в PDF: {n}.',
    'Estudar palavras capturadas ({n})': 'Учить сохранённые слова ({n})',
    'Selecione uma palavra ou expressão dentro de uma frase.':
      'Выделите слово или выражение внутри одного предложения.',
    'Pronta para guardar: {x}': 'Готово к сохранению: {x}',
    '{x} já foi capturada.': '{x}: уже сохранено.',
    '{x} adicionada com a frase de origem.': '{x}: добавлено вместе с исходным предложением.',
    Dicionário: 'Словарь',
    'Treinar cloze': 'Упражнение с пропуском',
    'Ouvir frase': 'Прослушать предложение',
    Verificar: 'Проверить',
    'Fechar exercício': 'Закрыть упражнение',
    'Ainda não. Tente de novo ou revele a resposta.':
      'Пока нет. Попробуйте ещё раз или откройте ответ.',
    'Digite uma resposta antes de verificar.': 'Введите ответ перед проверкой.',
    'Resposta: {x}': 'Ответ: {x}',
    'Frase anterior (←)': 'Предыдущее предложение (←)',
    'Ouvir (Espaço)': 'Слушать (пробел)',
    'Próxima frase (→)': 'Следующее предложение (→)',
    'Parar (Esc)': 'Стоп (Esc)',
    'A escada usa estas velocidades sem alterar a velocidade geral.':
      'Лестница использует эти скорости, не меняя общую.',
    'Marque A antes de B; o fim precisa ser igual ou posterior ao início.':
      'Сначала отметьте A, затем B; конец не должен быть раньше начала.',
    'Início A marcado na frase {n}.': 'Начало A отмечено на предложении {n}.',
    'Repetindo frases {a}–{b}. Use Escape ou desative para sair.':
      'Повторяются предложения {a}–{b}. Нажмите Escape или отключите, чтобы выйти.',
    'Selecione um trecho dentro do texto antes de ativar a repetição A–B.':
      'Выделите фрагмент текста перед включением повтора A–B.',
    'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.':
      'Повторяется выделенный фрагмент. Нажмите Escape или отключите повтор.',
    'Repetição A–B desativada.': 'Повтор A–B отключён.',
    'Selecione uma frase válida para treinar.': 'Выберите подходящее предложение для упражнения.',
    'Não há uma palavra adequada nesta frase para criar a lacuna.':
      'В этом предложении нет подходящего слова для пропуска.',
    'Não foi possível ocultar a palavra selecionada nesta frase.':
      'Не удалось скрыть выбранное слово в предложении.',
    'Não foi possível reproduzir a frase neste dispositivo.':
      'Не удалось воспроизвести предложение на этом устройстве.',
    'Ocultar texto': 'Скрыть текст',
    'Lendo…': 'Чтение…',
    'Leitura concluída': 'Чтение завершено',
    'Não foi possível reproduzir o áudio': 'Не удалось воспроизвести аудио',
    'Escada · {x}': 'Лестница · {x}',
    'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.':
      'Браузер не смог воспроизвести голос. Проверьте, установлены ли голоса для этого языка.',
    'Leitura concluída. Ao baixar um novo PDF, a próxima revisão será {d}.':
      'Чтение завершено. В новом PDF следующее повторение будет {d}.',
    'Nenhuma palavra encontrada no texto.': 'В тексте не найдено слов.',
    'Nenhuma frase encontrada no texto.': 'В тексте не найдено предложений.',
    'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.':
      'Открывайте PDF приложения или другие PDF с выделяемым текстом, файлы TXT/MD и копии JSON. Сканы без выделяемого текста не поддерживаются.',
    'PDF, TXT, MD ou JSON · vários arquivos de uma vez':
      'PDF, TXT, MD или JSON · можно несколько файлов',
    'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.':
      'Откройте экспортированный PDF, чтобы продолжить повторение, или PDF с выделяемым текстом для изучения.',
    'Arquivos abertos ({n})': 'Открытые файлы ({n})',
    'Limpar lista': 'Очистить список',
    'Combinar palavras · {t}': 'Объединить слова · {t}',
    'Combinar frases · {t}': 'Объединить предложения · {t}',
    'palavras únicas em {n} arquivos.': 'уникальных слов (файлов: {n}).',
    'frases únicas em {n} arquivos.': 'уникальных предложений (файлов: {n}).',
    'Estudar todas': 'Учить всё',
    'Exportar PDF combinado': 'Экспорт объединённого PDF',
    'Gerar um único PDF com {n} palavras de {m} arquivos?':
      'Создать один PDF: слов — {n}, файлов — {m}?',
    'Gerar um único PDF com {n} frases de {m} arquivos?':
      'Создать один PDF: предложений — {n}, файлов — {m}?',
    'Gerar PDF': 'Создать PDF',
    Confirmar: 'Подтвердить',
    'Para hoje nesta visita': 'На сегодня в этом посещении',
    'Fila temporária calculada somente a partir dos arquivos abertos agora.':
      'Временная очередь только из открытых сейчас файлов.',
    '{n} palavras · {t} · {x}': 'Слов: {n} · {t} · {x}',
    '{n} frases · {t} · {x}': 'Предложений: {n} · {t} · {x}',
    'formato antigo': 'старый формат',
    'Gerado por uma versão anterior do app': 'Создано предыдущей версией приложения',
    'texto simples': 'простой текст',
    'Revisar fracas ({n})': 'Повторить слабые ({n})',
    'Revisar vencidas ({n})': 'Повторить просроченные ({n})',
    'Exportar TSV': 'Экспорт TSV',
    Ver: 'Показать',
    'Remover {x} da lista': 'Убрать {x} из списка',
    'Contexto: {x}': 'Контекст: {x}',
    'Significado: {x}': 'Значение: {x}',
    'Nota: {x}': 'Заметка: {x}',
    'Revisado: {a} · Revisar: {b} · Nível: {t}': 'Повторено: {a} · Повторить: {b} · Уровень: {t}',
    fraca: 'слабый',
    forte: 'сильный',
    'Nada encontrado neste texto.': 'В этом тексте ничего не найдено.',
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.':
      'MP3 пропущен: содержимое и повторение уже есть в PDF комплекта.',
    '{n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.':
      'Пропущено аудиофайлов: {n}. Содержимое и повторение уже есть в PDF комплектов.',
    'Lendo {x} ({a} de {b})…': 'Чтение {x} ({a} из {b})…',
    'Falha ao ler {x}.': 'Не удалось прочитать {x}.',
    'Arquivo aberto.': 'Файл открыт.',
    '{n} arquivos abertos.': 'Открыто файлов: {n}.',
    Automática: 'Автоматически',
    'Automática ({x})': 'Автоматически ({x})',
    'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.':
      'В этом браузере нет синтеза речи. Используйте Chrome, Edge или Safari.',
    'Carregando vozes do dispositivo…': 'Загрузка голосов устройства…',
    'Nenhuma voz de {t} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.':
      'На устройстве нет голоса: {t}. Возможен акцент другого языка. Установите голос в настройках речи системы.',
    '{n} voz(es) disponível(is). ★ indica vozes mais naturais.':
      'Доступно голосов: {n}. ★ — более естественные.',
    'outro idioma': 'другом языке',
    Amanhã: 'Завтра',
    'Em {n} dias': 'Через {n} дн.',
    'Em {n} dias (recomendado)': 'Через {n} дн. (рекомендуется)',
    'Sem data de revisão': 'Без даты повторения',
    'Revisar amanhã': 'Повторить завтра',
    'Revisar hoje': 'Повторить сегодня',
    'Revisar em {n} dias': 'Повторить через {n} дн.',
    'Revisão atrasada há 1 dia': 'Повторение просрочено на 1 день',
    'Revisão atrasada há {n} dias': 'Повторение просрочено на {n} дн.',
    'Modo claro': 'Светлая тема',
    'Modo escuro': 'Тёмная тема',
    'Versão do app': 'Версия приложения',
    'Nova versão disponível. Recarregue a página para atualizar.':
      'Доступна новая версия. Перезагрузите страницу.',
    'Isso pode acontecer logo depois de uma atualização. Clique abaixo para baixar a versão mais nova. Os PDFs baixados não são afetados.':
      'Так бывает сразу после обновления. Нажмите ниже, чтобы загрузить новую версию. Скачанные PDF не пострадают.',
    'Tem um PDF exportado pelo app? Use Revisar arquivo para retomar o estudo.':
      'Есть PDF из приложения? Используйте «Повторить файл», чтобы продолжить.',
    'Abrir PDF ou arquivo para estudar/revisar': 'Открыть PDF или файл для занятий',
    '📂 Abrir PDF ou arquivo para estudar/revisar': '📂 Открыть PDF или файл для занятий',
    '📂 Abrir PDF ou arquivo para estudar/revisar →': '📂 Открыть PDF или файл для занятий →',
    'PDF gerado: {x}': 'PDF создан: {x}',
    'Gerando PDF…': 'Создание PDF…',
    'Traduzindo…': 'Перевод…',
    'Não foi possível gerar o PDF. {t}': 'Не удалось создать PDF. {t}',
    'Não foi possível gerar o PDF.': 'Не удалось создать PDF.',
    'Não há conteúdo para exportar.': 'Нет содержимого для экспорта.',
    'Não há itens para exportar.': 'Нет элементов для экспорта.',
    'A sessão precisa de pelo menos um item.': 'Для занятия нужен хотя бы один элемент.',
    'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.':
      'Автоперевод недоступен в этом браузере. PDF создан без перевода.',
    'Não foi possível traduzir ({t}). O PDF saiu sem a tradução.':
      'Не удалось перевести ({t}). PDF создан без перевода.',
    'erro desconhecido': 'неизвестная ошибка',
    'o tradutor do navegador ainda está baixando o pacote do idioma; tente de novo em alguns minutos':
      'переводчик браузера ещё загружает языковой пакет; повторите через несколько минут',
    'Tradução cancelada.': 'Перевод отменён.',
    'A biblioteca de geração de PDF não está disponível.': 'Библиотека создания PDF недоступна.',
    'A biblioteca de leitura de PDF não está disponível.': 'Библиотека чтения PDF недоступна.',
    'Não foi possível ler {x}.': 'Не удалось прочитать {x}.',
    'Não foi possível carregar {x}. Verifique sua conexão.':
      'Не удалось загрузить {x}. Проверьте подключение.',
    'O arquivo não contém legendas SRT/VTT com texto e timestamps.':
      'В файле нет субтитров SRT/VTT с текстом и метками времени.',
    '"{x}" não contém texto legível.': '«{x}» не содержит читаемого текста.',
    '"{x}" não é um JSON válido.': '«{x}» — недопустимый JSON.',
    '"{x}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.':
      '«{x}» — копия прогресса старой версии, несовместимая с этой.',
    '"{x}" não tem um formato reconhecido.': 'Формат «{x}» не распознан.',
    'Não foi possível abrir "{x}". O PDF pode estar corrompido.':
      'Не удалось открыть «{x}». Возможно, PDF повреждён.',
    '"{x}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).':
      'В «{x}» нет выделяемого текста (возможно, это скан).',
    'Formato não suportado: "{x}". Use PDF, TXT, MD, SRT, VTT ou JSON.':
      'Формат не поддерживается: «{x}». Используйте PDF, TXT, MD, SRT, VTT или JSON.',
    'Kit de estudo (PDF + MP3)': 'Учебный комплект (PDF + MP3)',
    'Exportar áudio (MP3)': 'Экспорт аудио (MP3)',
    '{x} · {n} trechos · ≈ {d} · MP3 ≈ {v} MB': '{x} · фрагментов: {n} · ≈ {d} · MP3 ≈ {v} MB',
    'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome':
      'Сразу скачивается PDF, затем MP3 — оба с именем',
    ', para ficarem juntos na pasta.': ', чтобы они лежали в папке рядом.',
    'Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe a geração e fecha os Workers. Textos longos podem levar alguns minutos.':
      'Нейроголос Kokoro генерируется в браузере бесплатно. В первый раз загружается модель около 90–330 MB. Нажимая «Создать», вы подтверждаете загрузку; отмена останавливает генерацию и закрывает Workers. Длинные тексты могут занять несколько минут.',
    'O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.':
      'Приложение использует WebGPU, если доступен, иначе WASM. Если загрузка через WebGPU не удастся, можно повторить с WASM.',
    'A voz do MP3 fala apenas inglês; em {t} a pronúncia sairá com sotaque inglês.':
      'Голос MP3 говорит только по-английски; на языке «{t}» будет английский акцент.',
    'Preset de prática': 'Режим тренировки',
    'Configuração atual': 'Текущие настройки',
    'Leitura corrida': 'Сплошное чтение',
    'Shadowing com pausa': 'Shadowing с паузой',
    'Repetição reforçada': 'Усиленное повторение',
    'Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.':
      'Настраивает скорость, повторы, паузы и порядок. Параметры ниже можно менять.',
    'Voz da 1ª pessoa': 'Голос 1-го собеседника',
    'Voz da 2ª pessoa': 'Голос 2-го собеседника',
    'Velocidade:': 'Скорость:',
    'Repetir cada frase': 'Повторять каждое предложение',
    'Repetir cada palavra': 'Повторять каждое слово',
    'Pausa entre itens': 'Пауза между элементами',
    '{v} s (tempo para repetir)': '{v} с (время повторить)',
    'Falar o número de cada item': 'Называть номер каждого элемента',
    '“Number 3… window” — para acompanhar o áudio na lista do PDF.':
      '“Number 3… window” — чтобы следить за аудио по списку в PDF.',
    'Reproduzir em ordem aleatória': 'Воспроизводить в случайном порядке',
    'A numeração falada continua correspondendo à posição no PDF.':
      'Озвученные номера соответствуют позиции в PDF.',
    'Pausa de shadowing para texto corrido': 'Пауза shadowing для сплошного текста',
    'Amplia a pausa entre frases para repetir em voz alta.':
      'Увеличивает паузу между предложениями для повторения вслух.',
    'Ouvir enquanto gera': 'Слушать во время создания',
    'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.':
      'Воспроизведение начнётся, как только готовы первые фрагменты.',
    Fechar: 'Закрыть',
    'Gerar kit': 'Создать комплект',
    'Gerar MP3': 'Создать MP3',
    'Preparando a voz…': 'Подготовка голоса…',
    'Preparando a voz… {n}%': 'Подготовка голоса… {n}%',
    'Gerando trecho {a} de {b}…': 'Создание фрагмента {a} из {b}…',
    'Motor selecionado: {x}. A síntese, preparação e codificação ocorrem em Workers.':
      'Выбран движок: {x}. Синтез, подготовка и кодирование идут в Workers.',
    'Modelo pronto; gerando o áudio…': 'Модель готова; создаётся аудио…',
    'Montando o arquivo MP3…': 'Сборка файла MP3…',
    'Gerando o PDF e preparando a voz…': 'Создание PDF и подготовка голоса…',
    'Traduzindo para o PDF e preparando a voz…': 'Перевод для PDF и подготовка голоса…',
    'Desempenho desta geração (medido apenas nesta página)':
      'Производительность этой генерации (только на этой странице)',
    'Modelo {t}: {a} s · síntese {b} s · preparação {m} s · codificação {v} s · total {d} s.':
      'Модель ({t}): {a} с · синтез {b} с · подготовка {m} с · кодирование {v} с · всего {d} с.',
    'Kit de estudo pronto: PDF e MP3 baixados.': 'Комплект готов: PDF и MP3 скачаны.',
    'Áudio MP3 gerado.': 'Аудио MP3 создано.',
    'Não foi possível gerar o áudio.': 'Не удалось создать аудио.',
    'O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar o motor ou as vozes escolhidas.':
      'Загрузка через WebGPU не удалась. Можно повторить с WASM, не меняя движок и голоса.',
    'Tentar novamente com WASM': 'Повторить с WASM',
    'Heart — feminina (EUA)': 'Heart — женский (США)',
    'Bella — feminina (EUA)': 'Bella — женский (США)',
    'Michael — masculina (EUA)': 'Michael — мужской (США)',
    'Puck — masculina (EUA)': 'Puck — мужской (США)',
    'Emma — feminina (Reino Unido)': 'Emma — женский (Великобритания)',
    'George — masculina (Reino Unido)': 'George — мужской (Великобритания)',
    frio: 'холодный запуск',
    quente: 'повторный запуск',
    'Falha no motor de voz Kokoro.': 'Сбой голосового движка Kokoro.',
    'Não foi possível carregar a voz Kokoro. {t}': 'Не удалось загрузить голос Kokoro. {t}',
    'O Worker de voz foi encerrado.': 'Голосовой Worker завершён.',
    'Falha ao preparar o MP3.': 'Не удалось подготовить MP3.',
    'Não há conteúdo para gerar o áudio.': 'Нет содержимого для аудио.',
  },
  'it-IT': {
    Material: 'Materiale',
    Configurar: 'Configura',
    Estudar: 'Studia',
    Resultado: 'Risultato',
    'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.':
      'Incolla un testo ricco di frasi. Ogni frase viene separata dalla punteggiatura o dagli a capo.',
    'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.':
      'Incolla una parola per riga o separale con spazi. Le parole ripetute entrano una sola volta.',
    '{n} palavra encontrada(s), sem repetições.': 'Parole trovate: {n}, senza ripetizioni.',
    '{n} palavras encontrada(s), sem repetições.': 'Parole trovate: {n}, senza ripetizioni.',
    '{n} frase encontrada(s), sem repetições.': 'Frasi trovate: {n}, senza ripetizioni.',
    '{n} frases encontrada(s), sem repetições.': 'Frasi trovate: {n}, senza ripetizioni.',
    'Nenhuma palavra encontrada.': 'Nessuna parola trovata.',
    'Nenhuma frase encontrada.': 'Nessuna frase trovata.',
    'Tem um PDF exportado pelo app? Use': 'Hai un PDF esportato dall’app? Usa',
    'Revisar arquivo': 'Ripassa file',
    'para retomar o estudo.': 'per riprendere lo studio.',
    'Quantidade:': 'Quantità:',
    'de {n}': 'di {n}',
    'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.':
      'Ascolta ogni frase, prova a capirla e indica se l’hai capita o vuoi ripassarla.',
    'Modo shadowing': 'Modalità shadowing',
    'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.':
      'Ascolta senza vedere la frase; alla fine puoi ripetere, mostrarla o continuare senza valutare.',
    'Modo ditado': 'Modalità dettato',
    'Ouça a frase, digite o que entendeu e compare com o original.':
      'Ascolta la frase, scrivi ciò che hai capito e confrontalo con l’originale.',
    'Quiz de reconhecimento': 'Quiz di riconoscimento',
    'Use os significados do arquivo; serão exibidas até quatro opções.':
      'Usa i significati del file; vengono mostrate fino a quattro opzioni.',
    'Para usar o quiz, adicione significados a pelo menos duas palavras.':
      'Per usare il quiz, aggiungi i significati ad almeno due parole.',
    'Direção do quiz': 'Direzione del quiz',
    'voz, repetição, velocidade, pausa e ordem': 'voce, ripetizione, velocità, pausa e ordine',
    Áudio: 'Audio',
    Sessão: 'Sessione',
    'Falar cada palavra automaticamente': 'Pronuncia ogni parola automaticamente',
    'Falar cada frase automaticamente': 'Pronuncia ogni frase automaticamente',
    'Você também pode ouvir a qualquer momento pelo botão 🔊.':
      'Puoi anche ascoltare in qualsiasi momento con il pulsante 🔊.',
    'Repetir a pronúncia': 'Ripeti la pronuncia',
    'Pausa entre repetições': 'Pausa tra le ripetizioni',
    'Pausa entre palavras (segundos)': 'Pausa tra le parole (secondi)',
    'Pausa entre frases (segundos)': 'Pausa tra le frasi (secondi)',
    'Com o áudio ligado, a pausa começa depois que a pronúncia termina.':
      'Con l’audio attivo, la pausa inizia al termine della pronuncia.',
    'Ordem aleatória': 'Ordine casuale',
    'Embaralhar ajuda a memorizar sem depender da sequência.':
      'Mescolare aiuta a memorizzare senza dipendere dalla sequenza.',
    Voltar: 'Indietro',
    'Editar texto': 'Modifica testo',
    'Iniciar estudo': 'Inizia a studiare',
    '— {n} palavras': '— parole: {n}',
    '— {n} frases': '— frasi: {n}',
    '≈ {d} para {n} palavras': '≈ {d} per {n} parola/e',
    '≈ {d} para {n} frases': '≈ {d} per {n} frase/i',
    'Nenhuma palavra selecionada tem significado para o quiz.':
      'Nessuna parola selezionata ha un significato per il quiz.',
    'Não há uma voz compatível com este idioma neste dispositivo.':
      'Su questo dispositivo non c’è una voce per questa lingua.',
    'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.':
      'Audio terminato. Ripeti ad alta voce o mostra la frase quando vuoi.',
    'Áudio concluído. Revele a frase quando quiser.':
      'Audio terminato. Mostra la frase quando vuoi.',
    'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.':
      'Impossibile riprodurre l’audio. Puoi mostrare la frase o controllare la voce scelta.',
    'Não foi possível reproduzir a frase: {t}': 'Impossibile riprodurre la frase: {t}',
    'Ouvir novamente {x}': 'Ascolta di nuovo {x}',
    'Ouvir {x}': 'Ascolta {x}',
    'O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair para guardá-lo no arquivo.':
      'I progressi di questa sessione esistono solo in questa pagina. Esporta un nuovo PDF prima di uscire per salvarli nel file.',
    'Preparando…': 'Preparazione…',
    'Ouvir (Enter)': 'Ascolta (Enter)',
    'Revelar frase': 'Mostra frase',
    Entendi: 'Ho capito',
    'Preciso revisar': 'Da ripassare',
    'Continuar sem classificar': 'Continua senza valutare',
    'Ouça a frase e digite o que entendeu.': 'Ascolta la frase e scrivi ciò che hai capito.',
    'Ouça a frase e tente compreendê-la.': 'Ascolta la frase e prova a capirla.',
    'Sua resposta': 'La tua risposta',
    'Sua resposta:': 'La tua risposta:',
    'Original:': 'Originale:',
    Comparar: 'Confronta',
    'Revelar resposta': 'Mostra risposta',
    Anterior: 'Precedente',
    'Anterior (←)': 'Precedente (←)',
    Pausar: 'Pausa',
    'Pausar (Espaço)': 'Pausa (Spazio)',
    Continuar: 'Continua',
    'Continuar (Espaço)': 'Continua (Spazio)',
    Próximo: 'Successivo',
    'Próximo (→)': 'Successivo (→)',
    Encerrar: 'Termina',
    'Encerrar (Esc)': 'Termina (Esc)',
    'Áudio automático': 'Audio automatico',
    'pausar ·': 'pausa ·',
    'navegar ·': 'naviga ·',
    'ouvir ·': 'ascolta ·',
    encerrar: 'termina',
    'Marque sua compreensão para continuar.': 'Indica quanto hai capito per continuare.',
    Estudando: 'In corso',
    Pausado: 'In pausa',
    Pronto: 'Pronto',
    'Qual é o significado de {x}?': 'Che cosa significa {x}?',
    'Qual palavra corresponde a “{x}”?': 'Quale parola corrisponde a “{x}”?',
    'Correto!': 'Corretto!',
    'Resposta correta: {x}': 'Risposta corretta: {x}',
    'Digite o que você ouviu antes de comparar.':
      'Scrivi ciò che hai sentito prima di confrontare.',
    'Resposta revelada.': 'Risposta mostrata.',
    'Corretas: {a} · Ausentes: {b} · Incorretas: {m}':
      'Corrette: {a} · Mancanti: {b} · Errate: {m}',
    'Estudo concluído!': 'Studio completato!',
    'Sessão encerrada': 'Sessione terminata',
    'palavras estudadas': 'parole studiate',
    'frases estudadas': 'frasi studiate',
    'Entendi:': 'Capite:',
    '· Para revisar:': '· Da ripassare:',
    'de estudo': 'di studio',
    'Baixe um novo PDF para guardar a próxima revisão:':
      'Scarica un nuovo PDF per salvare il prossimo ripasso:',
    'Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus materiais entre visitas.':
      'Scegli il kit PDF + MP3, solo PDF o solo audio. L’app non conserva i tuoi materiali tra le visite.',
    'Incluir no PDF': 'Includi nel PDF',
    'Para revisar ({n})': 'Da ripassare ({n})',
    'Entendi ({n})': 'Capite ({n})',
    'Estudadas ({n})': 'Studiate ({n})',
    'Todas ({n})': 'Tutte ({n})',
    'Incluir seção “Minhas palavras importantes” no PDF':
      'Includi nel PDF la sezione «Le mie parole importanti»',
    'Marque palavras ou frases importantes na lista de estudo.':
      'Segna parole o frasi importanti nell’elenco di studio.',
    'Exportar TSV para Anki': 'Esporta TSV per Anki',
    'Estudar de novo': 'Studia di nuovo',
    'Ver palavras': 'Vedi parole',
    'Ver frases': 'Vedi frasi',
    'Ocultar palavras': 'Nascondi parole',
    'Ocultar frases': 'Nascondi frasi',
    'Novo estudo': 'Nuovo studio',
    'Marcar como favorito': 'Aggiungi ai preferiti',
    'Remover dos favoritos': 'Rimuovi dai preferiti',
    'Marcar como favorito: {x}': 'Aggiungi ai preferiti: {x}',
    'Remover dos favoritos: {x}': 'Rimuovi dai preferiti: {x}',
    'Significado e nota': 'Significato e nota',
    'Ex.: Viagem a Lisboa': 'Es.: Viaggio a Lisbona',
    '{n} palavras · {m} frases · ≈ {d} de leitura': 'Parole: {n} · Frasi: {m} · ≈ {d} di lettura',
    '{n} traduções alinhadas ao texto.': 'Traduzioni allineate al testo: {n}.',
    'Informe exatamente {n} linhas não vazias, uma por frase do texto.':
      'Inserisci esattamente {n} riga/righe non vuote, una per frase.',
    'Digite ou cole um texto antes de ouvir.': 'Scrivi o incolla un testo prima di ascoltare.',
    'Digite ou cole um texto primeiro.': 'Prima scrivi o incolla un testo.',
    'Fonte:': 'Fonte:',
    'Ouvir frase {n}: {x}': 'Ascolta la frase {n}: {x}',
    'Ouvir frase {n}, marcada para revisar: {x}': 'Ascolta la frase {n}, segnata da ripassare: {x}',
    'Ouvir tradução': 'Ascolta la traduzione',
    '{n} frase(s) marcada(s) para destacar no PDF.': 'Frasi segnate da evidenziare nel PDF: {n}.',
    'Estudar palavras capturadas ({n})': 'Studia le parole salvate ({n})',
    'Selecione uma palavra ou expressão dentro de uma frase.':
      'Seleziona una parola o espressione all’interno di una frase.',
    'Pronta para guardar: {x}': 'Pronta da salvare: {x}',
    '{x} já foi capturada.': '{x} è già salvata.',
    '{x} adicionada com a frase de origem.': '{x} aggiunta con la frase di origine.',
    Dicionário: 'Dizionario',
    'Treinar cloze': 'Esercizio a buchi',
    'Ouvir frase': 'Ascolta frase',
    Verificar: 'Verifica',
    'Fechar exercício': 'Chiudi esercizio',
    'Ainda não. Tente de novo ou revele a resposta.': 'Non ancora. Riprova o mostra la risposta.',
    'Digite uma resposta antes de verificar.': 'Scrivi una risposta prima di verificare.',
    'Resposta: {x}': 'Risposta: {x}',
    'Frase anterior (←)': 'Frase precedente (←)',
    'Ouvir (Espaço)': 'Ascolta (Spazio)',
    'Próxima frase (→)': 'Frase successiva (→)',
    'Parar (Esc)': 'Ferma (Esc)',
    'A escada usa estas velocidades sem alterar a velocidade geral.':
      'La progressione usa queste velocità senza cambiare quella generale.',
    'Marque A antes de B; o fim precisa ser igual ou posterior ao início.':
      'Segna A prima di B; la fine deve coincidere o seguire l’inizio.',
    'Início A marcado na frase {n}.': 'Inizio A segnato alla frase {n}.',
    'Repetindo frases {a}–{b}. Use Escape ou desative para sair.':
      'Ripetizione delle frasi {a}–{b}. Premi Escape o disattiva per uscire.',
    'Selecione um trecho dentro do texto antes de ativar a repetição A–B.':
      'Seleziona un brano nel testo prima di attivare la ripetizione A–B.',
    'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.':
      'Ripetizione del brano selezionato. Premi Escape o disattiva per uscire.',
    'Repetição A–B desativada.': 'Ripetizione A–B disattivata.',
    'Selecione uma frase válida para treinar.': 'Seleziona una frase valida per esercitarti.',
    'Não há uma palavra adequada nesta frase para criar a lacuna.':
      'In questa frase non c’è una parola adatta per lo spazio.',
    'Não foi possível ocultar a palavra selecionada nesta frase.':
      'Impossibile nascondere la parola selezionata in questa frase.',
    'Não foi possível reproduzir a frase neste dispositivo.':
      'Impossibile riprodurre la frase su questo dispositivo.',
    'Ocultar texto': 'Nascondi il testo',
    'Lendo…': 'Lettura…',
    'Leitura concluída': 'Lettura completata',
    'Não foi possível reproduzir o áudio': 'Impossibile riprodurre l’audio',
    'Escada · {x}': 'Progressione · {x}',
    'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.':
      'Il browser non è riuscito a riprodurre la voce. Verifica che ci siano voci installate per questa lingua.',
    'Leitura concluída. Ao baixar um novo PDF, a próxima revisão será {d}.':
      'Lettura completata. Scaricando un nuovo PDF, il prossimo ripasso sarà il {d}.',
    'Nenhuma palavra encontrada no texto.': 'Nessuna parola trovata nel testo.',
    'Nenhuma frase encontrada no texto.': 'Nessuna frase trovata nel testo.',
    'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.':
      'Apri PDF dell’app o altri PDF con testo selezionabile, file TXT/MD o backup JSON. I PDF scansionati senza testo selezionabile non sono supportati.',
    'PDF, TXT, MD ou JSON · vários arquivos de uma vez': 'PDF, TXT, MD o JSON · più file insieme',
    'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.':
      'Apri un PDF esportato per riprendere un ripasso o un PDF con testo selezionabile per studiarlo.',
    'Arquivos abertos ({n})': 'File aperti ({n})',
    'Limpar lista': 'Svuota elenco',
    'Combinar palavras · {t}': 'Unisci parole · {t}',
    'Combinar frases · {t}': 'Unisci frasi · {t}',
    'palavras únicas em {n} arquivos.': 'parole uniche in {n} file.',
    'frases únicas em {n} arquivos.': 'frasi uniche in {n} file.',
    'Estudar todas': 'Studia tutto',
    'Exportar PDF combinado': 'Esporta PDF unito',
    'Gerar um único PDF com {n} palavras de {m} arquivos?':
      'Creare un unico PDF con {n} parole da {m} file?',
    'Gerar um único PDF com {n} frases de {m} arquivos?':
      'Creare un unico PDF con {n} frasi da {m} file?',
    'Gerar PDF': 'Genera PDF',
    Confirmar: 'Conferma',
    'Para hoje nesta visita': 'Per oggi in questa visita',
    'Fila temporária calculada somente a partir dos arquivos abertos agora.':
      'Coda temporanea calcolata solo dai file aperti ora.',
    '{n} palavras · {t} · {x}': 'Parole: {n} · {t} · {x}',
    '{n} frases · {t} · {x}': 'Frasi: {n} · {t} · {x}',
    'formato antigo': 'vecchio formato',
    'Gerado por uma versão anterior do app': 'Generato da una versione precedente dell’app',
    'texto simples': 'testo semplice',
    'Revisar fracas ({n})': 'Ripassa le deboli ({n})',
    'Revisar vencidas ({n})': 'Ripassa le scadute ({n})',
    'Exportar TSV': 'Esporta TSV',
    Ver: 'Vedi',
    'Remover {x} da lista': 'Rimuovi {x} dall’elenco',
    'Contexto: {x}': 'Contesto: {x}',
    'Significado: {x}': 'Significato: {x}',
    'Nota: {x}': 'Nota: {x}',
    'Revisado: {a} · Revisar: {b} · Nível: {t}': 'Ripassato: {a} · Ripassare: {b} · Livello: {t}',
    fraca: 'debole',
    forte: 'forte',
    'Nada encontrado neste texto.': 'Nulla trovato in questo testo.',
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.':
      'MP3 ignorato: il PDF del kit contiene già contenuto e ripasso.',
    '{n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.':
      'File audio ignorati: {n}. I PDF dei kit contengono già contenuto e ripasso.',
    'Lendo {x} ({a} de {b})…': 'Lettura di {x} ({a} di {b})…',
    'Falha ao ler {x}.': 'Impossibile leggere {x}.',
    'Arquivo aberto.': 'File aperto.',
    '{n} arquivos abertos.': 'File aperti: {n}.',
    Automática: 'Automatica',
    'Automática ({x})': 'Automatica ({x})',
    'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.':
      'Questo browser non offre la sintesi vocale. Usa Chrome, Edge o Safari.',
    'Carregando vozes do dispositivo…': 'Caricamento delle voci del dispositivo…',
    'Nenhuma voz de {t} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.':
      'Nessuna voce {t} installata su questo dispositivo. La pronuncia potrebbe avere un altro accento. Installa la voce nelle impostazioni vocali del sistema.',
    '{n} voz(es) disponível(is). ★ indica vozes mais naturais.':
      'Voci disponibili: {n}. ★ indica le voci più naturali.',
    'outro idioma': 'un’altra lingua',
    Amanhã: 'Domani',
    'Em {n} dias': 'Tra {n} giorni',
    'Em {n} dias (recomendado)': 'Tra {n} giorni (consigliato)',
    'Sem data de revisão': 'Nessuna data di ripasso',
    'Revisar amanhã': 'Ripassare domani',
    'Revisar hoje': 'Ripassare oggi',
    'Revisar em {n} dias': 'Ripassare tra {n} giorni',
    'Revisão atrasada há 1 dia': 'Ripasso in ritardo di 1 giorno',
    'Revisão atrasada há {n} dias': 'Ripasso in ritardo di {n} giorni',
    'Modo claro': 'Modalità chiara',
    'Modo escuro': 'Modalità scura',
    'Versão do app': 'Versione dell’app',
    'Nova versão disponível. Recarregue a página para atualizar.':
      'Nuova versione disponibile. Ricarica la pagina per aggiornare.',
    'Isso pode acontecer logo depois de uma atualização. Clique abaixo para baixar a versão mais nova. Os PDFs baixados não são afetados.':
      'Può succedere subito dopo un aggiornamento. Clicca sotto per caricare l’ultima versione. I PDF scaricati non sono interessati.',
    'Tem um PDF exportado pelo app? Use Revisar arquivo para retomar o estudo.':
      'Hai un PDF esportato dall’app? Usa Ripassa file per riprendere lo studio.',
    'Abrir PDF ou arquivo para estudar/revisar': 'Apri un PDF o un file da studiare/ripassare',
    '📂 Abrir PDF ou arquivo para estudar/revisar':
      '📂 Apri un PDF o un file da studiare/ripassare',
    '📂 Abrir PDF ou arquivo para estudar/revisar →':
      '📂 Apri un PDF o un file da studiare/ripassare →',
    'PDF gerado: {x}': 'PDF generato: {x}',
    'Gerando PDF…': 'Generazione del PDF…',
    'Traduzindo…': 'Traduzione…',
    'Não foi possível gerar o PDF. {t}': 'Impossibile generare il PDF. {t}',
    'Não foi possível gerar o PDF.': 'Impossibile generare il PDF.',
    'Não há conteúdo para exportar.': 'Non c’è contenuto da esportare.',
    'Não há itens para exportar.': 'Non ci sono elementi da esportare.',
    'A sessão precisa de pelo menos um item.': 'La sessione richiede almeno un elemento.',
    'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.':
      'La traduzione automatica non è disponibile in questo browser. Il PDF è stato generato senza.',
    'Não foi possível traduzir ({t}). O PDF saiu sem a tradução.':
      'Impossibile tradurre ({t}). Il PDF è senza traduzione.',
    'erro desconhecido': 'errore sconosciuto',
    'o tradutor do navegador ainda está baixando o pacote do idioma; tente de novo em alguns minutos':
      'il traduttore del browser sta ancora scaricando il pacchetto lingua; riprova tra qualche minuto',
    'Tradução cancelada.': 'Traduzione annullata.',
    'A biblioteca de geração de PDF não está disponível.':
      'La libreria per generare PDF non è disponibile.',
    'A biblioteca de leitura de PDF não está disponível.':
      'La libreria per leggere PDF non è disponibile.',
    'Não foi possível ler {x}.': 'Impossibile leggere {x}.',
    'Não foi possível carregar {x}. Verifique sua conexão.':
      'Impossibile caricare {x}. Controlla la connessione.',
    'O arquivo não contém legendas SRT/VTT com texto e timestamps.':
      'Il file non contiene sottotitoli SRT/VTT con testo e timestamp.',
    '"{x}" não contém texto legível.': '"{x}" non contiene testo leggibile.',
    '"{x}" não é um JSON válido.': '"{x}" non è un JSON valido.',
    '"{x}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.':
      '"{x}" è un backup dei progressi di una versione precedente, non compatibile.',
    '"{x}" não tem um formato reconhecido.': '"{x}" non ha un formato riconosciuto.',
    'Não foi possível abrir "{x}". O PDF pode estar corrompido.':
      'Impossibile aprire "{x}". Il PDF potrebbe essere danneggiato.',
    '"{x}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).':
      '"{x}" non ha testo selezionabile (forse è un PDF scansionato).',
    'Formato não suportado: "{x}". Use PDF, TXT, MD, SRT, VTT ou JSON.':
      'Formato non supportato: "{x}". Usa PDF, TXT, MD, SRT, VTT o JSON.',
    'Kit de estudo (PDF + MP3)': 'Kit di studio (PDF + MP3)',
    'Exportar áudio (MP3)': 'Esporta audio (MP3)',
    '{x} · {n} trechos · ≈ {d} · MP3 ≈ {v} MB': '{x} · segmenti: {n} · ≈ {d} · MP3 ≈ {v} MB',
    'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome':
      'Scarica subito il PDF e poi l’MP3, entrambi con il nome',
    ', para ficarem juntos na pasta.': ', così restano insieme nella cartella.',
    'Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe a geração e fecha os Workers. Textos longos podem levar alguns minutos.':
      'Voce neurale Kokoro, generata gratis nel browser. La prima volta il modello scarica circa 90–330 MB. Cliccando Genera confermi il download; annullando la generazione si ferma e i Workers vengono chiusi. I testi lunghi possono richiedere alcuni minuti.',
    'O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.':
      'L’app usa WebGPU se disponibile, altrimenti WASM. Se il caricamento con WebGPU fallisce, potrai riprovare con WASM.',
    'A voz do MP3 fala apenas inglês; em {t} a pronúncia sairá com sotaque inglês.':
      'La voce MP3 parla solo inglese; in {t} la pronuncia avrà accento inglese.',
    'Preset de prática': 'Preimpostazione di pratica',
    'Configuração atual': 'Impostazioni attuali',
    'Leitura corrida': 'Lettura continua',
    'Shadowing com pausa': 'Shadowing con pausa',
    'Repetição reforçada': 'Ripetizione rinforzata',
    'Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.':
      'Regola velocità, ripetizioni, pause e ordine. I controlli sotto restano modificabili.',
    'Voz da 1ª pessoa': 'Voce della 1ª persona',
    'Voz da 2ª pessoa': 'Voce della 2ª persona',
    'Velocidade:': 'Velocità:',
    'Repetir cada frase': 'Ripeti ogni frase',
    'Repetir cada palavra': 'Ripeti ogni parola',
    'Pausa entre itens': 'Pausa tra gli elementi',
    '{v} s (tempo para repetir)': '{v} s (tempo per ripetere)',
    'Falar o número de cada item': 'Pronuncia il numero di ogni elemento',
    '“Number 3… window” — para acompanhar o áudio na lista do PDF.':
      '“Number 3… window” — per seguire l’audio nell’elenco del PDF.',
    'Reproduzir em ordem aleatória': 'Riproduci in ordine casuale',
    'A numeração falada continua correspondendo à posição no PDF.':
      'La numerazione pronunciata corrisponde sempre alla posizione nel PDF.',
    'Pausa de shadowing para texto corrido': 'Pausa shadowing per testo continuo',
    'Amplia a pausa entre frases para repetir em voz alta.':
      'Allunga la pausa tra le frasi per ripetere ad alta voce.',
    'Ouvir enquanto gera': 'Ascolta durante la generazione',
    'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.':
      'La riproduzione inizia appena sono pronti i primi segmenti.',
    Fechar: 'Chiudi',
    'Gerar kit': 'Genera kit',
    'Gerar MP3': 'Genera MP3',
    'Preparando a voz…': 'Preparazione della voce…',
    'Preparando a voz… {n}%': 'Preparazione della voce… {n}%',
    'Gerando trecho {a} de {b}…': 'Generazione del segmento {a} di {b}…',
    'Motor selecionado: {x}. A síntese, preparação e codificação ocorrem em Workers.':
      'Motore selezionato: {x}. Sintesi, preparazione e codifica avvengono nei Workers.',
    'Modelo pronto; gerando o áudio…': 'Modello pronto; generazione dell’audio…',
    'Montando o arquivo MP3…': 'Composizione del file MP3…',
    'Gerando o PDF e preparando a voz…': 'Generazione del PDF e preparazione della voce…',
    'Traduzindo para o PDF e preparando a voz…': 'Traduzione per il PDF e preparazione della voce…',
    'Desempenho desta geração (medido apenas nesta página)':
      'Prestazioni di questa generazione (misurate solo in questa pagina)',
    'Modelo {t}: {a} s · síntese {b} s · preparação {m} s · codificação {v} s · total {d} s.':
      'Modello {t}: {a} s · sintesi {b} s · preparazione {m} s · codifica {v} s · totale {d} s.',
    'Kit de estudo pronto: PDF e MP3 baixados.': 'Kit pronto: PDF e MP3 scaricati.',
    'Áudio MP3 gerado.': 'Audio MP3 generato.',
    'Não foi possível gerar o áudio.': 'Impossibile generare l’audio.',
    'O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar o motor ou as vozes escolhidas.':
      'Caricamento con WebGPU fallito. Puoi riprovare con WASM senza cambiare motore o voci.',
    'Tentar novamente com WASM': 'Riprova con WASM',
    'Heart — feminina (EUA)': 'Heart — femminile (USA)',
    'Bella — feminina (EUA)': 'Bella — femminile (USA)',
    'Michael — masculina (EUA)': 'Michael — maschile (USA)',
    'Puck — masculina (EUA)': 'Puck — maschile (USA)',
    'Emma — feminina (Reino Unido)': 'Emma — femminile (Regno Unito)',
    'George — masculina (Reino Unido)': 'George — maschile (Regno Unito)',
    frio: 'a freddo',
    quente: 'a caldo',
    'Falha no motor de voz Kokoro.': 'Errore del motore vocale Kokoro.',
    'Não foi possível carregar a voz Kokoro. {t}': 'Impossibile caricare la voce Kokoro. {t}',
    'O Worker de voz foi encerrado.': 'Il Worker vocale è stato chiuso.',
    'Falha ao preparar o MP3.': 'Impossibile preparare l’MP3.',
    'Não há conteúdo para gerar o áudio.': 'Non c’è contenuto per generare l’audio.',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_TELAS)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Progresso da sessão em JSON: salvar, abrir, continuar e aviso ao sair. */
const ROTULOS_PROGRESSO = {
  'en-US': {
    '💾 Salvar progresso (JSON)': '💾 Save progress (JSON)',
    '💾 Abrir progresso salvo (JSON)': '💾 Open saved progress (JSON)',
    'Arquivo de progresso salvo': 'Saved progress file',
    '▶ Continuar de onde parou ({atual} de {total})':
      '▶ Continue where you left off ({atual} of {total})',
    'Progresso salvo: {x}': 'Progress saved: {x}',
    'Não foi possível salvar o progresso. {t}': 'Could not save the progress. {t}',
    'Não foi possível abrir o progresso.': 'Could not open the progress.',
    'Não há material para salvar.': 'There is no material to save.',
    'O arquivo de progresso é grande demais (limite de 5 MB).':
      'The progress file is too large (5 MB limit).',
    'O arquivo não é um JSON válido.': 'The file is not valid JSON.',
    'Este arquivo não é um progresso salvo pelo Aprendendo Palavras.':
      'This file is not progress saved by Aprendendo Palavras.',
    'Este progresso foi salvo por outra versão do app e não pode ser aberto.':
      'This progress was saved by another version of the app and cannot be opened.',
    'O arquivo de progresso está incompleto ou corrompido.':
      'The progress file is incomplete or corrupted.',
    'Sair sem salvar o progresso?': 'Leave without saving your progress?',
    'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.':
      'This session’s progress exists only on this page. Save the progress (JSON) or export a PDF or EPUB before leaving, or it will be lost.',
    'Sair sem salvar': 'Leave without saving',
    'Continuar aqui': 'Stay here',
  },
  'es-ES': {
    '💾 Salvar progresso (JSON)': '💾 Guardar progreso (JSON)',
    '💾 Abrir progresso salvo (JSON)': '💾 Abrir progreso guardado (JSON)',
    'Arquivo de progresso salvo': 'Archivo de progreso guardado',
    '▶ Continuar de onde parou ({atual} de {total})':
      '▶ Continuar donde lo dejaste ({atual} de {total})',
    'Progresso salvo: {x}': 'Progreso guardado: {x}',
    'Não foi possível salvar o progresso. {t}': 'No se pudo guardar el progreso. {t}',
    'Não foi possível abrir o progresso.': 'No se pudo abrir el progreso.',
    'Não há material para salvar.': 'No hay material para guardar.',
    'O arquivo de progresso é grande demais (limite de 5 MB).':
      'El archivo de progreso es demasiado grande (límite de 5 MB).',
    'O arquivo não é um JSON válido.': 'El archivo no es un JSON válido.',
    'Este arquivo não é um progresso salvo pelo Aprendendo Palavras.':
      'Este archivo no es un progreso guardado por Aprendendo Palavras.',
    'Este progresso foi salvo por outra versão do app e não pode ser aberto.':
      'Este progreso se guardó con otra versión de la app y no se puede abrir.',
    'O arquivo de progresso está incompleto ou corrompido.':
      'El archivo de progreso está incompleto o dañado.',
    'Sair sem salvar o progresso?': '¿Salir sin guardar el progreso?',
    'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.':
      'El progreso de esta sesión solo existe en esta página. Guarda el progreso (JSON) o exporta un PDF o EPUB antes de salir, o se perderá.',
    'Sair sem salvar': 'Salir sin guardar',
    'Continuar aqui': 'Seguir aquí',
  },
  'fr-FR': {
    '💾 Salvar progresso (JSON)': '💾 Enregistrer la progression (JSON)',
    '💾 Abrir progresso salvo (JSON)': '💾 Ouvrir une progression enregistrée (JSON)',
    'Arquivo de progresso salvo': 'Fichier de progression enregistré',
    '▶ Continuar de onde parou ({atual} de {total})':
      '▶ Reprendre là où vous vous êtes arrêté ({atual} sur {total})',
    'Progresso salvo: {x}': 'Progression enregistrée : {x}',
    'Não foi possível salvar o progresso. {t}': 'Impossible d’enregistrer la progression. {t}',
    'Não foi possível abrir o progresso.': 'Impossible d’ouvrir la progression.',
    'Não há material para salvar.': 'Il n’y a aucun contenu à enregistrer.',
    'O arquivo de progresso é grande demais (limite de 5 MB).':
      'Le fichier de progression est trop volumineux (limite de 5 Mo).',
    'O arquivo não é um JSON válido.': 'Le fichier n’est pas un JSON valide.',
    'Este arquivo não é um progresso salvo pelo Aprendendo Palavras.':
      'Ce fichier n’est pas une progression enregistrée par Aprendendo Palavras.',
    'Este progresso foi salvo por outra versão do app e não pode ser aberto.':
      'Cette progression a été enregistrée par une autre version de l’app et ne peut pas être ouverte.',
    'O arquivo de progresso está incompleto ou corrompido.':
      'Le fichier de progression est incomplet ou endommagé.',
    'Sair sem salvar o progresso?': 'Quitter sans enregistrer la progression ?',
    'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.':
      'La progression de cette session n’existe que sur cette page. Enregistrez la progression (JSON) ou exportez un PDF ou un EPUB avant de quitter, sinon elle sera perdue.',
    'Sair sem salvar': 'Quitter sans enregistrer',
    'Continuar aqui': 'Rester ici',
  },
  'ja-JP': {
    '💾 Salvar progresso (JSON)': '💾 進捗を保存（JSON）',
    '💾 Abrir progresso salvo (JSON)': '💾 保存した進捗を開く（JSON）',
    'Arquivo de progresso salvo': '保存した進捗ファイル',
    '▶ Continuar de onde parou ({atual} de {total})':
      '▶ 中断したところから続ける（{atual}／{total}）',
    'Progresso salvo: {x}': '進捗を保存しました：{x}',
    'Não foi possível salvar o progresso. {t}': '進捗を保存できませんでした。{t}',
    'Não foi possível abrir o progresso.': '進捗を開けませんでした。',
    'Não há material para salvar.': '保存する教材がありません。',
    'O arquivo de progresso é grande demais (limite de 5 MB).':
      '進捗ファイルが大きすぎます（上限 5 MB）。',
    'O arquivo não é um JSON válido.': 'ファイルが正しい JSON ではありません。',
    'Este arquivo não é um progresso salvo pelo Aprendendo Palavras.':
      'このファイルは Aprendendo Palavras で保存した進捗ではありません。',
    'Este progresso foi salvo por outra versão do app e não pode ser aberto.':
      'この進捗は別のバージョンのアプリで保存されたため、開けません。',
    'O arquivo de progresso está incompleto ou corrompido.':
      '進捗ファイルが不完全か、破損しています。',
    'Sair sem salvar o progresso?': '進捗を保存せずに移動しますか？',
    'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.':
      'このセッションの進捗はこのページにしかありません。移動する前に進捗（JSON）を保存するか、PDF または EPUB を書き出してください。そうしないと失われます。',
    'Sair sem salvar': '保存せずに移動',
    'Continuar aqui': 'このページに残る',
  },
  'zh-CN': {
    '💾 Salvar progresso (JSON)': '💾 保存进度（JSON）',
    '💾 Abrir progresso salvo (JSON)': '💾 打开已保存的进度（JSON）',
    'Arquivo de progresso salvo': '已保存的进度文件',
    '▶ Continuar de onde parou ({atual} de {total})': '▶ 从上次停下的地方继续（{atual}／{total}）',
    'Progresso salvo: {x}': '进度已保存：{x}',
    'Não foi possível salvar o progresso. {t}': '无法保存进度。{t}',
    'Não foi possível abrir o progresso.': '无法打开进度。',
    'Não há material para salvar.': '没有可保存的学习材料。',
    'O arquivo de progresso é grande demais (limite de 5 MB).': '进度文件太大（上限 5 MB）。',
    'O arquivo não é um JSON válido.': '该文件不是有效的 JSON。',
    'Este arquivo não é um progresso salvo pelo Aprendendo Palavras.':
      '该文件不是由 Aprendendo Palavras 保存的进度。',
    'Este progresso foi salvo por outra versão do app e não pode ser aberto.':
      '该进度由其他版本的应用保存，无法打开。',
    'O arquivo de progresso está incompleto ou corrompido.': '进度文件不完整或已损坏。',
    'Sair sem salvar o progresso?': '不保存进度就离开吗？',
    'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.':
      '本次学习的进度只存在于此页面。离开前请保存进度（JSON）或导出 PDF 或 EPUB，否则进度会丢失。',
    'Sair sem salvar': '不保存，直接离开',
    'Continuar aqui': '留在此页',
  },
  'ru-RU': {
    '💾 Salvar progresso (JSON)': '💾 Сохранить прогресс (JSON)',
    '💾 Abrir progresso salvo (JSON)': '💾 Открыть сохранённый прогресс (JSON)',
    'Arquivo de progresso salvo': 'Файл сохранённого прогресса',
    '▶ Continuar de onde parou ({atual} de {total})':
      '▶ Продолжить с места остановки ({atual} из {total})',
    'Progresso salvo: {x}': 'Прогресс сохранён: {x}',
    'Não foi possível salvar o progresso. {t}': 'Не удалось сохранить прогресс. {t}',
    'Não foi possível abrir o progresso.': 'Не удалось открыть прогресс.',
    'Não há material para salvar.': 'Нет материала для сохранения.',
    'O arquivo de progresso é grande demais (limite de 5 MB).':
      'Файл прогресса слишком большой (предел — 5 МБ).',
    'O arquivo não é um JSON válido.': 'Файл не является корректным JSON.',
    'Este arquivo não é um progresso salvo pelo Aprendendo Palavras.':
      'Этот файл не является прогрессом, сохранённым в Aprendendo Palavras.',
    'Este progresso foi salvo por outra versão do app e não pode ser aberto.':
      'Этот прогресс сохранён другой версией приложения и не может быть открыт.',
    'O arquivo de progresso está incompleto ou corrompido.':
      'Файл прогресса неполный или повреждён.',
    'Sair sem salvar o progresso?': 'Уйти, не сохранив прогресс?',
    'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.':
      'Прогресс этого занятия есть только на этой странице. Перед уходом сохраните прогресс (JSON) или экспортируйте PDF или EPUB, иначе он будет потерян.',
    'Sair sem salvar': 'Уйти без сохранения',
    'Continuar aqui': 'Остаться здесь',
  },
  'it-IT': {
    '💾 Salvar progresso (JSON)': '💾 Salva i progressi (JSON)',
    '💾 Abrir progresso salvo (JSON)': '💾 Apri progressi salvati (JSON)',
    'Arquivo de progresso salvo': 'File dei progressi salvati',
    '▶ Continuar de onde parou ({atual} de {total})':
      '▶ Riprendi da dove avevi lasciato ({atual} di {total})',
    'Progresso salvo: {x}': 'Progressi salvati: {x}',
    'Não foi possível salvar o progresso. {t}': 'Impossibile salvare i progressi. {t}',
    'Não foi possível abrir o progresso.': 'Impossibile aprire i progressi.',
    'Não há material para salvar.': 'Non c’è materiale da salvare.',
    'O arquivo de progresso é grande demais (limite de 5 MB).':
      'Il file dei progressi è troppo grande (limite di 5 MB).',
    'O arquivo não é um JSON válido.': 'Il file non è un JSON valido.',
    'Este arquivo não é um progresso salvo pelo Aprendendo Palavras.':
      'Questo file non contiene progressi salvati da Aprendendo Palavras.',
    'Este progresso foi salvo por outra versão do app e não pode ser aberto.':
      'Questi progressi sono stati salvati da un’altra versione dell’app e non possono essere aperti.',
    'O arquivo de progresso está incompleto ou corrompido.':
      'Il file dei progressi è incompleto o danneggiato.',
    'Sair sem salvar o progresso?': 'Uscire senza salvare i progressi?',
    'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.':
      'I progressi di questa sessione esistono solo in questa pagina. Salva i progressi (JSON) o esporta un PDF o un EPUB prima di uscire, altrimenti andranno persi.',
    'Sair sem salvar': 'Esci senza salvare',
    'Continuar aqui': 'Resta qui',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_PROGRESSO)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Caderno de Estudos: PDF, EPUB, tela Revisar e mensagens de validação. */
const ROTULOS_CADERNO = {
  'en-US': {
    'Caderno de Estudos': 'Study Notebook',
    'Criado por': 'Created by',
    Idioma: 'Language',
    'Criado em': 'Created on',
    'Atualizado em': 'Updated on',
    'Versão do conteúdo': 'Content version',
    Lições: 'Lessons',
    'Lição {n}': 'Lesson {n}',
    Etapa: 'Stage',
    Intervalo: 'Interval',
    dia: 'day',
    dias: 'days',
    Capa: 'Cover',
    'Cadernos abertos ({n})': 'Open notebooks ({n})',
    'Limpar cadernos': 'Clear notebooks',
    '{n} lições': '{n} lessons',
    '1 lição': '1 lesson',
    'Versão {n}': 'Version {n}',
    'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.':
      'The cover image could not be used. The PDF was created with the default cover.',
    'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.':
      'The cover image could not be used. The EPUB was created with the default cover.',
    'O arquivo do Caderno é grande demais (limite de 20 MB).':
      'The notebook file is too large (20 MB limit).',
    'O arquivo não é um JSON válido.': 'The file is not valid JSON.',
    'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.':
      'This file is not an Aprendendo Palavras study notebook.',
    'Este Caderno foi salvo por outra versão do app e não pode ser aberto.':
      'This notebook was saved by another version of the app and cannot be opened.',
    'O Caderno está incompleto ou corrompido.': 'The notebook is incomplete or corrupted.',
    'O Caderno precisa de um título.': 'The notebook needs a title.',
    'O idioma do Caderno não é suportado.': 'The notebook language is not supported.',
    'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.':
      'The cover image must be PNG, JPEG or WebP, up to 2 MB.',
    'O Caderno precisa ter pelo menos uma lição.': 'The notebook must have at least one lesson.',
    'O Caderno chegou ao limite de 500 lições.':
      'The notebook has reached the limit of 500 lessons.',
    'A lição do Caderno está incompleta ou corrompida.':
      'The notebook lesson is incomplete or corrupted.',
    'O conteúdo da lição está vazio ou corrompido.': 'The lesson content is empty or corrupted.',
    'Data inválida. Use o formato AAAA-MM-DD.': 'Invalid date. Use the YYYY-MM-DD format.',
    'Etapa de revisão inválida.': 'Invalid review stage.',
    'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).':
      'Say whether the review was correct (true or false).',
  },
  'es-ES': {
    'Caderno de Estudos': 'Cuaderno de estudio',
    'Criado por': 'Creado por',
    Idioma: 'Idioma',
    'Criado em': 'Creado el',
    'Atualizado em': 'Actualizado el',
    'Versão do conteúdo': 'Versión del contenido',
    Lições: 'Lecciones',
    'Lição {n}': 'Lección {n}',
    Etapa: 'Etapa',
    Intervalo: 'Intervalo',
    dia: 'día',
    dias: 'días',
    Capa: 'Portada',
    'Cadernos abertos ({n})': 'Cuadernos abiertos ({n})',
    'Limpar cadernos': 'Limpiar cuadernos',
    '{n} lições': '{n} lecciones',
    '1 lição': '1 lección',
    'Versão {n}': 'Versión {n}',
    'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.':
      'No se pudo usar la imagen de portada. El PDF se generó con la portada predeterminada.',
    'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.':
      'No se pudo usar la imagen de portada. El EPUB se generó con la portada predeterminada.',
    'O arquivo do Caderno é grande demais (limite de 20 MB).':
      'El archivo del cuaderno es demasiado grande (límite de 20 MB).',
    'O arquivo não é um JSON válido.': 'El archivo no es un JSON válido.',
    'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.':
      'Este archivo no es un cuaderno de estudio de Aprendendo Palavras.',
    'Este Caderno foi salvo por outra versão do app e não pode ser aberto.':
      'Este cuaderno se guardó con otra versión de la app y no se puede abrir.',
    'O Caderno está incompleto ou corrompido.': 'El cuaderno está incompleto o dañado.',
    'O Caderno precisa de um título.': 'El cuaderno necesita un título.',
    'O idioma do Caderno não é suportado.': 'El idioma del cuaderno no es compatible.',
    'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.':
      'La imagen de portada debe ser PNG, JPEG o WebP de hasta 2 MB.',
    'O Caderno precisa ter pelo menos uma lição.': 'El cuaderno debe tener al menos una lección.',
    'O Caderno chegou ao limite de 500 lições.': 'El cuaderno llegó al límite de 500 lecciones.',
    'A lição do Caderno está incompleta ou corrompida.':
      'La lección del cuaderno está incompleta o dañada.',
    'O conteúdo da lição está vazio ou corrompido.':
      'El contenido de la lección está vacío o dañado.',
    'Data inválida. Use o formato AAAA-MM-DD.': 'Fecha no válida. Usa el formato AAAA-MM-DD.',
    'Etapa de revisão inválida.': 'Etapa de repaso no válida.',
    'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).':
      'Indica si el repaso fue correcto (verdadero o falso).',
  },
  'fr-FR': {
    'Caderno de Estudos': "Cahier d'étude",
    'Criado por': 'Créé par',
    Idioma: 'Langue',
    'Criado em': 'Créé le',
    'Atualizado em': 'Mis à jour le',
    'Versão do conteúdo': 'Version du contenu',
    Lições: 'Leçons',
    'Lição {n}': 'Leçon {n}',
    Etapa: 'Étape',
    Intervalo: 'Intervalle',
    dia: 'jour',
    dias: 'jours',
    Capa: 'Couverture',
    'Cadernos abertos ({n})': 'Cahiers ouverts ({n})',
    'Limpar cadernos': 'Vider les cahiers',
    '{n} lições': '{n} leçons',
    '1 lição': '1 leçon',
    'Versão {n}': 'Version {n}',
    'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.':
      "L'image de couverture n'a pas pu être utilisée. Le PDF a été créé avec la couverture par défaut.",
    'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.':
      "L'image de couverture n'a pas pu être utilisée. L'EPUB a été créé avec la couverture par défaut.",
    'O arquivo do Caderno é grande demais (limite de 20 MB).':
      'Le fichier du cahier est trop volumineux (limite de 20 Mo).',
    'O arquivo não é um JSON válido.': "Le fichier n'est pas un JSON valide.",
    'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.':
      "Ce fichier n'est pas un cahier d'étude d'Aprendendo Palavras.",
    'Este Caderno foi salvo por outra versão do app e não pode ser aberto.':
      "Ce cahier a été enregistré par une autre version de l'app et ne peut pas être ouvert.",
    'O Caderno está incompleto ou corrompido.': 'Le cahier est incomplet ou endommagé.',
    'O Caderno precisa de um título.': 'Le cahier doit avoir un titre.',
    'O idioma do Caderno não é suportado.': "La langue du cahier n'est pas prise en charge.",
    'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.':
      "L'image de couverture doit être en PNG, JPEG ou WebP, jusqu'à 2 Mo.",
    'O Caderno precisa ter pelo menos uma lição.': 'Le cahier doit contenir au moins une leçon.',
    'O Caderno chegou ao limite de 500 lições.': 'Le cahier a atteint la limite de 500 leçons.',
    'A lição do Caderno está incompleta ou corrompida.':
      'La leçon du cahier est incomplète ou endommagée.',
    'O conteúdo da lição está vazio ou corrompido.':
      'Le contenu de la leçon est vide ou endommagé.',
    'Data inválida. Use o formato AAAA-MM-DD.': 'Date invalide. Utilisez le format AAAA-MM-JJ.',
    'Etapa de revisão inválida.': 'Étape de révision invalide.',
    'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).':
      'Indiquez si la révision a été réussie (vrai ou faux).',
  },
  'ja-JP': {
    'Caderno de Estudos': '学習ノート',
    'Criado por': '作成者',
    Idioma: '言語',
    'Criado em': '作成日',
    'Atualizado em': '更新日',
    'Versão do conteúdo': '内容のバージョン',
    Lições: 'レッスン数',
    'Lição {n}': 'レッスン {n}',
    Etapa: '段階',
    Intervalo: '間隔',
    dia: '日',
    dias: '日',
    Capa: '表紙',
    'Cadernos abertos ({n})': '開いているノート（{n}）',
    'Limpar cadernos': 'ノートをクリア',
    '{n} lições': '{n} レッスン',
    '1 lição': '1 レッスン',
    'Versão {n}': 'バージョン {n}',
    'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.':
      '表紙の画像を使用できませんでした。PDF は標準の表紙で作成されました。',
    'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.':
      '表紙の画像を使用できませんでした。EPUB は標準の表紙で作成されました。',
    'O arquivo do Caderno é grande demais (limite de 20 MB).':
      'ノートのファイルが大きすぎます（上限 20 MB）。',
    'O arquivo não é um JSON válido.': 'ファイルが有効な JSON ではありません。',
    'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.':
      'このファイルは Aprendendo Palavras の学習ノートではありません。',
    'Este Caderno foi salvo por outra versão do app e não pode ser aberto.':
      'このノートは別のバージョンのアプリで保存されたため、開けません。',
    'O Caderno está incompleto ou corrompido.': 'ノートが不完全か、破損しています。',
    'O Caderno precisa de um título.': 'ノートにはタイトルが必要です。',
    'O idioma do Caderno não é suportado.': 'ノートの言語はサポートされていません。',
    'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.':
      '表紙の画像は 2 MB までの PNG、JPEG、WebP にしてください。',
    'O Caderno precisa ter pelo menos uma lição.':
      'ノートには少なくとも 1 つのレッスンが必要です。',
    'O Caderno chegou ao limite de 500 lições.': 'ノートのレッスン数が上限の 500 に達しました。',
    'A lição do Caderno está incompleta ou corrompida.':
      'ノートのレッスンが不完全か、破損しています。',
    'O conteúdo da lição está vazio ou corrompido.': 'レッスンの内容が空か、破損しています。',
    'Data inválida. Use o formato AAAA-MM-DD.':
      '日付が無効です。YYYY-MM-DD の形式を使ってください。',
    'Etapa de revisão inválida.': '復習の段階が無効です。',
    'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).':
      '復習が正解だったかどうか（true または false）を指定してください。',
  },
  'zh-CN': {
    'Caderno de Estudos': '学习笔记本',
    'Criado por': '创建者',
    Idioma: '语言',
    'Criado em': '创建于',
    'Atualizado em': '更新于',
    'Versão do conteúdo': '内容版本',
    Lições: '课数',
    'Lição {n}': '第 {n} 课',
    Etapa: '阶段',
    Intervalo: '间隔',
    dia: '天',
    dias: '天',
    Capa: '封面',
    'Cadernos abertos ({n})': '已打开的笔记本（{n}）',
    'Limpar cadernos': '清空笔记本',
    '{n} lições': '{n} 课',
    '1 lição': '1 课',
    'Versão {n}': '版本 {n}',
    'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.':
      '无法使用封面图片。PDF 已使用默认封面生成。',
    'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.':
      '无法使用封面图片。EPUB 已使用默认封面生成。',
    'O arquivo do Caderno é grande demais (limite de 20 MB).': '笔记本文件太大（上限 20 MB）。',
    'O arquivo não é um JSON válido.': '该文件不是有效的 JSON。',
    'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.':
      '该文件不是 Aprendendo Palavras 的学习笔记本。',
    'Este Caderno foi salvo por outra versão do app e não pode ser aberto.':
      '该笔记本由其他版本的应用保存，无法打开。',
    'O Caderno está incompleto ou corrompido.': '笔记本不完整或已损坏。',
    'O Caderno precisa de um título.': '笔记本需要标题。',
    'O idioma do Caderno não é suportado.': '不支持该笔记本的语言。',
    'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.':
      '封面图片必须是 PNG、JPEG 或 WebP，且不超过 2 MB。',
    'O Caderno precisa ter pelo menos uma lição.': '笔记本至少需要一课。',
    'O Caderno chegou ao limite de 500 lições.': '笔记本已达到 500 课的上限。',
    'A lição do Caderno está incompleta ou corrompida.': '笔记本中的课不完整或已损坏。',
    'O conteúdo da lição está vazio ou corrompido.': '课的内容为空或已损坏。',
    'Data inválida. Use o formato AAAA-MM-DD.': '日期无效。请使用 YYYY-MM-DD 格式。',
    'Etapa de revisão inválida.': '复习阶段无效。',
    'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).':
      '请说明复习是否答对（true 或 false）。',
  },
  'ru-RU': {
    'Caderno de Estudos': 'Учебная тетрадь',
    'Criado por': 'Автор',
    Idioma: 'Язык',
    'Criado em': 'Создано',
    'Atualizado em': 'Обновлено',
    'Versão do conteúdo': 'Версия содержания',
    Lições: 'Уроки',
    'Lição {n}': 'Урок {n}',
    Etapa: 'Этап',
    Intervalo: 'Интервал',
    dia: 'день',
    dias: 'дн.',
    Capa: 'Обложка',
    'Cadernos abertos ({n})': 'Открытые тетради ({n})',
    'Limpar cadernos': 'Очистить тетради',
    '{n} lições': 'Уроков: {n}',
    '1 lição': '1 урок',
    'Versão {n}': 'Версия {n}',
    'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.':
      'Не удалось использовать изображение обложки. PDF создан со стандартной обложкой.',
    'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.':
      'Не удалось использовать изображение обложки. EPUB создан со стандартной обложкой.',
    'O arquivo do Caderno é grande demais (limite de 20 MB).':
      'Файл тетради слишком большой (не более 20 МБ).',
    'O arquivo não é um JSON válido.': 'Файл не является корректным JSON.',
    'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.':
      'Этот файл не является учебной тетрадью Aprendendo Palavras.',
    'Este Caderno foi salvo por outra versão do app e não pode ser aberto.':
      'Эта тетрадь сохранена другой версией приложения и не может быть открыта.',
    'O Caderno está incompleto ou corrompido.': 'Тетрадь неполная или повреждена.',
    'O Caderno precisa de um título.': 'У тетради должно быть название.',
    'O idioma do Caderno não é suportado.': 'Язык тетради не поддерживается.',
    'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.':
      'Обложка должна быть в формате PNG, JPEG или WebP, не более 2 МБ.',
    'O Caderno precisa ter pelo menos uma lição.': 'В тетради должен быть хотя бы один урок.',
    'O Caderno chegou ao limite de 500 lições.': 'В тетради достигнут предел в 500 уроков.',
    'A lição do Caderno está incompleta ou corrompida.': 'Урок тетради неполный или повреждён.',
    'O conteúdo da lição está vazio ou corrompido.': 'Содержимое урока пустое или повреждено.',
    'Data inválida. Use o formato AAAA-MM-DD.': 'Неверная дата. Используйте формат ГГГГ-ММ-ДД.',
    'Etapa de revisão inválida.': 'Неверный этап повторения.',
    'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).':
      'Укажите, было ли повторение успешным (true или false).',
  },
  'it-IT': {
    'Caderno de Estudos': 'Quaderno di studio',
    'Criado por': 'Creato da',
    Idioma: 'Lingua',
    'Criado em': 'Creato il',
    'Atualizado em': 'Aggiornato il',
    'Versão do conteúdo': 'Versione del contenuto',
    Lições: 'Lezioni',
    'Lição {n}': 'Lezione {n}',
    Etapa: 'Fase',
    Intervalo: 'Intervallo',
    dia: 'giorno',
    dias: 'giorni',
    Capa: 'Copertina',
    'Cadernos abertos ({n})': 'Quaderni aperti ({n})',
    'Limpar cadernos': 'Svuota quaderni',
    '{n} lições': '{n} lezioni',
    '1 lição': '1 lezione',
    'Versão {n}': 'Versione {n}',
    'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.':
      "Non è stato possibile usare l'immagine di copertina. Il PDF è stato creato con la copertina predefinita.",
    'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.':
      "Non è stato possibile usare l'immagine di copertina. L'EPUB è stato creato con la copertina predefinita.",
    'O arquivo do Caderno é grande demais (limite de 20 MB).':
      'Il file del quaderno è troppo grande (limite di 20 MB).',
    'O arquivo não é um JSON válido.': 'Il file non è un JSON valido.',
    'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.':
      'Questo file non è un quaderno di studio di Aprendendo Palavras.',
    'Este Caderno foi salvo por outra versão do app e não pode ser aberto.':
      "Questo quaderno è stato salvato da un'altra versione dell'app e non può essere aperto.",
    'O Caderno está incompleto ou corrompido.': 'Il quaderno è incompleto o danneggiato.',
    'O Caderno precisa de um título.': 'Il quaderno deve avere un titolo.',
    'O idioma do Caderno não é suportado.': 'La lingua del quaderno non è supportata.',
    'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.':
      "L'immagine di copertina deve essere PNG, JPEG o WebP fino a 2 MB.",
    'O Caderno precisa ter pelo menos uma lição.': 'Il quaderno deve avere almeno una lezione.',
    'O Caderno chegou ao limite de 500 lições.':
      'Il quaderno ha raggiunto il limite di 500 lezioni.',
    'A lição do Caderno está incompleta ou corrompida.':
      'La lezione del quaderno è incompleta o danneggiata.',
    'O conteúdo da lição está vazio ou corrompido.':
      'Il contenuto della lezione è vuoto o danneggiato.',
    'Data inválida. Use o formato AAAA-MM-DD.': 'Data non valida. Usa il formato AAAA-MM-GG.',
    'Etapa de revisão inválida.': 'Fase di ripasso non valida.',
    'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).':
      'Indica se il ripasso è stato corretto (vero o falso).',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_CADERNO)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Painel de estudo do Caderno (P9b): validação do histórico, status e avisos de pendentes. */
const ROTULOS_PAINEL = {
  'en-US': {
    'Hora inválida. Use o formato HH:MM.': 'Invalid time. Use the HH:MM format.',
    'O histórico de dias de estudo está incompleto ou corrompido.':
      'The study day history is incomplete or corrupted.',
    'Dia de estudo adicionado, mas revisões em atraso': 'Study day added, but reviews are overdue',
    'Dia de estudo adicionado, mas revisões para hoje':
      'Study day added, but reviews are due today',
    'Dia de estudo adicionado e zero lições para revisar':
      'Study day added and zero lessons to review',
    'Sem estudo hoje e com revisões em atraso': 'No study today and reviews are overdue',
    'Sem estudo hoje e com revisões para hoje': 'No study today and reviews are due today',
    'Sem estudo hoje e zero lições para revisar': 'No study today and zero lessons to review',
    'Lição nova adicionada, mas falta revisar 1 lição':
      'New lesson added, but 1 lesson still needs review',
    'Lição nova adicionada, mas falta revisar {n} lições':
      'New lesson added, but {n} lessons still need review',
    'Lição editada, mas falta revisar 1 lição': 'Lesson edited, but 1 lesson still needs review',
    'Lição editada, mas falta revisar {n} lições':
      'Lesson edited, but {n} lessons still need review',
  },
  'es-ES': {
    'Hora inválida. Use o formato HH:MM.': 'Hora no válida. Usa el formato HH:MM.',
    'O histórico de dias de estudo está incompleto ou corrompido.':
      'El historial de días de estudio está incompleto o dañado.',
    'Dia de estudo adicionado, mas revisões em atraso':
      'Día de estudio añadido, pero hay repasos atrasados',
    'Dia de estudo adicionado, mas revisões para hoje':
      'Día de estudio añadido, pero hay repasos para hoy',
    'Dia de estudo adicionado e zero lições para revisar':
      'Día de estudio añadido y cero lecciones para repasar',
    'Sem estudo hoje e com revisões em atraso': 'Sin estudio hoy y con repasos atrasados',
    'Sem estudo hoje e com revisões para hoje': 'Sin estudio hoy y con repasos para hoy',
    'Sem estudo hoje e zero lições para revisar': 'Sin estudio hoy y cero lecciones para repasar',
    'Lição nova adicionada, mas falta revisar 1 lição':
      'Lección nueva añadida, pero falta repasar 1 lección',
    'Lição nova adicionada, mas falta revisar {n} lições':
      'Lección nueva añadida, pero faltan por repasar {n} lecciones',
    'Lição editada, mas falta revisar 1 lição': 'Lección editada, pero falta repasar 1 lección',
    'Lição editada, mas falta revisar {n} lições':
      'Lección editada, pero faltan por repasar {n} lecciones',
  },
  'fr-FR': {
    'Hora inválida. Use o formato HH:MM.': 'Heure invalide. Utilisez le format HH:MM.',
    'O histórico de dias de estudo está incompleto ou corrompido.':
      "L'historique des jours d'étude est incomplet ou endommagé.",
    'Dia de estudo adicionado, mas revisões em atraso':
      "Jour d'étude ajouté, mais des révisions sont en retard",
    'Dia de estudo adicionado, mas revisões para hoje':
      "Jour d'étude ajouté, mais des révisions sont prévues aujourd'hui",
    'Dia de estudo adicionado e zero lições para revisar':
      "Jour d'étude ajouté et aucune leçon à réviser",
    'Sem estudo hoje e com revisões em atraso':
      "Pas d'étude aujourd'hui et des révisions en retard",
    'Sem estudo hoje e com revisões para hoje':
      "Pas d'étude aujourd'hui et des révisions prévues aujourd'hui",
    'Sem estudo hoje e zero lições para revisar':
      "Pas d'étude aujourd'hui et aucune leçon à réviser",
    'Lição nova adicionada, mas falta revisar 1 lição':
      'Nouvelle leçon ajoutée, mais il reste 1 leçon à réviser',
    'Lição nova adicionada, mas falta revisar {n} lições':
      'Nouvelle leçon ajoutée, mais il reste {n} leçons à réviser',
    'Lição editada, mas falta revisar 1 lição': 'Leçon modifiée, mais il reste 1 leçon à réviser',
    'Lição editada, mas falta revisar {n} lições':
      'Leçon modifiée, mais il reste {n} leçons à réviser',
  },
  'ja-JP': {
    'Hora inválida. Use o formato HH:MM.': '時刻が無効です。HH:MM 形式で入力してください。',
    'O histórico de dias de estudo está incompleto ou corrompido.':
      '学習日の履歴が不完全か、破損しています。',
    'Dia de estudo adicionado, mas revisões em atraso':
      '学習日を追加しました。ただし、遅れている復習があります',
    'Dia de estudo adicionado, mas revisões para hoje':
      '学習日を追加しました。ただし、今日の復習があります',
    'Dia de estudo adicionado e zero lições para revisar':
      '学習日を追加しました。復習するレッスンはありません',
    'Sem estudo hoje e com revisões em atraso':
      '今日はまだ学習していません。遅れている復習があります',
    'Sem estudo hoje e com revisões para hoje': '今日はまだ学習していません。今日の復習があります',
    'Sem estudo hoje e zero lições para revisar':
      '今日はまだ学習していません。復習するレッスンはありません',
    'Lição nova adicionada, mas falta revisar 1 lição':
      '新しいレッスンを追加しました。ただし、復習が必要なレッスンがあと 1 つあります',
    'Lição nova adicionada, mas falta revisar {n} lições':
      '新しいレッスンを追加しました。ただし、復習が必要なレッスンがあと {n} つあります',
    'Lição editada, mas falta revisar 1 lição':
      'レッスンを編集しました。ただし、復習が必要なレッスンがあと 1 つあります',
    'Lição editada, mas falta revisar {n} lições':
      'レッスンを編集しました。ただし、復習が必要なレッスンがあと {n} つあります',
  },
  'zh-CN': {
    'Hora inválida. Use o formato HH:MM.': '时间无效。请使用 HH:MM 格式。',
    'O histórico de dias de estudo está incompleto ou corrompido.': '学习日记录不完整或已损坏。',
    'Dia de estudo adicionado, mas revisões em atraso': '已添加学习日，但有逾期的复习',
    'Dia de estudo adicionado, mas revisões para hoje': '已添加学习日，但今天有待复习的课',
    'Dia de estudo adicionado e zero lições para revisar': '已添加学习日，没有需要复习的课',
    'Sem estudo hoje e com revisões em atraso': '今天尚未学习，且有逾期的复习',
    'Sem estudo hoje e com revisões para hoje': '今天尚未学习，且今天有待复习的课',
    'Sem estudo hoje e zero lições para revisar': '今天尚未学习，没有需要复习的课',
    'Lição nova adicionada, mas falta revisar 1 lição': '已添加新课，但还有 1 课需要复习',
    'Lição nova adicionada, mas falta revisar {n} lições': '已添加新课，但还有 {n} 课需要复习',
    'Lição editada, mas falta revisar 1 lição': '已编辑这一课，但还有 1 课需要复习',
    'Lição editada, mas falta revisar {n} lições': '已编辑这一课，但还有 {n} 课需要复习',
  },
  'ru-RU': {
    'Hora inválida. Use o formato HH:MM.': 'Неверное время. Используйте формат ЧЧ:ММ.',
    'O histórico de dias de estudo está incompleto ou corrompido.':
      'История учебных дней неполная или повреждена.',
    'Dia de estudo adicionado, mas revisões em atraso':
      'Учебный день добавлен, но есть просроченные повторения',
    'Dia de estudo adicionado, mas revisões para hoje':
      'Учебный день добавлен, но есть повторения на сегодня',
    'Dia de estudo adicionado e zero lições para revisar':
      'Учебный день добавлен, уроков для повторения нет',
    'Sem estudo hoje e com revisões em atraso':
      'Сегодня учёбы не было, есть просроченные повторения',
    'Sem estudo hoje e com revisões para hoje': 'Сегодня учёбы не было, есть повторения на сегодня',
    'Sem estudo hoje e zero lições para revisar':
      'Сегодня учёбы не было, уроков для повторения нет',
    'Lição nova adicionada, mas falta revisar 1 lição':
      'Новый урок добавлен, но остался 1 урок для повторения',
    'Lição nova adicionada, mas falta revisar {n} lições':
      'Новый урок добавлен, но остались уроки для повторения: {n}',
    'Lição editada, mas falta revisar 1 lição': 'Урок изменён, но остался 1 урок для повторения',
    'Lição editada, mas falta revisar {n} lições':
      'Урок изменён, но остались уроки для повторения: {n}',
  },
  'it-IT': {
    'Hora inválida. Use o formato HH:MM.': 'Ora non valida. Usa il formato HH:MM.',
    'O histórico de dias de estudo está incompleto ou corrompido.':
      'Lo storico dei giorni di studio è incompleto o danneggiato.',
    'Dia de estudo adicionado, mas revisões em atraso':
      'Giorno di studio aggiunto, ma ci sono ripassi in ritardo',
    'Dia de estudo adicionado, mas revisões para hoje':
      'Giorno di studio aggiunto, ma ci sono ripassi per oggi',
    'Dia de estudo adicionado e zero lições para revisar':
      'Giorno di studio aggiunto e nessuna lezione da ripassare',
    'Sem estudo hoje e com revisões em atraso': 'Nessuno studio oggi e ripassi in ritardo',
    'Sem estudo hoje e com revisões para hoje': 'Nessuno studio oggi e ripassi per oggi',
    'Sem estudo hoje e zero lições para revisar':
      'Nessuno studio oggi e nessuna lezione da ripassare',
    'Lição nova adicionada, mas falta revisar 1 lição':
      'Nuova lezione aggiunta, ma manca da ripassare 1 lezione',
    'Lição nova adicionada, mas falta revisar {n} lições':
      'Nuova lezione aggiunta, ma mancano da ripassare {n} lezioni',
    'Lição editada, mas falta revisar 1 lição':
      'Lezione modificata, ma manca da ripassare 1 lezione',
    'Lição editada, mas falta revisar {n} lições':
      'Lezione modificata, ma mancano da ripassare {n} lezioni',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_PAINEL)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Painel de estudo no PDF, no EPUB e na lista "Cadernos abertos" (P9b). */
const ROTULOS_PAINEL_ARQUIVOS = {
  'en-US': {
    'Painel de estudo': 'Study panel',
    'Situação em {data}': 'Status as of {data}',
    'O arquivo não se atualiza sozinho: as informações valem para essa data.':
      'The file does not update itself: the information is valid for that date.',
    'Sobre o Caderno': 'About the notebook',
    Estudo: 'Study',
    'Última revisão no app': 'Last review in the app',
    'Nenhuma revisão concluída no app': 'No review completed in the app',
    'Sequência atual': 'Current streak',
    Recorde: 'Record',
    'Total de dias de estudo': 'Total study days',
    'Estudo interrompido em': 'Study interrupted on',
    'Aberturas do arquivo fora do app não são registradas.':
      'Opening the file outside the app is not recorded.',
    Revisões: 'Reviews',
    'Status do caderno': 'Notebook status',
    Atrasadas: 'Overdue',
    'Para hoje': 'Due today',
    'Nenhuma revisão futura': 'No upcoming review',
    'Hoje não tem nada para revisar': 'Nothing to review today',
    'Hoje você precisa revisar 1 lição': 'Today you need to review 1 lesson',
    'Hoje você precisa revisar 1 lição, e ela está atrasada':
      'Today you need to review 1 lesson, and it is overdue',
    'Hoje você precisa revisar {n} lições': 'Today you need to review {n} lessons',
    'Hoje você precisa revisar {total} lições, 1 delas atrasada':
      'Today you need to review {total} lessons, 1 of them overdue',
    'Hoje você precisa revisar {total} lições, {n} delas atrasadas':
      'Today you need to review {total} lessons, {n} of them overdue',
    'Sequência atual: 1 dia': 'Current streak: 1 day',
    'Sequência atual: {n} dias': 'Current streak: {n} days',
    'Recorde: 1 dia': 'Record: 1 day',
    'Recorde: {n} dias': 'Record: {n} days',
  },
  'es-ES': {
    'Painel de estudo': 'Panel de estudio',
    'Situação em {data}': 'Situación a fecha de {data}',
    'O arquivo não se atualiza sozinho: as informações valem para essa data.':
      'El archivo no se actualiza solo: la información vale para esa fecha.',
    'Sobre o Caderno': 'Sobre el cuaderno',
    Estudo: 'Estudio',
    'Última revisão no app': 'Último repaso en la app',
    'Nenhuma revisão concluída no app': 'Ningún repaso completado en la app',
    'Sequência atual': 'Racha actual',
    Recorde: 'Récord',
    'Total de dias de estudo': 'Total de días de estudio',
    'Estudo interrompido em': 'Estudio interrumpido el',
    'Aberturas do arquivo fora do app não são registradas.':
      'Las aperturas del archivo fuera de la app no se registran.',
    Revisões: 'Repasos',
    'Status do caderno': 'Estado del cuaderno',
    Atrasadas: 'Atrasados',
    'Para hoje': 'Para hoy',
    'Nenhuma revisão futura': 'Ningún repaso próximo',
    'Hoje não tem nada para revisar': 'Hoy no hay nada para repasar',
    'Hoje você precisa revisar 1 lição': 'Hoy tienes que repasar 1 lección',
    'Hoje você precisa revisar 1 lição, e ela está atrasada':
      'Hoy tienes que repasar 1 lección, y está atrasada',
    'Hoje você precisa revisar {n} lições': 'Hoy tienes que repasar {n} lecciones',
    'Hoje você precisa revisar {total} lições, 1 delas atrasada':
      'Hoy tienes que repasar {total} lecciones, 1 de ellas atrasada',
    'Hoje você precisa revisar {total} lições, {n} delas atrasadas':
      'Hoy tienes que repasar {total} lecciones, {n} de ellas atrasadas',
    'Sequência atual: 1 dia': 'Racha actual: 1 día',
    'Sequência atual: {n} dias': 'Racha actual: {n} días',
    'Recorde: 1 dia': 'Récord: 1 día',
    'Recorde: {n} dias': 'Récord: {n} días',
  },
  'fr-FR': {
    'Painel de estudo': "Tableau d'étude",
    'Situação em {data}': 'Situation en date du {data}',
    'O arquivo não se atualiza sozinho: as informações valem para essa data.':
      'Le fichier ne se met pas à jour tout seul : les informations valent pour cette date.',
    'Sobre o Caderno': 'À propos du cahier',
    Estudo: 'Étude',
    'Última revisão no app': "Dernière révision dans l'app",
    'Nenhuma revisão concluída no app': "Aucune révision terminée dans l'app",
    'Sequência atual': 'Série actuelle',
    Recorde: 'Record',
    'Total de dias de estudo': "Total des jours d'étude",
    'Estudo interrompido em': 'Étude interrompue le',
    'Aberturas do arquivo fora do app não são registradas.':
      "Les ouvertures du fichier en dehors de l'app ne sont pas enregistrées.",
    Revisões: 'Révisions',
    'Status do caderno': 'État du cahier',
    Atrasadas: 'En retard',
    'Para hoje': "Pour aujourd'hui",
    'Nenhuma revisão futura': 'Aucune révision à venir',
    'Hoje não tem nada para revisar': "Rien à réviser aujourd'hui",
    'Hoje você precisa revisar 1 lição': "Aujourd'hui, vous devez réviser 1 leçon",
    'Hoje você precisa revisar 1 lição, e ela está atrasada':
      "Aujourd'hui, vous devez réviser 1 leçon, et elle est en retard",
    'Hoje você precisa revisar {n} lições': "Aujourd'hui, vous devez réviser {n} leçons",
    'Hoje você precisa revisar {total} lições, 1 delas atrasada':
      "Aujourd'hui, vous devez réviser {total} leçons, dont 1 en retard",
    'Hoje você precisa revisar {total} lições, {n} delas atrasadas':
      "Aujourd'hui, vous devez réviser {total} leçons, dont {n} en retard",
    'Sequência atual: 1 dia': 'Série actuelle : 1 jour',
    'Sequência atual: {n} dias': 'Série actuelle : {n} jours',
    'Recorde: 1 dia': 'Record : 1 jour',
    'Recorde: {n} dias': 'Record : {n} jours',
  },
  'ja-JP': {
    'Painel de estudo': '学習パネル',
    'Situação em {data}': '{data} 時点の状況',
    'O arquivo não se atualiza sozinho: as informações valem para essa data.':
      'ファイルは自動では更新されません。情報はこの日付時点のものです。',
    'Sobre o Caderno': 'ノートについて',
    Estudo: '学習',
    'Última revisão no app': 'アプリでの最後の復習',
    'Nenhuma revisão concluída no app': 'アプリで完了した復習はありません',
    'Sequência atual': '現在の連続日数',
    Recorde: '最長記録',
    'Total de dias de estudo': '学習日の合計',
    'Estudo interrompido em': '学習が途切れた日',
    'Aberturas do arquivo fora do app não são registradas.':
      'アプリ以外でファイルを開いても記録されません。',
    Revisões: '復習',
    'Status do caderno': 'ノートの状況',
    Atrasadas: '遅れている復習',
    'Para hoje': '今日の復習',
    'Nenhuma revisão futura': '今後の復習はありません',
    'Hoje não tem nada para revisar': '今日は復習するものがありません',
    'Hoje você precisa revisar 1 lição': '今日は 1 レッスンを復習する必要があります',
    'Hoje você precisa revisar 1 lição, e ela está atrasada':
      '今日は 1 レッスンを復習する必要があります（遅れています）',
    'Hoje você precisa revisar {n} lições': '今日は {n} レッスンを復習する必要があります',
    'Hoje você precisa revisar {total} lições, 1 delas atrasada':
      '今日は {total} レッスンを復習する必要があります（うち 1 レッスンが遅れています）',
    'Hoje você precisa revisar {total} lições, {n} delas atrasadas':
      '今日は {total} レッスンを復習する必要があります（うち {n} レッスンが遅れています）',
    'Sequência atual: 1 dia': '現在の連続日数: 1 日',
    'Sequência atual: {n} dias': '現在の連続日数: {n} 日',
    'Recorde: 1 dia': '最長記録: 1 日',
    'Recorde: {n} dias': '最長記録: {n} 日',
  },
  'zh-CN': {
    'Painel de estudo': '学习面板',
    'Situação em {data}': '截至 {data} 的情况',
    'O arquivo não se atualiza sozinho: as informações valem para essa data.':
      '文件不会自动更新：信息以该日期为准。',
    'Sobre o Caderno': '关于笔记本',
    Estudo: '学习',
    'Última revisão no app': '应用内最近一次复习',
    'Nenhuma revisão concluída no app': '尚未在应用内完成复习',
    'Sequência atual': '当前连续天数',
    Recorde: '最高纪录',
    'Total de dias de estudo': '学习总天数',
    'Estudo interrompido em': '学习中断于',
    'Aberturas do arquivo fora do app não são registradas.': '在应用外打开文件不会被记录。',
    Revisões: '复习',
    'Status do caderno': '笔记本状态',
    Atrasadas: '逾期',
    'Para hoje': '今天',
    'Nenhuma revisão futura': '没有后续复习',
    'Hoje não tem nada para revisar': '今天没有需要复习的内容',
    'Hoje você precisa revisar 1 lição': '今天需要复习 1 课',
    'Hoje você precisa revisar 1 lição, e ela está atrasada': '今天需要复习 1 课，且已逾期',
    'Hoje você precisa revisar {n} lições': '今天需要复习 {n} 课',
    'Hoje você precisa revisar {total} lições, 1 delas atrasada':
      '今天需要复习 {total} 课，其中 1 课已逾期',
    'Hoje você precisa revisar {total} lições, {n} delas atrasadas':
      '今天需要复习 {total} 课，其中 {n} 课已逾期',
    'Sequência atual: 1 dia': '当前连续天数：1 天',
    'Sequência atual: {n} dias': '当前连续天数：{n} 天',
    'Recorde: 1 dia': '最高纪录：1 天',
    'Recorde: {n} dias': '最高纪录：{n} 天',
  },
  'ru-RU': {
    'Painel de estudo': 'Панель учёбы',
    'Situação em {data}': 'Состояние на {data}',
    'O arquivo não se atualiza sozinho: as informações valem para essa data.':
      'Файл не обновляется сам: сведения действительны на эту дату.',
    'Sobre o Caderno': 'О тетради',
    Estudo: 'Учёба',
    'Última revisão no app': 'Последнее повторение в приложении',
    'Nenhuma revisão concluída no app': 'В приложении ещё нет завершённых повторений',
    'Sequência atual': 'Текущая серия',
    Recorde: 'Рекорд',
    'Total de dias de estudo': 'Всего учебных дней',
    'Estudo interrompido em': 'Учёба прервана',
    'Aberturas do arquivo fora do app não são registradas.':
      'Открытие файла вне приложения не записывается.',
    Revisões: 'Повторения',
    'Status do caderno': 'Состояние тетради',
    Atrasadas: 'Просрочено',
    'Para hoje': 'На сегодня',
    'Nenhuma revisão futura': 'Предстоящих повторений нет',
    'Hoje não tem nada para revisar': 'Сегодня повторять нечего',
    'Hoje você precisa revisar 1 lição': 'Сегодня нужно повторить 1 урок',
    'Hoje você precisa revisar 1 lição, e ela está atrasada':
      'Сегодня нужно повторить 1 урок, и он просрочен',
    'Hoje você precisa revisar {n} lições': 'Сегодня нужно повторить уроков: {n}',
    'Hoje você precisa revisar {total} lições, 1 delas atrasada':
      'Сегодня нужно повторить уроков: {total}, из них 1 просрочен',
    'Hoje você precisa revisar {total} lições, {n} delas atrasadas':
      'Сегодня нужно повторить уроков: {total}, из них просрочено: {n}',
    'Sequência atual: 1 dia': 'Текущая серия: 1 день',
    'Sequência atual: {n} dias': 'Текущая серия: {n} дн.',
    'Recorde: 1 dia': 'Рекорд: 1 день',
    'Recorde: {n} dias': 'Рекорд: {n} дн.',
  },
  'it-IT': {
    'Painel de estudo': 'Pannello di studio',
    'Situação em {data}': 'Situazione aggiornata a {data}',
    'O arquivo não se atualiza sozinho: as informações valem para essa data.':
      'Il file non si aggiorna da solo: le informazioni valgono per quella data.',
    'Sobre o Caderno': 'Informazioni sul quaderno',
    Estudo: 'Studio',
    'Última revisão no app': "Ultimo ripasso nell'app",
    'Nenhuma revisão concluída no app': "Nessun ripasso completato nell'app",
    'Sequência atual': 'Serie attuale',
    Recorde: 'Record',
    'Total de dias de estudo': 'Totale dei giorni di studio',
    'Estudo interrompido em': 'Studio interrotto il',
    'Aberturas do arquivo fora do app não são registradas.':
      "Le aperture del file fuori dall'app non vengono registrate.",
    Revisões: 'Ripassi',
    'Status do caderno': 'Stato del quaderno',
    Atrasadas: 'In ritardo',
    'Para hoje': 'Per oggi',
    'Nenhuma revisão futura': 'Nessun ripasso in programma',
    'Hoje não tem nada para revisar': 'Oggi non c’è niente da ripassare',
    'Hoje você precisa revisar 1 lição': 'Oggi devi ripassare 1 lezione',
    'Hoje você precisa revisar 1 lição, e ela está atrasada':
      'Oggi devi ripassare 1 lezione, ed è in ritardo',
    'Hoje você precisa revisar {n} lições': 'Oggi devi ripassare {n} lezioni',
    'Hoje você precisa revisar {total} lições, 1 delas atrasada':
      'Oggi devi ripassare {total} lezioni, di cui 1 in ritardo',
    'Hoje você precisa revisar {total} lições, {n} delas atrasadas':
      'Oggi devi ripassare {total} lezioni, di cui {n} in ritardo',
    'Sequência atual: 1 dia': 'Serie attuale: 1 giorno',
    'Sequência atual: {n} dias': 'Serie attuale: {n} giorni',
    'Recorde: 1 dia': 'Record: 1 giorno',
    'Recorde: {n} dias': 'Record: {n} giorni',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_PAINEL_ARQUIVOS)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Sumário com datas e calendário de estudo no PDF, no EPUB e no app (P9c). */
const ROTULOS_SUMARIO_CALENDARIO = {
  'en-US': {
    Atrasada: 'Overdue',
    Pendente: 'Pending',
    Hoje: 'Today',
    'Revisar em {data}': 'Review on {data}',
    'Calendário de estudo': 'Study calendar',
    'Período: de {inicio} a {fim}': 'Period: {inicio} to {fim}',
    'x = dia de estudo · em destaque = hoje': 'x = study day · highlighted = today',
    estudou: 'studied',
    'não estudou': 'did not study',
    'dia que ainda não chegou': 'day not reached yet',
  },
  'es-ES': {
    Atrasada: 'Atrasada',
    Pendente: 'Pendiente',
    Hoje: 'Hoy',
    'Revisar em {data}': 'Repasar el {data}',
    'Calendário de estudo': 'Calendario de estudio',
    'Período: de {inicio} a {fim}': 'Período: del {inicio} al {fim}',
    'x = dia de estudo · em destaque = hoje': 'x = día de estudio · resaltado = hoy',
    estudou: 'estudió',
    'não estudou': 'no estudió',
    'dia que ainda não chegou': 'día que aún no ha llegado',
  },
  'fr-FR': {
    Atrasada: 'En retard',
    Pendente: 'En attente',
    Hoje: "Aujourd'hui",
    'Revisar em {data}': 'À réviser le {data}',
    'Calendário de estudo': "Calendrier d'étude",
    'Período: de {inicio} a {fim}': 'Période : du {inicio} au {fim}',
    'x = dia de estudo · em destaque = hoje': "x = jour d'étude · en évidence = aujourd'hui",
    estudou: 'étudié',
    'não estudou': 'pas étudié',
    'dia que ainda não chegou': 'jour pas encore arrivé',
  },
  'ja-JP': {
    Atrasada: '遅れ',
    Pendente: '未復習',
    Hoje: '今日',
    'Revisar em {data}': '復習日：{data}',
    'Calendário de estudo': '学習カレンダー',
    'Período: de {inicio} a {fim}': '期間：{inicio}～{fim}',
    'x = dia de estudo · em destaque = hoje': 'x = 学習した日 · 強調 = 今日',
    estudou: '学習した',
    'não estudou': '学習しなかった',
    'dia que ainda não chegou': 'まだ来ていない日',
  },
  'zh-CN': {
    Atrasada: '逾期',
    Pendente: '待复习',
    Hoje: '今天',
    'Revisar em {data}': '复习日期：{data}',
    'Calendário de estudo': '学习日历',
    'Período: de {inicio} a {fim}': '期间：{inicio} 至 {fim}',
    'x = dia de estudo · em destaque = hoje': 'x = 学习日 · 突出显示 = 今天',
    estudou: '已学习',
    'não estudou': '未学习',
    'dia que ainda não chegou': '尚未到来的日子',
  },
  'ru-RU': {
    Atrasada: 'Просрочено',
    Pendente: 'Ожидает',
    Hoje: 'Сегодня',
    'Revisar em {data}': 'Повторить: {data}',
    'Calendário de estudo': 'Календарь учёбы',
    'Período: de {inicio} a {fim}': 'Период: с {inicio} по {fim}',
    'x = dia de estudo · em destaque = hoje': 'x = день учёбы · выделено = сегодня',
    estudou: 'занимались',
    'não estudou': 'не занимались',
    'dia que ainda não chegou': 'день ещё не наступил',
  },
  'it-IT': {
    Atrasada: 'In ritardo',
    Pendente: 'In sospeso',
    Hoje: 'Oggi',
    'Revisar em {data}': 'Ripassa il {data}',
    'Calendário de estudo': 'Calendario di studio',
    'Período: de {inicio} a {fim}': 'Periodo: dal {inicio} al {fim}',
    'x = dia de estudo · em destaque = hoje': 'x = giorno di studio · evidenziato = oggi',
    estudou: 'studiato',
    'não estudou': 'non studiato',
    'dia que ainda não chegou': 'giorno non ancora arrivato',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_SUMARIO_CALENDARIO)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Arquivos do Caderno: modos leve e completo e reabertura (P10, Prompt 10). */
const ROTULOS_ARQUIVOS_CADERNO = {
  'en-US': {
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.':
      'The data copy in this notebook was changed outside the app and cannot be used. Open the notebook JSON.',
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.':
      'This notebook has no data copy: the file may have been converted or edited in another program. Open the notebook JSON.',
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.':
      "This is a light notebook: it depends on the JSON. Also open this notebook's JSON to review.",
    'Arquivos do Caderno': 'Notebook files',
    'Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'For more safety and smaller files, download the notebook and the JSON separately.',
    'O JSON é o arquivo principal do Caderno. Este arquivo leva uma cópia dele para reabrir no app, mas é feito para ler e estudar.':
      "The JSON is the notebook's main file. This file carries a copy of it to reopen in the app, but it is made for reading and studying.",
    'Para reabrir no app, não converta nem edite este arquivo em outros programas.':
      'To reopen it in the app, do not convert or edit this file in other programs.',
    'Este é um Caderno leve, sem a cópia dos dados. O JSON é o arquivo principal: guarde-o junto com este arquivo, que é para ler e estudar.':
      'This is a light notebook, without the data copy. The JSON is the main file: keep it with this file, which is for reading and studying.',
    'Para revisar no app, abra o JSON deste Caderno.':
      "To review in the app, open this notebook's JSON.",
    'Aguardando o JSON': 'Waiting for the JSON',
  },
  'es-ES': {
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.':
      'La copia de los datos de este cuaderno se modificó fuera de la app y no se puede usar. Abre el JSON del cuaderno.',
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.':
      'Este cuaderno no tiene la copia de los datos: el archivo puede haberse convertido o editado en otro programa. Abre el JSON del cuaderno.',
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.':
      'Este es un cuaderno ligero: depende del JSON. Abre también el JSON de este cuaderno para repasar.',
    'Arquivos do Caderno': 'Archivos del cuaderno',
    'Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'Para más seguridad y archivos más pequeños, descarga el cuaderno y el JSON por separado.',
    'O JSON é o arquivo principal do Caderno. Este arquivo leva uma cópia dele para reabrir no app, mas é feito para ler e estudar.':
      'El JSON es el archivo principal del cuaderno. Este archivo lleva una copia para volver a abrirlo en la app, pero está hecho para leer y estudiar.',
    'Para reabrir no app, não converta nem edite este arquivo em outros programas.':
      'Para volver a abrirlo en la app, no conviertas ni edites este archivo en otros programas.',
    'Este é um Caderno leve, sem a cópia dos dados. O JSON é o arquivo principal: guarde-o junto com este arquivo, que é para ler e estudar.':
      'Este es un cuaderno ligero, sin la copia de los datos. El JSON es el archivo principal: guárdalo junto con este archivo, que es para leer y estudiar.',
    'Para revisar no app, abra o JSON deste Caderno.':
      'Para repasar en la app, abre el JSON de este cuaderno.',
    'Aguardando o JSON': 'Esperando el JSON',
  },
  'fr-FR': {
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.':
      'La copie des données de ce cahier a été modifiée hors de l’app et ne peut pas être utilisée. Ouvrez le JSON du cahier.',
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.':
      'Ce cahier n’a pas de copie des données : le fichier a peut-être été converti ou modifié dans un autre programme. Ouvrez le JSON du cahier.',
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.':
      'Ceci est un cahier léger : il dépend du JSON. Ouvrez aussi le JSON de ce cahier pour réviser.',
    'Arquivos do Caderno': 'Fichiers du cahier',
    'Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'Pour plus de sécurité et des fichiers plus légers, téléchargez le cahier et le JSON séparément.',
    'O JSON é o arquivo principal do Caderno. Este arquivo leva uma cópia dele para reabrir no app, mas é feito para ler e estudar.':
      'Le JSON est le fichier principal du cahier. Ce fichier en contient une copie pour le rouvrir dans l’app, mais il est fait pour lire et étudier.',
    'Para reabrir no app, não converta nem edite este arquivo em outros programas.':
      'Pour le rouvrir dans l’app, ne convertissez pas et ne modifiez pas ce fichier dans d’autres programmes.',
    'Este é um Caderno leve, sem a cópia dos dados. O JSON é o arquivo principal: guarde-o junto com este arquivo, que é para ler e estudar.':
      'Ceci est un cahier léger, sans copie des données. Le JSON est le fichier principal : gardez-le avec ce fichier, qui sert à lire et à étudier.',
    'Para revisar no app, abra o JSON deste Caderno.':
      'Pour réviser dans l’app, ouvrez le JSON de ce cahier.',
    'Aguardando o JSON': 'En attente du JSON',
  },
  'ja-JP': {
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.':
      'このノートのデータのコピーはアプリの外で変更されたため使えません。ノートの JSON を開いてください。',
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.':
      'このノートにはデータのコピーがありません。ほかのプログラムで変換または編集された可能性があります。ノートの JSON を開いてください。',
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.':
      'これは軽量版のノートで、JSON が必要です。復習するには、このノートの JSON も開いてください。',
    'Arquivos do Caderno': 'ノートのファイル',
    'Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'より安全で小さいファイルにするには、ノートと JSON を別々にダウンロードしてください。',
    'O JSON é o arquivo principal do Caderno. Este arquivo leva uma cópia dele para reabrir no app, mas é feito para ler e estudar.':
      'JSON がノートのメインファイルです。このファイルにはアプリで開き直すためのコピーが入っていますが、読んで学習するためのものです。',
    'Para reabrir no app, não converta nem edite este arquivo em outros programas.':
      'アプリで開き直すには、このファイルをほかのプログラムで変換・編集しないでください。',
    'Este é um Caderno leve, sem a cópia dos dados. O JSON é o arquivo principal: guarde-o junto com este arquivo, que é para ler e estudar.':
      'これはデータのコピーを含まない軽量版のノートです。JSON がメインファイルなので、読んで学習するためのこのファイルと一緒に保存してください。',
    'Para revisar no app, abra o JSON deste Caderno.':
      'アプリで復習するには、このノートの JSON を開いてください。',
    'Aguardando o JSON': 'JSON 待ち',
  },
  'zh-CN': {
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.':
      '此笔记本的数据副本在应用外被修改，无法使用。请打开笔记本的 JSON。',
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.':
      '此笔记本没有数据副本：文件可能已在其他程序中转换或编辑。请打开笔记本的 JSON。',
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.':
      '这是轻量版笔记本，需要 JSON。要复习，请同时打开此笔记本的 JSON。',
    'Arquivos do Caderno': '笔记本文件',
    'Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      '为了更安全、文件更小，请分别下载笔记本和 JSON。',
    'O JSON é o arquivo principal do Caderno. Este arquivo leva uma cópia dele para reabrir no app, mas é feito para ler e estudar.':
      'JSON 是笔记本的主文件。此文件带有一份副本，可在应用中重新打开，但它是用来阅读和学习的。',
    'Para reabrir no app, não converta nem edite este arquivo em outros programas.':
      '如需在应用中重新打开，请不要在其他程序中转换或编辑此文件。',
    'Este é um Caderno leve, sem a cópia dos dados. O JSON é o arquivo principal: guarde-o junto com este arquivo, que é para ler e estudar.':
      '这是不含数据副本的轻量版笔记本。JSON 是主文件：请将它与此文件一起保存，此文件用于阅读和学习。',
    'Para revisar no app, abra o JSON deste Caderno.': '要在应用中复习，请打开此笔记本的 JSON。',
    'Aguardando o JSON': '等待 JSON',
  },
  'ru-RU': {
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.':
      'Копия данных этой тетради была изменена вне приложения и не может быть использована. Откройте JSON тетради.',
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.':
      'В этой тетради нет копии данных: файл мог быть преобразован или изменён в другой программе. Откройте JSON тетради.',
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.':
      'Это облегчённая тетрадь: ей нужен JSON. Чтобы повторять, откройте также JSON этой тетради.',
    'Arquivos do Caderno': 'Файлы тетради',
    'Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'Для большей надёжности и меньшего размера файлов скачайте тетрадь и JSON отдельно.',
    'O JSON é o arquivo principal do Caderno. Este arquivo leva uma cópia dele para reabrir no app, mas é feito para ler e estudar.':
      'JSON — основной файл тетради. В этом файле есть его копия, чтобы снова открыть его в приложении, но он предназначен для чтения и учёбы.',
    'Para reabrir no app, não converta nem edite este arquivo em outros programas.':
      'Чтобы снова открыть его в приложении, не преобразуйте и не редактируйте этот файл в других программах.',
    'Este é um Caderno leve, sem a cópia dos dados. O JSON é o arquivo principal: guarde-o junto com este arquivo, que é para ler e estudar.':
      'Это облегчённая тетрадь без копии данных. JSON — основной файл: храните его вместе с этим файлом, который предназначен для чтения и учёбы.',
    'Para revisar no app, abra o JSON deste Caderno.':
      'Чтобы повторять в приложении, откройте JSON этой тетради.',
    'Aguardando o JSON': 'Ожидается JSON',
  },
  'it-IT': {
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.':
      'La copia dei dati di questo quaderno è stata modificata fuori dall’app e non può essere usata. Apri il JSON del quaderno.',
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.':
      'Questo quaderno non ha la copia dei dati: il file potrebbe essere stato convertito o modificato in un altro programma. Apri il JSON del quaderno.',
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.':
      'Questo è un quaderno leggero: dipende dal JSON. Apri anche il JSON di questo quaderno per ripassare.',
    'Arquivos do Caderno': 'File del quaderno',
    'Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'Per maggiore sicurezza e file più piccoli, scarica il quaderno e il JSON separatamente.',
    'O JSON é o arquivo principal do Caderno. Este arquivo leva uma cópia dele para reabrir no app, mas é feito para ler e estudar.':
      'Il JSON è il file principale del quaderno. Questo file ne contiene una copia per riaprirlo nell’app, ma è fatto per leggere e studiare.',
    'Para reabrir no app, não converta nem edite este arquivo em outros programas.':
      'Per riaprirlo nell’app, non convertire né modificare questo file in altri programmi.',
    'Este é um Caderno leve, sem a cópia dos dados. O JSON é o arquivo principal: guarde-o junto com este arquivo, que é para ler e estudar.':
      'Questo è un quaderno leggero, senza la copia dei dati. Il JSON è il file principale: conservalo insieme a questo file, che serve per leggere e studiare.',
    'Para revisar no app, abra o JSON deste Caderno.':
      'Per ripassare nell’app, apri il JSON di questo quaderno.',
    'Aguardando o JSON': 'In attesa del JSON',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_ARQUIVOS_CADERNO)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

/** Arquivos do Caderno na tela Revisar: lembrete, avisos e download (P10, Prompt 10). */
const ROTULOS_DOWNLOAD_CADERNO = {
  'en-US': {
    'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.':
      "Reminder: the JSON is the notebook's main file, and the site saves nothing. The PDF and the EPUB are for reading and studying.",
    'Você abriu um Caderno completo. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'You opened a full notebook. For more safety and smaller files, download the notebook and the JSON separately.',
    'Baixar agora o JSON e o Caderno leve (ZIP)':
      'Download the JSON and the light notebook now (ZIP)',
    'Há arquivos deste Caderno com versões diferentes. O mais recente é "{nome}", versão {n}.':
      'Some files of this notebook have different versions. The most recent is "{nome}", version {n}.',
    'O JSON da versão {n} não está aberto: abra-o para revisar a versão mais recente.':
      'The JSON for version {n} is not open: open it to review the most recent version.',
    'Baixar arquivos do Caderno': 'Download notebook files',
    'Como guardar': 'How to keep it',
    'JSON e Caderno leve, separados (recomendado)':
      'JSON and light notebook, separately (recommended)',
    'Só o Caderno completo': 'Full notebook only',
    'Formatos do Caderno': 'Notebook formats',
    'Baixar tudo (ZIP)': 'Download all (ZIP)',
    'Baixar JSON': 'Download JSON',
    'Baixar PDF': 'Download PDF',
    'Baixar EPUB': 'Download EPUB',
    'Escolha pelo menos um formato do Caderno.': 'Choose at least one notebook format.',
    'Gerando arquivos…': 'Generating files…',
    'Arquivo baixado: {nome}': 'File downloaded: {nome}',
    'Não foi possível baixar os arquivos do Caderno.': 'Could not download the notebook files.',
  },
  'es-ES': {
    'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.':
      'Recordatorio: el JSON es el archivo principal del cuaderno, y el sitio no guarda nada. El PDF y el EPUB son para leer y estudiar.',
    'Você abriu um Caderno completo. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'Abriste un cuaderno completo. Para más seguridad y archivos más pequeños, descarga el cuaderno y el JSON por separado.',
    'Baixar agora o JSON e o Caderno leve (ZIP)':
      'Descargar ahora el JSON y el cuaderno ligero (ZIP)',
    'Há arquivos deste Caderno com versões diferentes. O mais recente é "{nome}", versão {n}.':
      'Hay archivos de este cuaderno con versiones distintas. El más reciente es "{nome}", versión {n}.',
    'O JSON da versão {n} não está aberto: abra-o para revisar a versão mais recente.':
      'El JSON de la versión {n} no está abierto: ábrelo para repasar la versión más reciente.',
    'Baixar arquivos do Caderno': 'Descargar archivos del cuaderno',
    'Como guardar': 'Cómo guardarlo',
    'JSON e Caderno leve, separados (recomendado)':
      'JSON y cuaderno ligero, por separado (recomendado)',
    'Só o Caderno completo': 'Solo el cuaderno completo',
    'Formatos do Caderno': 'Formatos del cuaderno',
    'Baixar tudo (ZIP)': 'Descargar todo (ZIP)',
    'Baixar JSON': 'Descargar JSON',
    'Baixar PDF': 'Descargar PDF',
    'Baixar EPUB': 'Descargar EPUB',
    'Escolha pelo menos um formato do Caderno.': 'Elige al menos un formato del cuaderno.',
    'Gerando arquivos…': 'Generando archivos…',
    'Arquivo baixado: {nome}': 'Archivo descargado: {nome}',
    'Não foi possível baixar os arquivos do Caderno.':
      'No se pudieron descargar los archivos del cuaderno.',
  },
  'fr-FR': {
    'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.':
      'Rappel : le JSON est le fichier principal du cahier, et le site n’enregistre rien. Le PDF et l’EPUB servent à lire et à étudier.',
    'Você abriu um Caderno completo. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'Vous avez ouvert un cahier complet. Pour plus de sécurité et des fichiers plus légers, téléchargez le cahier et le JSON séparément.',
    'Baixar agora o JSON e o Caderno leve (ZIP)':
      'Télécharger maintenant le JSON et le cahier léger (ZIP)',
    'Há arquivos deste Caderno com versões diferentes. O mais recente é "{nome}", versão {n}.':
      'Certains fichiers de ce cahier ont des versions différentes. Le plus récent est « {nome} », version {n}.',
    'O JSON da versão {n} não está aberto: abra-o para revisar a versão mais recente.':
      'Le JSON de la version {n} n’est pas ouvert : ouvrez-le pour réviser la version la plus récente.',
    'Baixar arquivos do Caderno': 'Télécharger les fichiers du cahier',
    'Como guardar': 'Comment le garder',
    'JSON e Caderno leve, separados (recomendado)': 'JSON et cahier léger, séparément (recommandé)',
    'Só o Caderno completo': 'Seulement le cahier complet',
    'Formatos do Caderno': 'Formats du cahier',
    'Baixar tudo (ZIP)': 'Tout télécharger (ZIP)',
    'Baixar JSON': 'Télécharger le JSON',
    'Baixar PDF': 'Télécharger le PDF',
    'Baixar EPUB': 'Télécharger l’EPUB',
    'Escolha pelo menos um formato do Caderno.': 'Choisissez au moins un format du cahier.',
    'Gerando arquivos…': 'Création des fichiers…',
    'Arquivo baixado: {nome}': 'Fichier téléchargé : {nome}',
    'Não foi possível baixar os arquivos do Caderno.':
      'Impossible de télécharger les fichiers du cahier.',
  },
  'ja-JP': {
    'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.':
      'ご注意：JSON がノートのメインファイルで、サイトには何も保存されません。PDF と EPUB は読んで学習するためのものです。',
    'Você abriu um Caderno completo. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      '完全版のノートを開きました。より安全で小さいファイルにするには、ノートと JSON を別々にダウンロードしてください。',
    'Baixar agora o JSON e o Caderno leve (ZIP)': 'JSON と軽量版ノートを今すぐダウンロード（ZIP）',
    'Há arquivos deste Caderno com versões diferentes. O mais recente é "{nome}", versão {n}.':
      'このノートのファイルにバージョンの違うものがあります。最新は「{nome}」、バージョン {n} です。',
    'O JSON da versão {n} não está aberto: abra-o para revisar a versão mais recente.':
      'バージョン {n} の JSON が開かれていません。最新のバージョンを復習するには開いてください。',
    'Baixar arquivos do Caderno': 'ノートのファイルをダウンロード',
    'Como guardar': '保存のしかた',
    'JSON e Caderno leve, separados (recomendado)': 'JSON と軽量版ノートを別々に（おすすめ）',
    'Só o Caderno completo': '完全版のノートのみ',
    'Formatos do Caderno': 'ノートの形式',
    'Baixar tudo (ZIP)': 'すべてダウンロード（ZIP）',
    'Baixar JSON': 'JSON をダウンロード',
    'Baixar PDF': 'PDF をダウンロード',
    'Baixar EPUB': 'EPUB をダウンロード',
    'Escolha pelo menos um formato do Caderno.': 'ノートの形式を少なくとも 1 つ選んでください。',
    'Gerando arquivos…': 'ファイルを作成中…',
    'Arquivo baixado: {nome}': 'ダウンロードしました：{nome}',
    'Não foi possível baixar os arquivos do Caderno.':
      'ノートのファイルをダウンロードできませんでした。',
  },
  'zh-CN': {
    'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.':
      '提醒：JSON 是笔记本的主文件，网站不保存任何内容。PDF 和 EPUB 用于阅读和学习。',
    'Você abriu um Caderno completo. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      '你打开的是完整版笔记本。为了更安全、文件更小，请分别下载笔记本和 JSON。',
    'Baixar agora o JSON e o Caderno leve (ZIP)': '立即下载 JSON 和轻量版笔记本（ZIP）',
    'Há arquivos deste Caderno com versões diferentes. O mais recente é "{nome}", versão {n}.':
      '此笔记本的文件版本不同。最新的是“{nome}”，版本 {n}。',
    'O JSON da versão {n} não está aberto: abra-o para revisar a versão mais recente.':
      '版本 {n} 的 JSON 未打开：请打开它以复习最新版本。',
    'Baixar arquivos do Caderno': '下载笔记本文件',
    'Como guardar': '保存方式',
    'JSON e Caderno leve, separados (recomendado)': 'JSON 和轻量版笔记本，分开保存（推荐）',
    'Só o Caderno completo': '仅完整版笔记本',
    'Formatos do Caderno': '笔记本格式',
    'Baixar tudo (ZIP)': '全部下载（ZIP）',
    'Baixar JSON': '下载 JSON',
    'Baixar PDF': '下载 PDF',
    'Baixar EPUB': '下载 EPUB',
    'Escolha pelo menos um formato do Caderno.': '请至少选择一种笔记本格式。',
    'Gerando arquivos…': '正在生成文件…',
    'Arquivo baixado: {nome}': '已下载文件：{nome}',
    'Não foi possível baixar os arquivos do Caderno.': '无法下载笔记本文件。',
  },
  'ru-RU': {
    'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.':
      'Напоминание: JSON — основной файл тетради, а сайт ничего не сохраняет. PDF и EPUB предназначены для чтения и учёбы.',
    'Você abriu um Caderno completo. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'Вы открыли полную тетрадь. Для большей надёжности и меньшего размера файлов скачайте тетрадь и JSON отдельно.',
    'Baixar agora o JSON e o Caderno leve (ZIP)': 'Скачать сейчас JSON и облегчённую тетрадь (ZIP)',
    'Há arquivos deste Caderno com versões diferentes. O mais recente é "{nome}", versão {n}.':
      'Некоторые файлы этой тетради разных версий. Самый новый — «{nome}», версия {n}.',
    'O JSON da versão {n} não está aberto: abra-o para revisar a versão mais recente.':
      'JSON версии {n} не открыт: откройте его, чтобы повторять самую новую версию.',
    'Baixar arquivos do Caderno': 'Скачать файлы тетради',
    'Como guardar': 'Как хранить',
    'JSON e Caderno leve, separados (recomendado)':
      'JSON и облегчённая тетрадь отдельно (рекомендуется)',
    'Só o Caderno completo': 'Только полная тетрадь',
    'Formatos do Caderno': 'Форматы тетради',
    'Baixar tudo (ZIP)': 'Скачать всё (ZIP)',
    'Baixar JSON': 'Скачать JSON',
    'Baixar PDF': 'Скачать PDF',
    'Baixar EPUB': 'Скачать EPUB',
    'Escolha pelo menos um formato do Caderno.': 'Выберите хотя бы один формат тетради.',
    'Gerando arquivos…': 'Создание файлов…',
    'Arquivo baixado: {nome}': 'Файл скачан: {nome}',
    'Não foi possível baixar os arquivos do Caderno.': 'Не удалось скачать файлы тетради.',
  },
  'it-IT': {
    'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.':
      'Promemoria: il JSON è il file principale del quaderno, e il sito non salva nulla. Il PDF e l’EPUB servono per leggere e studiare.',
    'Você abriu um Caderno completo. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.':
      'Hai aperto un quaderno completo. Per maggiore sicurezza e file più piccoli, scarica il quaderno e il JSON separatamente.',
    'Baixar agora o JSON e o Caderno leve (ZIP)': 'Scarica ora il JSON e il quaderno leggero (ZIP)',
    'Há arquivos deste Caderno com versões diferentes. O mais recente é "{nome}", versão {n}.':
      'Alcuni file di questo quaderno hanno versioni diverse. Il più recente è "{nome}", versione {n}.',
    'O JSON da versão {n} não está aberto: abra-o para revisar a versão mais recente.':
      'Il JSON della versione {n} non è aperto: aprilo per ripassare la versione più recente.',
    'Baixar arquivos do Caderno': 'Scarica i file del quaderno',
    'Como guardar': 'Come conservarlo',
    'JSON e Caderno leve, separados (recomendado)':
      'JSON e quaderno leggero, separati (consigliato)',
    'Só o Caderno completo': 'Solo il quaderno completo',
    'Formatos do Caderno': 'Formati del quaderno',
    'Baixar tudo (ZIP)': 'Scarica tutto (ZIP)',
    'Baixar JSON': 'Scarica il JSON',
    'Baixar PDF': 'Scarica il PDF',
    'Baixar EPUB': 'Scarica l’EPUB',
    'Escolha pelo menos um formato do Caderno.': 'Scegli almeno un formato del quaderno.',
    'Gerando arquivos…': 'Creazione dei file…',
    'Arquivo baixado: {nome}': 'File scaricato: {nome}',
    'Não foi possível baixar os arquivos do Caderno.': 'Impossibile scaricare i file del quaderno.',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_DOWNLOAD_CADERNO)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

// Cópia do JSON quebrada (Prompt 11): aviso ao abrir, selo e aviso reforçado.
const COPIA_QUEBRADA =
  'A cópia do JSON deste Caderno foi quebrada: provavelmente o arquivo foi convertido ou editado fora do app. Abra o JSON separado ou outro Caderno íntegro com o mesmo id.';
const AVISO_COPIA_QUEBRADA =
  'Na última vez, a cópia do seu JSON de progresso foi quebrada. Evite abrir ou converter o arquivo fora do app para impedir o problema.';
const SELO_COPIA_QUEBRADA = 'Cópia do JSON quebrada';

const ROTULOS_COPIA_QUEBRADA = {
  'en-US': {
    [COPIA_QUEBRADA]:
      "This notebook's JSON copy is broken: the file was probably converted or edited outside the app. Open the separate JSON or another intact notebook with the same id.",
    [AVISO_COPIA_QUEBRADA]:
      'Last time, the copy of your progress JSON was broken. Avoid opening or converting the file outside the app to prevent the problem.',
    [SELO_COPIA_QUEBRADA]: 'Broken JSON copy',
  },
  'es-ES': {
    [COPIA_QUEBRADA]:
      'La copia del JSON de este cuaderno está rota: probablemente el archivo se convirtió o editó fuera de la app. Abre el JSON por separado u otro cuaderno íntegro con el mismo id.',
    [AVISO_COPIA_QUEBRADA]:
      'La última vez, la copia de tu JSON de progreso se rompió. Evita abrir o convertir el archivo fuera de la app para impedir el problema.',
    [SELO_COPIA_QUEBRADA]: 'Copia del JSON rota',
  },
  'fr-FR': {
    [COPIA_QUEBRADA]:
      'La copie du JSON de ce cahier est endommagée : le fichier a probablement été converti ou modifié hors de l’app. Ouvrez le JSON séparé ou un autre cahier intact avec le même id.',
    [AVISO_COPIA_QUEBRADA]:
      'La dernière fois, la copie de votre JSON de progression a été endommagée. Évitez d’ouvrir ou de convertir le fichier hors de l’app pour empêcher le problème.',
    [SELO_COPIA_QUEBRADA]: 'Copie du JSON endommagée',
  },
  'ja-JP': {
    [COPIA_QUEBRADA]:
      'このノートの JSON のコピーが壊れています。ファイルがアプリの外で変換または編集された可能性があります。別の JSON か、同じ id の壊れていないノートを開いてください。',
    [AVISO_COPIA_QUEBRADA]:
      '前回、進捗 JSON のコピーが壊れました。問題を防ぐため、ファイルをアプリの外で開いたり変換したりしないでください。',
    [SELO_COPIA_QUEBRADA]: 'JSON のコピーが破損',
  },
  'zh-CN': {
    [COPIA_QUEBRADA]:
      '此笔记本的 JSON 副本已损坏：文件可能在应用之外被转换或编辑过。请打开单独的 JSON，或另一个相同 id 的完好笔记本。',
    [AVISO_COPIA_QUEBRADA]:
      '上一次，你的进度 JSON 副本已损坏。为避免这个问题，请不要在应用之外打开或转换该文件。',
    [SELO_COPIA_QUEBRADA]: 'JSON 副本已损坏',
  },
  'ru-RU': {
    [COPIA_QUEBRADA]:
      'Копия JSON в этой тетради повреждена: вероятно, файл был преобразован или изменён вне приложения. Откройте отдельный JSON или другую неповреждённую тетрадь с тем же id.',
    [AVISO_COPIA_QUEBRADA]:
      'В прошлый раз копия вашего JSON с прогрессом была повреждена. Не открывайте и не преобразуйте файл вне приложения, чтобы избежать этой проблемы.',
    [SELO_COPIA_QUEBRADA]: 'Копия JSON повреждена',
  },
  'it-IT': {
    [COPIA_QUEBRADA]:
      'La copia del JSON di questo quaderno è danneggiata: probabilmente il file è stato convertito o modificato fuori dall’app. Apri il JSON separato o un altro quaderno integro con lo stesso id.',
    [AVISO_COPIA_QUEBRADA]:
      'L’ultima volta, la copia del tuo JSON di avanzamento si è danneggiata. Evita di aprire o convertire il file fuori dall’app per impedire il problema.',
    [SELO_COPIA_QUEBRADA]: 'Copia del JSON danneggiata',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_COPIA_QUEBRADA)) {
  Object.assign(CATALOGO[idioma], rotulos);
}

// Refazer o JSON a partir das lições (Prompt 11): recusas, perdas e textos da tela. As
// chaves repetem os textos de `js/study/caderno-recuperar.js` e de
// `js/services/caderno-recuperar.js` (um teste confere).
const RECUPERACAO_PT = {
  interfaceSemTexto:
    'Este PDF foi gerado com a interface em japonês, chinês ou russo: os rótulos saem como imagem, e não dá para refazer o JSON por ele. Use o EPUB do Caderno ou o JSON.',
  semTexto:
    'Este PDF não tem texto selecionável (pode ser digitalizado ou só imagem). Não dá para refazer o JSON por ele. Use o EPUB do Caderno ou o JSON.',
  semLicoes:
    'Nenhuma lição deste PDF pôde ser recuperada: o conteúdo foi desenhado como imagem (japonês, coreano, chinês ou russo). Use o EPUB do Caderno ou o JSON.',
  naoReconhecido:
    'Não foi possível reconhecer as lições deste arquivo. Ele pode ter sido muito alterado fora do app. Use o EPUB do Caderno ou o JSON.',
  hora: 'A hora de criação de cada lição (fica 00:00).',
  preferencias:
    'As preferências de estudo e de áudio de cada lição (modo, velocidade, repetições e pausas).',
  nivel: 'O nível do material (iniciante, intermediário ou fluente).',
  favoritos:
    'As marcas de favorito das lições que não mostram a seção "Minhas palavras importantes".',
  idiomaTraducao: 'O idioma da tradução das lições sem tradução.',
  espacos: 'As linhas em branco e os espaços extras dos textos.',
  ids: 'Os identificadores internos das lições (o app cria outros).',
  capaPdf: 'A imagem de capa (o PDF não guarda a imagem num formato que o app reabra).',
  sinaisPdf: 'Aspas curvas, travessões e reticências, que o PDF troca por sinais simples.',
  dias: 'Dias de estudo anteriores ao calendário: o Caderno tinha {total}; foram recuperados {n}.',
  licaoImagem: 'Lição {n}: o conteúdo foi desenhado como imagem e não pôde ser lido.',
  licaoNaoLida:
    'Lição {n}: o conteúdo não pôde ser lido (o arquivo pode ter sido convertido ou editado fora do app).',
  itensImagem: 'Lição {n}: {itens} itens desenhados como imagem.',
  tituloLicao: 'Lição {n}: o título foi desenhado como imagem.',
  tituloCaderno: 'O título do Caderno foi desenhado como imagem.',
  traducaoLicao: 'Lição {n}: a tradução foi desenhada como imagem.',
  paragrafosMarcados:
    'Lição {n}: a divisão em parágrafos em volta dos trechos marcados "Revisar" (eles e os vizinhos viram um só parágrafo).',
  botao: 'Refazer o JSON a partir das lições',
  titulo: 'Refazer o JSON a partir das lições?',
  resumo:
    'Foram recuperadas {licoes} de {total} lições, com {itens} itens e {dias} dias de estudo. A recuperação é parcial: o JSON refeito é uma nova versão do Caderno, marcada como recuperada.',
  perdas: 'É possível recuperar o JSON a partir do Caderno, mas pode haver perda de:',
  confirmar: 'Refazer o JSON',
  sucesso: 'JSON refeito. Baixe o JSON novo e guarde-o junto com o Caderno.',
  selo: 'JSON refeito a partir das lições',
};

const ROTULOS_RECUPERACAO = {
  'en-US': {
    interfaceSemTexto:
      'This PDF was created with the interface in Japanese, Chinese or Russian: the labels are drawn as images, so the JSON cannot be rebuilt from it. Use the notebook EPUB or the JSON.',
    semTexto:
      'This PDF has no selectable text (it may be scanned or image-only). The JSON cannot be rebuilt from it. Use the notebook EPUB or the JSON.',
    semLicoes:
      'No lesson in this PDF could be recovered: the content was drawn as images (Japanese, Korean, Chinese or Russian). Use the notebook EPUB or the JSON.',
    naoReconhecido:
      'The lessons in this file could not be recognized. It may have been heavily changed outside the app. Use the notebook EPUB or the JSON.',
    hora: 'The creation time of each lesson (it becomes 00:00).',
    preferencias:
      'The study and audio preferences of each lesson (mode, speed, repetitions and pauses).',
    nivel: 'The material level (beginner, intermediate or fluent).',
    favoritos: 'The favorite marks of lessons that do not show the "My important words" section.',
    idiomaTraducao: 'The translation language of lessons without a translation.',
    espacos: 'Blank lines and extra spaces in texts.',
    ids: 'The internal lesson identifiers (the app creates new ones).',
    capaPdf: 'The cover image (the PDF does not keep the image in a format the app can reopen).',
    sinaisPdf: 'Curly quotes, dashes and ellipses, which the PDF replaces with plain characters.',
    dias: 'Study days before the calendar: the notebook had {total}; {n} were recovered.',
    licaoImagem: 'Lesson {n}: the content was drawn as an image and could not be read.',
    licaoNaoLida:
      'Lesson {n}: the content could not be read (the file may have been converted or edited outside the app).',
    itensImagem: 'Lesson {n}: {itens} items drawn as images.',
    tituloLicao: 'Lesson {n}: the title was drawn as an image.',
    tituloCaderno: 'The notebook title was drawn as an image.',
    traducaoLicao: 'Lesson {n}: the translation was drawn as an image.',
    paragrafosMarcados:
      'Lesson {n}: the paragraph breaks around passages marked "Review" (they and their neighbors become a single paragraph).',
    botao: 'Rebuild the JSON from the lessons',
    titulo: 'Rebuild the JSON from the lessons?',
    resumo:
      '{licoes} of {total} lessons were recovered, with {itens} items and {dias} study days. The recovery is partial: the rebuilt JSON is a new version of the notebook, marked as recovered.',
    perdas: 'The JSON can be recovered from the notebook, but these may be lost:',
    confirmar: 'Rebuild the JSON',
    sucesso: 'JSON rebuilt. Download the new JSON and keep it with the notebook.',
    selo: 'JSON rebuilt from the lessons',
  },
  'es-ES': {
    interfaceSemTexto:
      'Este PDF se creó con la interfaz en japonés, chino o ruso: las etiquetas salen como imagen y no se puede rehacer el JSON a partir de él. Usa el EPUB del cuaderno o el JSON.',
    semTexto:
      'Este PDF no tiene texto seleccionable (puede estar escaneado o ser solo imagen). No se puede rehacer el JSON a partir de él. Usa el EPUB del cuaderno o el JSON.',
    semLicoes:
      'No se pudo recuperar ninguna lección de este PDF: el contenido se dibujó como imagen (japonés, coreano, chino o ruso). Usa el EPUB del cuaderno o el JSON.',
    naoReconhecido:
      'No se pudieron reconocer las lecciones de este archivo. Puede haber sido muy modificado fuera de la app. Usa el EPUB del cuaderno o el JSON.',
    hora: 'La hora de creación de cada lección (queda 00:00).',
    preferencias:
      'Las preferencias de estudio y de audio de cada lección (modo, velocidad, repeticiones y pausas).',
    nivel: 'El nivel del material (principiante, intermedio o fluido).',
    favoritos:
      'Las marcas de favorito de las lecciones que no muestran la sección "Mis palabras importantes".',
    idiomaTraducao: 'El idioma de la traducción de las lecciones sin traducción.',
    espacos: 'Las líneas en blanco y los espacios extra de los textos.',
    ids: 'Los identificadores internos de las lecciones (la app crea otros).',
    capaPdf:
      'La imagen de portada (el PDF no guarda la imagen en un formato que la app pueda reabrir).',
    sinaisPdf: 'Comillas curvas, rayas y puntos suspensivos, que el PDF cambia por signos simples.',
    dias: 'Días de estudio anteriores al calendario: el cuaderno tenía {total}; se recuperaron {n}.',
    licaoImagem: 'Lección {n}: el contenido se dibujó como imagen y no se pudo leer.',
    licaoNaoLida:
      'Lección {n}: no se pudo leer el contenido (el archivo puede haberse convertido o editado fuera de la app).',
    itensImagem: 'Lección {n}: {itens} elementos dibujados como imagen.',
    tituloLicao: 'Lección {n}: el título se dibujó como imagen.',
    tituloCaderno: 'El título del cuaderno se dibujó como imagen.',
    traducaoLicao: 'Lección {n}: la traducción se dibujó como imagen.',
    paragrafosMarcados:
      'Lección {n}: la división en párrafos alrededor de los fragmentos marcados "Repasar" (ellos y sus vecinos quedan en un solo párrafo).',
    botao: 'Rehacer el JSON a partir de las lecciones',
    titulo: '¿Rehacer el JSON a partir de las lecciones?',
    resumo:
      'Se recuperaron {licoes} de {total} lecciones, con {itens} elementos y {dias} días de estudio. La recuperación es parcial: el JSON rehecho es una nueva versión del cuaderno, marcada como recuperada.',
    perdas: 'Se puede recuperar el JSON a partir del cuaderno, pero puede haber pérdida de:',
    confirmar: 'Rehacer el JSON',
    sucesso: 'JSON rehecho. Descarga el nuevo JSON y guárdalo junto con el cuaderno.',
    selo: 'JSON rehecho a partir de las lecciones',
  },
  'fr-FR': {
    interfaceSemTexto:
      'Ce PDF a été créé avec l’interface en japonais, chinois ou russe : les libellés sont dessinés en image, et le JSON ne peut pas être refait à partir de lui. Utilisez l’EPUB du cahier ou le JSON.',
    semTexto:
      'Ce PDF n’a pas de texte sélectionnable (il est peut-être numérisé ou uniquement en image). Le JSON ne peut pas être refait à partir de lui. Utilisez l’EPUB du cahier ou le JSON.',
    semLicoes:
      'Aucune leçon de ce PDF n’a pu être récupérée : le contenu a été dessiné en image (japonais, coréen, chinois ou russe). Utilisez l’EPUB du cahier ou le JSON.',
    naoReconhecido:
      'Impossible de reconnaître les leçons de ce fichier. Il a peut-être été fortement modifié hors de l’app. Utilisez l’EPUB du cahier ou le JSON.',
    hora: 'L’heure de création de chaque leçon (elle devient 00:00).',
    preferencias:
      'Les préférences d’étude et d’audio de chaque leçon (mode, vitesse, répétitions et pauses).',
    nivel: 'Le niveau du support (débutant, intermédiaire ou courant).',
    favoritos:
      'Les marques de favori des leçons qui n’affichent pas la section « Mes mots importants ».',
    idiomaTraducao: 'La langue de traduction des leçons sans traduction.',
    espacos: 'Les lignes vides et les espaces en trop des textes.',
    ids: 'Les identifiants internes des leçons (l’app en crée d’autres).',
    capaPdf:
      'L’image de couverture (le PDF ne garde pas l’image dans un format que l’app peut rouvrir).',
    sinaisPdf:
      'Les guillemets courbes, tirets et points de suspension, que le PDF remplace par des signes simples.',
    dias: 'Les jours d’étude antérieurs au calendrier : le cahier en avait {total} ; {n} ont été récupérés.',
    licaoImagem: 'Leçon {n} : le contenu a été dessiné en image et n’a pas pu être lu.',
    licaoNaoLida:
      'Leçon {n} : le contenu n’a pas pu être lu (le fichier a peut-être été converti ou modifié hors de l’app).',
    itensImagem: 'Leçon {n} : {itens} éléments dessinés en image.',
    tituloLicao: 'Leçon {n} : le titre a été dessiné en image.',
    tituloCaderno: 'Le titre du cahier a été dessiné en image.',
    traducaoLicao: 'Leçon {n} : la traduction a été dessinée en image.',
    paragrafosMarcados:
      'Leçon {n} : la division en paragraphes autour des passages marqués « Réviser » (eux et leurs voisins forment un seul paragraphe).',
    botao: 'Refaire le JSON à partir des leçons',
    titulo: 'Refaire le JSON à partir des leçons ?',
    resumo:
      '{licoes} leçons sur {total} ont été récupérées, avec {itens} éléments et {dias} jours d’étude. La récupération est partielle : le JSON refait est une nouvelle version du cahier, marquée comme récupérée.',
    perdas:
      'Il est possible de récupérer le JSON à partir du cahier, mais il peut y avoir une perte de :',
    confirmar: 'Refaire le JSON',
    sucesso: 'JSON refait. Téléchargez le nouveau JSON et gardez-le avec le cahier.',
    selo: 'JSON refait à partir des leçons',
  },
  'ja-JP': {
    interfaceSemTexto:
      'この PDF は日本語・中国語・ロシア語のインターフェースで作成されました。ラベルが画像として描かれているため、ここから JSON を作り直すことはできません。ノートの EPUB か JSON を使ってください。',
    semTexto:
      'この PDF には選択できるテキストがありません（スキャンまたは画像のみの可能性があります）。ここから JSON を作り直すことはできません。ノートの EPUB か JSON を使ってください。',
    semLicoes:
      'この PDF のレッスンを 1 つも復元できませんでした。内容が画像として描かれています（日本語・韓国語・中国語・ロシア語）。ノートの EPUB か JSON を使ってください。',
    naoReconhecido:
      'このファイルのレッスンを認識できませんでした。アプリの外で大きく変更された可能性があります。ノートの EPUB か JSON を使ってください。',
    hora: '各レッスンの作成時刻（00:00 になります）。',
    preferencias: '各レッスンの学習と音声の設定（モード、速度、繰り返し、間隔）。',
    nivel: '教材のレベル（初級、中級、上級）。',
    favoritos: '「重要な単語」セクションを表示しないレッスンのお気に入りの印。',
    idiomaTraducao: '翻訳のないレッスンの翻訳言語。',
    espacos: 'テキストの空行と余分なスペース。',
    ids: 'レッスンの内部 ID（アプリが新しく作成します）。',
    capaPdf: '表紙の画像（PDF はアプリが開き直せる形式で画像を保存しません）。',
    sinaisPdf: '曲がった引用符、ダッシュ、三点リーダー（PDF では単純な記号に置き換わります）。',
    dias: 'カレンダーより前の学習日：ノートには {total} 日ありましたが、復元できたのは {n} 日です。',
    licaoImagem: 'レッスン {n}：内容が画像として描かれていて読み取れませんでした。',
    licaoNaoLida:
      'レッスン {n}：内容を読み取れませんでした（ファイルがアプリの外で変換または編集された可能性があります）。',
    itensImagem: 'レッスン {n}：{itens} 個の項目が画像として描かれています。',
    tituloLicao: 'レッスン {n}：タイトルが画像として描かれています。',
    tituloCaderno: 'ノートのタイトルが画像として描かれています。',
    traducaoLicao: 'レッスン {n}：翻訳が画像として描かれています。',
    paragrafosMarcados:
      'レッスン {n}：「復習」の印が付いた部分の前後の段落の区切り（その部分と前後が 1 つの段落になります）。',
    botao: 'レッスンから JSON を作り直す',
    titulo: 'レッスンから JSON を作り直しますか？',
    resumo:
      '{total} 件中 {licoes} 件のレッスン、{itens} 個の項目、{dias} 日の学習日を復元しました。復元は部分的です。作り直した JSON はノートの新しいバージョンで、復元済みとして記録されます。',
    perdas: 'ノートから JSON を復元できますが、次のものが失われる場合があります：',
    confirmar: 'JSON を作り直す',
    sucesso:
      'JSON を作り直しました。新しい JSON をダウンロードして、ノートと一緒に保管してください。',
    selo: 'レッスンから作り直した JSON',
  },
  'zh-CN': {
    interfaceSemTexto:
      '此 PDF 是在日语、中文或俄语界面下生成的：标签以图片形式绘制，无法据此重建 JSON。请使用笔记本的 EPUB 或 JSON。',
    semTexto:
      '此 PDF 没有可选择的文字（可能是扫描件或纯图片）。无法据此重建 JSON。请使用笔记本的 EPUB 或 JSON。',
    semLicoes:
      '此 PDF 中没有任何课能够恢复：内容以图片形式绘制（日语、韩语、中文或俄语）。请使用笔记本的 EPUB 或 JSON。',
    naoReconhecido: '无法识别此文件中的课。它可能在应用外被大幅修改。请使用笔记本的 EPUB 或 JSON。',
    hora: '每一课的创建时间（变为 00:00）。',
    preferencias: '每一课的学习和音频偏好（模式、速度、重复次数和停顿）。',
    nivel: '材料的级别（初级、中级或流利）。',
    favoritos: '未显示“我的重点单词”部分的课中的收藏标记。',
    idiomaTraducao: '没有翻译的课的翻译语言。',
    espacos: '文本中的空行和多余空格。',
    ids: '课的内部标识（应用会创建新的）。',
    capaPdf: '封面图片（PDF 不会以应用可重新打开的格式保存图片）。',
    sinaisPdf: '弯引号、破折号和省略号，PDF 会将其替换为简单符号。',
    dias: '日历之前的学习日：笔记本原有 {total} 天，恢复了 {n} 天。',
    licaoImagem: '第 {n} 课：内容以图片形式绘制，无法读取。',
    licaoNaoLida: '第 {n} 课：无法读取内容（文件可能在应用外被转换或编辑）。',
    itensImagem: '第 {n} 课：{itens} 个项目以图片形式绘制。',
    tituloLicao: '第 {n} 课：标题以图片形式绘制。',
    tituloCaderno: '笔记本的标题以图片形式绘制。',
    traducaoLicao: '第 {n} 课：翻译以图片形式绘制。',
    paragrafosMarcados:
      '第 {n} 课：标记为“复习”的片段前后的分段（这些片段及相邻内容会合并为一个段落）。',
    botao: '根据课重建 JSON',
    titulo: '要根据课重建 JSON 吗？',
    resumo:
      '已恢复 {total} 课中的 {licoes} 课，包含 {itens} 个项目和 {dias} 个学习日。这是部分恢复：重建的 JSON 是笔记本的新版本，并标记为已恢复。',
    perdas: '可以根据笔记本恢复 JSON，但可能会丢失：',
    confirmar: '重建 JSON',
    sucesso: 'JSON 已重建。请下载新的 JSON，并与笔记本一起保存。',
    selo: '根据课重建的 JSON',
  },
  'ru-RU': {
    interfaceSemTexto:
      'Этот PDF создан с интерфейсом на японском, китайском или русском: подписи нарисованы как изображения, поэтому восстановить по нему JSON нельзя. Используйте EPUB тетради или JSON.',
    semTexto:
      'В этом PDF нет выделяемого текста (возможно, это скан или только изображения). Восстановить по нему JSON нельзя. Используйте EPUB тетради или JSON.',
    semLicoes:
      'Ни один урок из этого PDF не удалось восстановить: содержимое нарисовано как изображение (японский, корейский, китайский или русский). Используйте EPUB тетради или JSON.',
    naoReconhecido:
      'Не удалось распознать уроки в этом файле. Возможно, он сильно изменён вне приложения. Используйте EPUB тетради или JSON.',
    hora: 'Время создания каждого урока (станет 00:00).',
    preferencias: 'Настройки изучения и звука каждого урока (режим, скорость, повторы и паузы).',
    nivel: 'Уровень материала (начальный, средний или свободный).',
    favoritos: 'Отметки избранного в уроках без раздела «Мои важные слова».',
    idiomaTraducao: 'Язык перевода уроков без перевода.',
    espacos: 'Пустые строки и лишние пробелы в текстах.',
    ids: 'Внутренние идентификаторы уроков (приложение создаст новые).',
    capaPdf:
      'Изображение обложки (PDF не хранит изображение в формате, который приложение может открыть снова).',
    sinaisPdf: 'Фигурные кавычки, тире и многоточия, которые PDF заменяет простыми знаками.',
    dias: 'Дни занятий до календаря: в тетради было {total}; восстановлено {n}.',
    licaoImagem: 'Урок {n}: содержимое нарисовано как изображение и не может быть прочитано.',
    licaoNaoLida:
      'Урок {n}: содержимое не удалось прочитать (файл мог быть преобразован или изменён вне приложения).',
    itensImagem: 'Урок {n}: элементов, нарисованных как изображения: {itens}.',
    tituloLicao: 'Урок {n}: название нарисовано как изображение.',
    tituloCaderno: 'Название тетради нарисовано как изображение.',
    traducaoLicao: 'Урок {n}: перевод нарисован как изображение.',
    paragrafosMarcados:
      'Урок {n}: деление на абзацы вокруг фрагментов с отметкой «Повторение» (они и соседние фрагменты становятся одним абзацем).',
    botao: 'Восстановить JSON по урокам',
    titulo: 'Восстановить JSON по урокам?',
    resumo:
      'Восстановлено уроков: {licoes} из {total}, элементов: {itens}, дней занятий: {dias}. Восстановление частичное: новый JSON — это новая версия тетради с отметкой о восстановлении.',
    perdas: 'JSON можно восстановить по тетради, но может быть потеряно:',
    confirmar: 'Восстановить JSON',
    sucesso: 'JSON восстановлен. Скачайте новый JSON и храните его вместе с тетрадью.',
    selo: 'JSON восстановлен по урокам',
  },
  'it-IT': {
    interfaceSemTexto:
      'Questo PDF è stato creato con l’interfaccia in giapponese, cinese o russo: le etichette sono disegnate come immagini e non è possibile rifare il JSON da esso. Usa l’EPUB del quaderno o il JSON.',
    semTexto:
      'Questo PDF non ha testo selezionabile (potrebbe essere scansionato o solo immagine). Non è possibile rifare il JSON da esso. Usa l’EPUB del quaderno o il JSON.',
    semLicoes:
      'Nessuna lezione di questo PDF è stata recuperata: il contenuto è stato disegnato come immagine (giapponese, coreano, cinese o russo). Usa l’EPUB del quaderno o il JSON.',
    naoReconhecido:
      'Impossibile riconoscere le lezioni di questo file. Potrebbe essere stato molto modificato fuori dall’app. Usa l’EPUB del quaderno o il JSON.',
    hora: 'L’ora di creazione di ogni lezione (diventa 00:00).',
    preferencias:
      'Le preferenze di studio e audio di ogni lezione (modalità, velocità, ripetizioni e pause).',
    nivel: 'Il livello del materiale (principiante, intermedio o fluente).',
    favoritos:
      'I segni di preferito delle lezioni che non mostrano la sezione «Le mie parole importanti».',
    idiomaTraducao: 'La lingua della traduzione delle lezioni senza traduzione.',
    espacos: 'Le righe vuote e gli spazi in più dei testi.',
    ids: 'Gli identificatori interni delle lezioni (l’app ne crea altri).',
    capaPdf:
      'L’immagine di copertina (il PDF non conserva l’immagine in un formato che l’app possa riaprire).',
    sinaisPdf:
      'Virgolette curve, trattini e puntini di sospensione, che il PDF sostituisce con segni semplici.',
    dias: 'Giorni di studio precedenti al calendario: il quaderno ne aveva {total}; ne sono stati recuperati {n}.',
    licaoImagem:
      'Lezione {n}: il contenuto è stato disegnato come immagine e non è stato possibile leggerlo.',
    licaoNaoLida:
      'Lezione {n}: non è stato possibile leggere il contenuto (il file potrebbe essere stato convertito o modificato fuori dall’app).',
    itensImagem: 'Lezione {n}: {itens} elementi disegnati come immagine.',
    tituloLicao: 'Lezione {n}: il titolo è stato disegnato come immagine.',
    tituloCaderno: 'Il titolo del quaderno è stato disegnato come immagine.',
    traducaoLicao: 'Lezione {n}: la traduzione è stata disegnata come immagine.',
    paragrafosMarcados:
      'Lezione {n}: la divisione in paragrafi attorno ai passaggi segnati «Ripassa» (loro e i vicini diventano un solo paragrafo).',
    botao: 'Rifai il JSON dalle lezioni',
    titulo: 'Rifare il JSON dalle lezioni?',
    resumo:
      'Sono state recuperate {licoes} lezioni su {total}, con {itens} elementi e {dias} giorni di studio. Il recupero è parziale: il JSON rifatto è una nuova versione del quaderno, segnata come recuperata.',
    perdas: 'È possibile recuperare il JSON dal quaderno, ma potrebbero andare persi:',
    confirmar: 'Rifai il JSON',
    sucesso: 'JSON rifatto. Scarica il nuovo JSON e conservalo insieme al quaderno.',
    selo: 'JSON rifatto dalle lezioni',
  },
};

for (const [idioma, rotulos] of Object.entries(ROTULOS_RECUPERACAO)) {
  Object.assign(
    CATALOGO[idioma],
    Object.fromEntries(
      Object.entries(rotulos).map(([chave, texto]) => [RECUPERACAO_PT[chave], texto])
    )
  );
}

// Criar, converter e incrementar um Caderno (Prompt 12). As chaves repetem os textos de
// `js/ui/cadernoAcoes.js`, `js/study/caderno.js`, `js/study/caderno-material.js`,
// `js/services/caderno-enviado.js` e `js/services/caderno-arquivos.js` (um teste confere).
const CRIAR_CADERNO_PT = [
  'Criar Caderno',
  'Incrementar ao Caderno',
  'Converter em Caderno',
  'O Caderno junta lições de um mesmo idioma, com revisão espaçada. Ele usa o material atual, com o progresso.',
  'Título do Caderno',
  'Criado por (opcional)',
  'Idioma do Caderno',
  'O idioma do Caderno não muda depois.',
  'Variante desta lição',
  'Vem do material. A sua escolha vale mais que a detecção automática.',
  'Acrescentar lição',
  'Arquivo do Caderno (JSON, PDF ou EPUB)',
  'O arquivo enviado não é alterado: o app gera uma versão nova para baixar.',
  'Escolher o JSON deste Caderno',
  'Lendo o Caderno…',
  'Envie o JSON, o PDF ou o EPUB do Caderno.',
  'Você enviou um Caderno completo sem o JSON. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados: essa é a opção marcada no download.',
  'Caderno pronto para baixar',
  'Caderno criado.',
  'Lição adicionada ao Caderno.',
  'O JSON é o arquivo principal e é sempre oferecido. Escolha também o PDF, o EPUB ou os dois.',
  'O idioma de uma lição não é o idioma do Caderno.',
  'Este material está em {material}; este Caderno é de {caderno}. Crie outro Caderno para ele.',
  'Só um PDF ou EPUB de material avulso no formato atual do app pode virar um Caderno.',
  'Envie os arquivos de um só Caderno.',
  'O {formato} não pôde ser gerado e ficou fora do ZIP.',
  'Cancelar',
];

const ROTULOS_CRIAR_CADERNO = {
  'en-US': [
    'Create notebook',
    'Add to notebook',
    'Convert to notebook',
    'A notebook gathers lessons in one language, with spaced review. It uses the current material, with its progress.',
    'Notebook title',
    'Created by (optional)',
    'Notebook language',
    'The notebook language cannot change later.',
    'Variant of this lesson',
    'It comes from the material. Your choice overrides automatic detection.',
    'Add lesson',
    'Notebook file (JSON, PDF or EPUB)',
    'The file you send is not changed: the app creates a new version to download.',
    'Choose the JSON of this notebook',
    'Reading the notebook…',
    'Send the JSON, the PDF or the EPUB of the notebook.',
    'You sent a full notebook without the JSON. For more safety and smaller files, download the notebook and the JSON separately: that option is selected in the download.',
    'Notebook ready to download',
    'Notebook created.',
    'Lesson added to the notebook.',
    'The JSON is the main file and is always offered. Also choose the PDF, the EPUB or both.',
    "A lesson's language is not the notebook language.",
    'This material is in {material}; this notebook is for {caderno}. Create another notebook for it.',
    "Only a PDF or EPUB of a standalone material in the app's current format can become a notebook.",
    'Send the files of a single notebook.',
    'The {formato} could not be created and was left out of the ZIP.',
    'Cancel',
  ],
  'es-ES': [
    'Crear cuaderno',
    'Añadir al cuaderno',
    'Convertir en cuaderno',
    'El cuaderno reúne lecciones de un mismo idioma, con repaso espaciado. Usa el material actual, con el progreso.',
    'Título del cuaderno',
    'Creado por (opcional)',
    'Idioma del cuaderno',
    'El idioma del cuaderno no cambia después.',
    'Variante de esta lección',
    'Viene del material. Tu elección vale más que la detección automática.',
    'Añadir lección',
    'Archivo del cuaderno (JSON, PDF o EPUB)',
    'El archivo enviado no se modifica: la app genera una versión nueva para descargar.',
    'Elegir el JSON de este cuaderno',
    'Leyendo el cuaderno…',
    'Envía el JSON, el PDF o el EPUB del cuaderno.',
    'Enviaste un cuaderno completo sin el JSON. Para más seguridad y archivos más pequeños, descarga el cuaderno y el JSON por separado: esa es la opción marcada en la descarga.',
    'Cuaderno listo para descargar',
    'Cuaderno creado.',
    'Lección añadida al cuaderno.',
    'El JSON es el archivo principal y siempre se ofrece. Elige también el PDF, el EPUB o los dos.',
    'El idioma de una lección no es el idioma del cuaderno.',
    'Este material está en {material}; este cuaderno es de {caderno}. Crea otro cuaderno para él.',
    'Solo un PDF o EPUB de material suelto en el formato actual de la app puede convertirse en cuaderno.',
    'Envía los archivos de un solo cuaderno.',
    'El {formato} no se pudo generar y quedó fuera del ZIP.',
    'Cancelar',
  ],
  'fr-FR': [
    'Créer un cahier',
    'Ajouter au cahier',
    'Convertir en cahier',
    'Le cahier réunit des leçons d’une même langue, avec une révision espacée. Il utilise le support actuel, avec la progression.',
    'Titre du cahier',
    'Créé par (facultatif)',
    'Langue du cahier',
    'La langue du cahier ne change pas ensuite.',
    'Variante de cette leçon',
    'Elle vient du support. Votre choix l’emporte sur la détection automatique.',
    'Ajouter la leçon',
    'Fichier du cahier (JSON, PDF ou EPUB)',
    'Le fichier envoyé n’est pas modifié : l’app crée une nouvelle version à télécharger.',
    'Choisir le JSON de ce cahier',
    'Lecture du cahier…',
    'Envoyez le JSON, le PDF ou l’EPUB du cahier.',
    'Vous avez envoyé un cahier complet sans le JSON. Pour plus de sécurité et des fichiers plus légers, téléchargez le cahier et le JSON séparément : c’est l’option cochée dans le téléchargement.',
    'Cahier prêt à télécharger',
    'Cahier créé.',
    'Leçon ajoutée au cahier.',
    'Le JSON est le fichier principal et il est toujours proposé. Choisissez aussi le PDF, l’EPUB ou les deux.',
    'La langue d’une leçon n’est pas la langue du cahier.',
    'Ce support est en {material} ; ce cahier est en {caderno}. Créez un autre cahier pour lui.',
    'Seul un PDF ou un EPUB de support isolé au format actuel de l’app peut devenir un cahier.',
    'Envoyez les fichiers d’un seul cahier.',
    'Le {formato} n’a pas pu être créé et a été laissé hors du ZIP.',
    'Annuler',
  ],
  'ja-JP': [
    'ノートを作成',
    'ノートに追加',
    'ノートに変換',
    'ノートは同じ言語のレッスンをまとめ、間隔をあけて復習します。現在の教材を進捗ごと使います。',
    'ノートのタイトル',
    '作成者（任意）',
    'ノートの言語',
    'ノートの言語はあとから変更できません。',
    'このレッスンのバリエーション',
    '教材から取得します。自動検出よりもあなたの選択が優先されます。',
    'レッスンを追加',
    'ノートのファイル（JSON、PDF、EPUB）',
    '送ったファイルは変更されません。アプリはダウンロード用の新しいバージョンを作成します。',
    'このノートの JSON を選ぶ',
    'ノートを読み込んでいます…',
    'ノートの JSON、PDF、EPUB のいずれかを送ってください。',
    'JSON なしで完全版ノートが送られました。安全性を高めファイルを小さくするため、ノートと JSON を別々にダウンロードしてください。ダウンロードではこの方法が選択されています。',
    'ノートのダウンロード準備ができました',
    'ノートを作成しました。',
    'レッスンをノートに追加しました。',
    'JSON はメインのファイルで、常にダウンロードできます。PDF、EPUB、またはその両方も選べます。',
    'レッスンの言語がノートの言語と一致しません。',
    'この教材は{material}で、このノートは{caderno}です。この教材用に別のノートを作成してください。',
    '現在のアプリ形式の単独教材の PDF または EPUB だけがノートになれます。',
    '1 つのノートのファイルだけを送ってください。',
    '{formato} を作成できなかったため、ZIP に含まれていません。',
    'キャンセル',
  ],
  'zh-CN': [
    '创建笔记本',
    '添加到笔记本',
    '转换为笔记本',
    '笔记本汇集同一种语言的课程，并进行间隔复习。它会使用当前的学习材料及其进度。',
    '笔记本标题',
    '创建者（可选）',
    '笔记本语言',
    '笔记本的语言以后不能更改。',
    '本课的语言变体',
    '来自学习材料。你的选择优先于自动检测。',
    '添加课程',
    '笔记本文件（JSON、PDF 或 EPUB）',
    '你发送的文件不会被修改：应用会生成一个新版本供下载。',
    '选择此笔记本的 JSON',
    '正在读取笔记本…',
    '请发送笔记本的 JSON、PDF 或 EPUB。',
    '你发送了完整笔记本，但没有 JSON。为了更安全、文件更小，请分别下载笔记本和 JSON：下载中已选中此方式。',
    '笔记本已可下载',
    '笔记本已创建。',
    '课程已添加到笔记本。',
    'JSON 是主文件，始终提供下载。你也可以选择 PDF、EPUB 或两者。',
    '某一课的语言不是笔记本的语言。',
    '此材料是{material}，此笔记本是{caderno}。请为它创建另一个笔记本。',
    '只有应用当前格式的单独材料 PDF 或 EPUB 才能转换为笔记本。',
    '请只发送同一个笔记本的文件。',
    '无法生成 {formato}，它未包含在 ZIP 中。',
    '取消',
  ],
  'ru-RU': [
    'Создать тетрадь',
    'Добавить в тетрадь',
    'Преобразовать в тетрадь',
    'Тетрадь объединяет уроки на одном языке с интервальным повторением. Она использует текущий материал вместе с прогрессом.',
    'Название тетради',
    'Автор (необязательно)',
    'Язык тетради',
    'Язык тетради потом нельзя изменить.',
    'Вариант языка этого урока',
    'Берётся из материала. Ваш выбор важнее автоматического определения.',
    'Добавить урок',
    'Файл тетради (JSON, PDF или EPUB)',
    'Отправленный файл не изменяется: приложение создаёт новую версию для скачивания.',
    'Выбрать JSON этой тетради',
    'Чтение тетради…',
    'Отправьте JSON, PDF или EPUB тетради.',
    'Вы отправили полную тетрадь без JSON. Для большей надёжности и меньших файлов скачайте тетрадь и JSON отдельно: этот вариант выбран при скачивании.',
    'Тетрадь готова к скачиванию',
    'Тетрадь создана.',
    'Урок добавлен в тетрадь.',
    'JSON — главный файл, его всегда можно скачать. Выберите также PDF, EPUB или оба.',
    'Язык урока не совпадает с языком тетради.',
    'Этот материал на языке «{material}»; эта тетрадь для языка «{caderno}». Создайте для него другую тетрадь.',
    'В тетрадь можно преобразовать только PDF или EPUB отдельного материала в текущем формате приложения.',
    'Отправьте файлы только одной тетради.',
    'Не удалось создать {formato}, он не вошёл в ZIP.',
    'Отмена',
  ],
  'it-IT': [
    'Crea quaderno',
    'Aggiungi al quaderno',
    'Converti in quaderno',
    'Il quaderno riunisce lezioni di una stessa lingua, con ripasso dilazionato. Usa il materiale attuale, con i progressi.',
    'Titolo del quaderno',
    'Creato da (facoltativo)',
    'Lingua del quaderno',
    'La lingua del quaderno non cambia in seguito.',
    'Variante di questa lezione',
    'Viene dal materiale. La tua scelta vale più del rilevamento automatico.',
    'Aggiungi lezione',
    'File del quaderno (JSON, PDF o EPUB)',
    'Il file inviato non viene modificato: l’app crea una nuova versione da scaricare.',
    'Scegli il JSON di questo quaderno',
    'Lettura del quaderno…',
    'Invia il JSON, il PDF o l’EPUB del quaderno.',
    'Hai inviato un quaderno completo senza il JSON. Per più sicurezza e file più piccoli, scarica il quaderno e il JSON separati: è l’opzione selezionata nel download.',
    'Quaderno pronto da scaricare',
    'Quaderno creato.',
    'Lezione aggiunta al quaderno.',
    'Il JSON è il file principale ed è sempre offerto. Scegli anche il PDF, l’EPUB o entrambi.',
    'La lingua di una lezione non è la lingua del quaderno.',
    'Questo materiale è in {material}; questo quaderno è di {caderno}. Crea un altro quaderno per esso.',
    'Solo un PDF o un EPUB di materiale singolo nel formato attuale dell’app può diventare un quaderno.',
    'Invia i file di un solo quaderno.',
    'Non è stato possibile creare il {formato}, che è rimasto fuori dallo ZIP.',
    'Annulla',
  ],
};

for (const [idioma, textos] of Object.entries(ROTULOS_CRIAR_CADERNO)) {
  Object.assign(
    CATALOGO[idioma],
    Object.fromEntries(CRIAR_CADERNO_PT.map((chave, i) => [chave, textos[i]]))
  );
}

// Editar lições do Caderno (Prompt 13). As chaves repetem os textos de
// `js/ui/cadernoEditar.js` e `js/study/caderno-editar.js` (um teste confere). Cada idioma é
// um objeto com a chave em português, sem depender da ordem dos textos.
const EDITAR_LICAO = {
  'en-US': {
    'Editar lição': 'Edit lesson',
    'Itens da lição': 'Lesson items',
    Remover: 'Remove',
    'Acrescentar itens (um por linha)': 'Add items (one per line)',
    'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.':
      'New items start without progress. An item that is already in the lesson is not added again.',
    'Acrescentar parágrafos no fim': 'Add paragraphs at the end',
    'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.':
      'The "Review" marks and the translation of the existing passages stay valid.',
    'Tradução dos trechos novos (uma por linha)': 'Translation of the new passages (one per line)',
    'Trechos novos: {n}': 'New passages: {n}',
    'Trocar a variante mantém o progresso. O idioma do Caderno não muda.':
      'Changing the variant keeps the progress. The notebook language does not change.',
    'Editar não é revisar: a etapa e a data de revisão da lição não mudam.':
      "Editing is not reviewing: the lesson's review stage and review date do not change.",
    'Salvar edição': 'Save changes',
    'Remover itens?': 'Remove items?',
    'Remover itens': 'Remove items',
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.':
      'The selected item will be deleted from this lesson in the new version. The file you already have keeps it.',
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.':
      'The {n} selected items will be deleted from this lesson in the new version. The file you already have keeps them.',
    'Lição editada.': 'Lesson edited.',
    'Editado no app, ainda não baixado': 'Edited in the app, not downloaded yet',
    'Essa palavra já está nesta lição.': 'That word is already in this lesson.',
    'Essa frase já está nesta lição.': 'That sentence is already in this lesson.',
    'A lição precisa de pelo menos um item.': 'The lesson needs at least one item.',
    'Esta lição não está no Caderno.': 'This lesson is not in the notebook.',
    'Nada foi alterado nesta lição.': 'Nothing was changed in this lesson.',
    'Este item não está na lição.': 'This item is not in the lesson.',
    'Esta edição não vale para o modo da lição.':
      "This change does not apply to the lesson's mode.",
    'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.':
      'Write a translation for each new passage: {n} in total, one per line.',
  },
  'es-ES': {
    'Editar lição': 'Editar lección',
    'Itens da lição': 'Elementos de la lección',
    Remover: 'Quitar',
    'Acrescentar itens (um por linha)': 'Añadir elementos (uno por línea)',
    'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.':
      'Los elementos nuevos entran sin progreso. Un elemento que ya está en la lección no se añade de nuevo.',
    'Acrescentar parágrafos no fim': 'Añadir párrafos al final',
    'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.':
      'Las marcas «Repasar» y la traducción de los fragmentos anteriores siguen valiendo.',
    'Tradução dos trechos novos (uma por linha)':
      'Traducción de los fragmentos nuevos (una por línea)',
    'Trechos novos: {n}': 'Fragmentos nuevos: {n}',
    'Trocar a variante mantém o progresso. O idioma do Caderno não muda.':
      'Cambiar la variante mantiene el progreso. El idioma del cuaderno no cambia.',
    'Editar não é revisar: a etapa e a data de revisão da lição não mudam.':
      'Editar no es repasar: la etapa y la fecha de repaso de la lección no cambian.',
    'Salvar edição': 'Guardar cambios',
    'Remover itens?': '¿Quitar elementos?',
    'Remover itens': 'Quitar elementos',
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.':
      'El elemento marcado se borrará de esta lección en la versión nueva. El archivo que ya tienes lo conserva.',
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.':
      'Los {n} elementos marcados se borrarán de esta lección en la versión nueva. El archivo que ya tienes los conserva.',
    'Lição editada.': 'Lección editada.',
    'Editado no app, ainda não baixado': 'Editado en la app, aún sin descargar',
    'Essa palavra já está nesta lição.': 'Esa palabra ya está en esta lección.',
    'Essa frase já está nesta lição.': 'Esa frase ya está en esta lección.',
    'A lição precisa de pelo menos um item.': 'La lección necesita al menos un elemento.',
    'Esta lição não está no Caderno.': 'Esta lección no está en el cuaderno.',
    'Nada foi alterado nesta lição.': 'No se cambió nada en esta lección.',
    'Este item não está na lição.': 'Este elemento no está en la lección.',
    'Esta edição não vale para o modo da lição.': 'Este cambio no vale para el modo de la lección.',
    'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.':
      'Escribe una traducción para cada fragmento nuevo: {n} en total, una por línea.',
  },
  'fr-FR': {
    'Editar lição': 'Modifier la leçon',
    'Itens da lição': 'Éléments de la leçon',
    Remover: 'Retirer',
    'Acrescentar itens (um por linha)': 'Ajouter des éléments (un par ligne)',
    'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.':
      'Les nouveaux éléments commencent sans progression. Un élément déjà présent dans la leçon n’est pas ajouté à nouveau.',
    'Acrescentar parágrafos no fim': 'Ajouter des paragraphes à la fin',
    'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.':
      'Les marques « Réviser » et la traduction des passages existants restent valables.',
    'Tradução dos trechos novos (uma por linha)':
      'Traduction des nouveaux passages (une par ligne)',
    'Trechos novos: {n}': 'Nouveaux passages : {n}',
    'Trocar a variante mantém o progresso. O idioma do Caderno não muda.':
      'Changer de variante conserve la progression. La langue du cahier ne change pas.',
    'Editar não é revisar: a etapa e a data de revisão da lição não mudam.':
      'Modifier n’est pas réviser : l’étape et la date de révision de la leçon ne changent pas.',
    'Salvar edição': 'Enregistrer les modifications',
    'Remover itens?': 'Retirer des éléments ?',
    'Remover itens': 'Retirer les éléments',
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.':
      'L’élément coché sera supprimé de cette leçon dans la nouvelle version. Le fichier que vous avez déjà le conserve.',
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.':
      'Les {n} éléments cochés seront supprimés de cette leçon dans la nouvelle version. Le fichier que vous avez déjà les conserve.',
    'Lição editada.': 'Leçon modifiée.',
    'Editado no app, ainda não baixado': 'Modifié dans l’app, pas encore téléchargé',
    'Essa palavra já está nesta lição.': 'Ce mot est déjà dans cette leçon.',
    'Essa frase já está nesta lição.': 'Cette phrase est déjà dans cette leçon.',
    'A lição precisa de pelo menos um item.': 'La leçon doit contenir au moins un élément.',
    'Esta lição não está no Caderno.': 'Cette leçon n’est pas dans le cahier.',
    'Nada foi alterado nesta lição.': 'Rien n’a été modifié dans cette leçon.',
    'Este item não está na lição.': 'Cet élément n’est pas dans la leçon.',
    'Esta edição não vale para o modo da lição.':
      'Cette modification ne s’applique pas au mode de la leçon.',
    'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.':
      'Écrivez une traduction pour chaque nouveau passage : {n} au total, une par ligne.',
  },
  'ja-JP': {
    'Editar lição': 'レッスンを編集',
    'Itens da lição': 'レッスンの項目',
    Remover: '削除',
    'Acrescentar itens (um por linha)': '項目を追加（1 行に 1 つ）',
    'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.':
      '新しい項目は進捗なしで追加されます。レッスンにすでにある項目は追加されません。',
    'Acrescentar parágrafos no fim': '最後に段落を追加',
    'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.':
      '「復習」の印と、既存の部分の翻訳はそのまま有効です。',
    'Tradução dos trechos novos (uma por linha)': '新しい部分の翻訳（1 行に 1 つ）',
    'Trechos novos: {n}': '新しい部分：{n}',
    'Trocar a variante mantém o progresso. O idioma do Caderno não muda.':
      'バリエーションを変えても進捗はそのままです。ノートの言語は変わりません。',
    'Editar não é revisar: a etapa e a data de revisão da lição não mudam.':
      '編集は復習ではありません。レッスンの復習段階と復習日は変わりません。',
    'Salvar edição': '変更を保存',
    'Remover itens?': '項目を削除しますか？',
    'Remover itens': '項目を削除',
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.':
      'チェックした項目は新しい版でこのレッスンから削除されます。お手元のファイルには残ります。',
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.':
      'チェックした {n} 個の項目は新しい版でこのレッスンから削除されます。お手元のファイルには残ります。',
    'Lição editada.': 'レッスンを編集しました。',
    'Editado no app, ainda não baixado': 'アプリで編集済み、まだダウンロードしていません',
    'Essa palavra já está nesta lição.': 'その単語はすでにこのレッスンにあります。',
    'Essa frase já está nesta lição.': 'その文はすでにこのレッスンにあります。',
    'A lição precisa de pelo menos um item.': 'レッスンには少なくとも 1 つの項目が必要です。',
    'Esta lição não está no Caderno.': 'このレッスンはノートにありません。',
    'Nada foi alterado nesta lição.': 'このレッスンは何も変更されていません。',
    'Este item não está na lição.': 'この項目はレッスンにありません。',
    'Esta edição não vale para o modo da lição.': 'この変更はレッスンのモードには使えません。',
    'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.':
      '新しい部分ごとに翻訳を書いてください。全部で {n} つ、1 行に 1 つです。',
  },
  'zh-CN': {
    'Editar lição': '编辑课程',
    'Itens da lição': '本课条目',
    Remover: '删除',
    'Acrescentar itens (um por linha)': '添加条目（每行一个）',
    'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.':
      '新条目没有学习进度。本课中已有的条目不会重复添加。',
    'Acrescentar parágrafos no fim': '在末尾添加段落',
    'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.':
      '“复习”标记和原有片段的翻译继续有效。',
    'Tradução dos trechos novos (uma por linha)': '新片段的翻译（每行一条）',
    'Trechos novos: {n}': '新片段：{n}',
    'Trocar a variante mantém o progresso. O idioma do Caderno não muda.':
      '更换语言变体会保留学习进度。笔记本的语言不变。',
    'Editar não é revisar: a etapa e a data de revisão da lição não mudam.':
      '编辑不等于复习：本课的复习阶段和复习日期不变。',
    'Salvar edição': '保存修改',
    'Remover itens?': '删除条目？',
    'Remover itens': '删除条目',
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.':
      '勾选的条目将在新版本中从本课删除。你已有的文件仍保留它。',
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.':
      '勾选的 {n} 个条目将在新版本中从本课删除。你已有的文件仍保留它们。',
    'Lição editada.': '课程已编辑。',
    'Editado no app, ainda não baixado': '已在应用中编辑，尚未下载',
    'Essa palavra já está nesta lição.': '这个词已经在本课中。',
    'Essa frase já está nesta lição.': '这个句子已经在本课中。',
    'A lição precisa de pelo menos um item.': '本课至少需要一个条目。',
    'Esta lição não está no Caderno.': '这一课不在笔记本中。',
    'Nada foi alterado nesta lição.': '本课没有任何修改。',
    'Este item não está na lição.': '这个条目不在本课中。',
    'Esta edição não vale para o modo da lição.': '这项修改不适用于本课的模式。',
    'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.':
      '请为每个新片段写一条翻译：共 {n} 条，每行一条。',
  },
  'ru-RU': {
    'Editar lição': 'Изменить урок',
    'Itens da lição': 'Элементы урока',
    Remover: 'Удалить',
    'Acrescentar itens (um por linha)': 'Добавить элементы (по одному в строке)',
    'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.':
      'Новые элементы добавляются без прогресса. Элемент, который уже есть в уроке, повторно не добавляется.',
    'Acrescentar parágrafos no fim': 'Добавить абзацы в конец',
    'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.':
      'Отметки «Повторить» и перевод прежних фрагментов остаются в силе.',
    'Tradução dos trechos novos (uma por linha)': 'Перевод новых фрагментов (по одному в строке)',
    'Trechos novos: {n}': 'Новых фрагментов: {n}',
    'Trocar a variante mantém o progresso. O idioma do Caderno não muda.':
      'Смена варианта языка сохраняет прогресс. Язык тетради не меняется.',
    'Editar não é revisar: a etapa e a data de revisão da lição não mudam.':
      'Изменение — не повторение: этап и дата повторения урока не меняются.',
    'Salvar edição': 'Сохранить изменения',
    'Remover itens?': 'Удалить элементы?',
    'Remover itens': 'Удалить элементы',
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.':
      'Отмеченный элемент будет удалён из этого урока в новой версии. В вашем текущем файле он останется.',
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.':
      'Отмеченные элементы ({n}) будут удалены из этого урока в новой версии. В вашем текущем файле они останутся.',
    'Lição editada.': 'Урок изменён.',
    'Editado no app, ainda não baixado': 'Изменено в приложении, ещё не скачано',
    'Essa palavra já está nesta lição.': 'Это слово уже есть в этом уроке.',
    'Essa frase já está nesta lição.': 'Эта фраза уже есть в этом уроке.',
    'A lição precisa de pelo menos um item.': 'В уроке должен быть хотя бы один элемент.',
    'Esta lição não está no Caderno.': 'Этого урока нет в тетради.',
    'Nada foi alterado nesta lição.': 'В этом уроке ничего не изменено.',
    'Este item não está na lição.': 'Этого элемента нет в уроке.',
    'Esta edição não vale para o modo da lição.': 'Это изменение не подходит для режима урока.',
    'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.':
      'Напишите перевод для каждого нового фрагмента: всего {n}, по одному в строке.',
  },
  'it-IT': {
    'Editar lição': 'Modifica lezione',
    'Itens da lição': 'Elementi della lezione',
    Remover: 'Rimuovi',
    'Acrescentar itens (um por linha)': 'Aggiungi elementi (uno per riga)',
    'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.':
      'I nuovi elementi partono senza progressi. Un elemento già presente nella lezione non viene aggiunto di nuovo.',
    'Acrescentar parágrafos no fim': 'Aggiungi paragrafi alla fine',
    'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.':
      'I segni «Ripassa» e la traduzione dei passaggi esistenti restano validi.',
    'Tradução dos trechos novos (uma por linha)': 'Traduzione dei nuovi passaggi (una per riga)',
    'Trechos novos: {n}': 'Nuovi passaggi: {n}',
    'Trocar a variante mantém o progresso. O idioma do Caderno não muda.':
      'Cambiare variante mantiene i progressi. La lingua del quaderno non cambia.',
    'Editar não é revisar: a etapa e a data de revisão da lição não mudam.':
      'Modificare non è ripassare: la fase e la data di ripasso della lezione non cambiano.',
    'Salvar edição': 'Salva modifiche',
    'Remover itens?': 'Rimuovere gli elementi?',
    'Remover itens': 'Rimuovi elementi',
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.':
      'L’elemento selezionato sarà eliminato da questa lezione nella nuova versione. Il file che hai già lo conserva.',
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.':
      'I {n} elementi selezionati saranno eliminati da questa lezione nella nuova versione. Il file che hai già li conserva.',
    'Lição editada.': 'Lezione modificata.',
    'Editado no app, ainda não baixado': 'Modificato nell’app, non ancora scaricato',
    'Essa palavra já está nesta lição.': 'Questa parola è già in questa lezione.',
    'Essa frase já está nesta lição.': 'Questa frase è già in questa lezione.',
    'A lição precisa de pelo menos um item.': 'La lezione deve avere almeno un elemento.',
    'Esta lição não está no Caderno.': 'Questa lezione non è nel quaderno.',
    'Nada foi alterado nesta lição.': 'Non è stato modificato nulla in questa lezione.',
    'Este item não está na lição.': 'Questo elemento non è nella lezione.',
    'Esta edição não vale para o modo da lição.':
      'Questa modifica non vale per la modalità della lezione.',
    'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.':
      'Scrivi una traduzione per ogni nuovo passaggio: {n} in tutto, una per riga.',
  },
};

for (const [idioma, textos] of Object.entries(EDITAR_LICAO))
  Object.assign(CATALOGO[idioma], textos);

const ATRIBUTOS_TRADUZIVEIS = ['aria-label', 'placeholder', 'title', 'alt'];
const textosOriginais = new WeakMap();
const ultimasTraducoes = new WeakMap();
const atributosOriginais = new WeakMap();
const ultimosAtributos = new WeakMap();
let observador;

function normalizar(texto) {
  return String(texto).replace(/\s+/g, ' ').trim();
}

// Chaves com marcadores, como "Estudar palavras capturadas ({n})", reconhecem textos com
// números ou nomes. O formato do valor depende do nome do marcador; o valor capturado é
// mantido como está, exceto em {t}, que também é traduzido (idiomas, estados, erros).
const MARCADOR = /\{(\w+)\}/g;
const FORMATOS = { n: '\\d+', atual: '\\d+', total: '\\d+', v: '[\\d.,]+' };
const textoFixo = (chave) => chave.replace(MARCADOR, '').length;

function compilarModelo(chave) {
  const partes = chave.split(MARCADOR);
  const padrao = partes.map((parte, i) =>
    i % 2
      ? `(?<${parte}>${FORMATOS[parte] || '.+?'})`
      : parte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  return { chave, regex: new RegExp(`^${padrao.join('')}$`, 'u') };
}

// Os mais específicos (com mais texto fixo) são testados primeiro.
const MODELOS = [...new Set(Object.values(CATALOGO).flatMap(Object.keys))]
  .filter((chave) => chave.search(MARCADOR) !== -1)
  .sort((a, b) => textoFixo(b) - textoFixo(a))
  .map(compilarModelo);

function traduzirModelo(original, idioma) {
  const catalogo = CATALOGO[idioma];
  for (const { chave, regex } of MODELOS) {
    const achado = catalogo[chave] && regex.exec(original);
    if (!achado) continue;
    return catalogo[chave].replace(MARCADOR, (marcador, nome) => {
      const valor = achado.groups[nome];
      if (valor === undefined) return marcador;
      return nome === 't' ? buscarTraducao(valor, idioma) || valor : valor;
    });
  }
  return undefined;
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
  const modelo = traduzirModelo(original, idioma);
  if (modelo) return modelo;
  const comIcone = original.match(/^((?:\p{Extended_Pictographic}|[←✕★])\uFE0F?\s+)(.+)$/u);
  const semIcone = comIcone && buscarTraducao(comIcone[2], idioma);
  if (semIcone) return `${comIcone[1]}${semIcone}`;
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

/** Chaves (textos de origem em português) presentes no catálogo de um idioma. */
export function chavesDoCatalogo(idioma) {
  return Object.keys(CATALOGO[idioma] || {});
}
