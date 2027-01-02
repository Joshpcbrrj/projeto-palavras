/**
 * Service worker: guarda os arquivos do app em cache por versão e permite
 * instalá-lo como PWA. Os arquivos do próprio site vêm primeiro do cache, e a
 * navegação cai no index.html guardado. Ainda não há promessa de uso sem rede:
 * ela chega com o Prompt 54 e o teste do Prompt 18 (Decisão 54).
 *
 * Ao publicar uma nova versão, altere VERSION para que os clientes baixem os
 * arquivos atualizados. Os caminhos são relativos para funcionar em
 * subdiretórios (ex.: GitHub Pages em /projeto-palavras/).
 */

const VERSION = 'v3.67.0';
const APP_CACHE = `aprendendo-palavras-${VERSION}`;
const CDN_CACHE = 'aprendendo-palavras-cdn';

const APP_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './fonts/TwemojiCountryFlags.woff2',
  './docs/img/donate-pix.png',
  './docs/img/donate-bitcoin.png',
  './docs/img/donate-hiddenswap.png',
  './css/settings/tokens.css',
  './css/base/reset.css',
  './css/layout/structure.css',
  './css/utilities/utilities.css',
  './css/utilities/animations.css',
  './css/components/card.css',
  './css/components/button.css',
  './css/components/form.css',
  './css/components/switch.css',
  './css/components/segmented-control.css',
  './css/components/chip.css',
  './css/components/badge.css',
  './css/components/save-status.css',
  './css/components/tabs.css',
  './css/components/progress-bar.css',
  './css/components/table.css',
  './css/components/dialog.css',
  './css/components/toast.css',
  './css/components/shortcuts.css',
  './css/components/more-options.css',
  './css/components/key-guide.css',
  './css/components/file-check.css',
  './css/layout/screen.css',
  './css/screens/home.css',
  './css/screens/study.css',
  './css/screens/text.css',
  './css/screens/review.css',
  './css/screens/progress.css',
  './css/screens/create.css',
  './css/screens/notebook.css',
  './css/screens/manage.css',
  './css/screens/notes.css',
  './css/screens/conflicts.css',
  './css/screens/content.css',
  './css/screens/calendar.css',
  './css/screens/queue.css',
  './css/screens/file-viewer.css',
  './js/main.js',
  './js/config.js',
  './js/audio/index.js',
  './js/ui/addToNotebook.js',
  './js/ui/backLink.js',
  './js/ui/voiceConsent.js',
  './js/audio/reader.js',
  './js/audio/speaker.js',
  './js/audio/voice-help.js',
  './js/audio/voices.js',
  './js/audio/export/engines.js',
  './js/audio/export/id3.js',
  './js/audio/export/index.js',
  './js/audio/export/kokoro-worker.js',
  './js/audio/export/kokoro-worker-runtime.js',
  './js/audio/export/mp3.js',
  './js/audio/export/mp3-worker.js',
  './js/audio/export/mp3-worker-client.js',
  './js/audio/export/mp3-worker-runtime.js',
  './js/audio/export/plan.js',
  './js/audio/export/preview.js',
  './js/core/dom.js',
  './js/core/markdown.js',
  './js/core/nav.js',
  './js/core/router.js',
  './js/core/utils.js',
  './js/epub/exporter.js',
  './js/epub/notebook-recovery.js',
  './js/epub/importer.js',
  './js/epub/book.js',
  './js/files/compression.js',
  './js/files/zip-entries.js',
  './js/files/shn.js',
  './js/files/shn-importer.js',
  './js/pdf/exporter.js',
  './js/pdf/cover-recovery.js',
  './js/contracts/codec.js',
  './js/contracts/fields.js',
  './js/contracts/review.js',
  './js/contracts/shn.js',
  './js/contracts/validation.js',
  './js/files/importer.js',
  './js/pdf/layout.js',
  './js/pdf/recovery-pages.js',
  './js/study/notebook-dates.js',
  './js/study/notebook-errors.js',
  './js/study/recovery-dates.js',
  './js/study/recovery-labels.js',
  './js/study/recovery-reader.js',
  './js/study/recovery-note-split.js',
  './js/contracts/package.js',
  './js/pdf/notebook-recovery.js',
  './js/i18n/en-US.js',
  './js/i18n/es-ES.js',
  './js/i18n/fr-FR.js',
  './js/i18n/it-IT.js',
  './js/i18n/ja-JP.js',
  './js/i18n/ru-RU.js',
  './js/i18n/zh-CN.js',
  './js/pdf/importer.js',
  './js/files/legacy.js',
  './js/pdf/libs.js',
  './js/pdf/raster.js',
  './js/pdf/translate.js',
  './js/screens/MenuScreen.js',
  './js/screens/LanguagesScreen.js',
  './js/screens/SupportScreen.js',
  './js/screens/CalendarScreen.js',
  './js/screens/FileViewerScreen.js',
  './js/screens/file-viewer/range.js',
  './js/screens/file-viewer/use.js',
  './js/screens/file-viewer/views.js',
  './js/services/external-file.js',
  './js/study/file-excerpt.js',
  './js/study/file-parts.js',
  './js/study/file-viewer-texts.js',
  './js/study/page-parts.js',
  './js/ui/fileViewerLink.js',
  './js/ui/reviewCalendar.js',
  './js/study/review-calendar.js',
  './js/study/review-calendar-texts.js',
  './js/screens/DailyQueueScreen.js',
  './js/screens/ErrorSessionScreen.js',
  './js/study/daily-queue.js',
  './js/study/daily-queue-texts.js',
  './js/study/error-session.js',
  './js/study/error-session-texts.js',
  './js/screens/ContentEditorScreen.js',
  './js/screens/content/form.js',
  './js/screens/content/add.js',
  './js/screens/content/save.js',
  './js/screens/ManageNotebookScreen.js',
  './js/screens/manage/texts.js',
  './js/screens/manage/upload.js',
  './js/screens/manage/workspace.js',
  './js/screens/manage/epub-view.js',
  './js/screens/manage/pdf-view.js',
  './js/screens/manage/preview.js',
  './js/screens/manage/actions.js',
  './js/screens/ReviewScreen.js',
  './js/screens/review/texts.js',
  './js/screens/review/state.js',
  './js/screens/review/materials.js',
  './js/screens/review/files.js',
  './js/screens/review/actions.js',
  './js/screens/StudyScreen.js',
  './js/screens/study/source.js',
  './js/screens/study/settings.js',
  './js/screens/study/session.js',
  './js/screens/study/listening.js',
  './js/screens/study/quiz.js',
  './js/screens/study/dictation.js',
  './js/screens/study/result.js',
  './js/screens/study/export.js',
  './js/screens/study/round.js',
  './js/screens/TextScreen.js',
  './js/screens/text/editor.js',
  './js/screens/text/reader.js',
  './js/screens/text/playback.js',
  './js/screens/text/vocabulary.js',
  './js/screens/text/cloze.js',
  './js/screens/text/export.js',
  './js/services/notebook-files.js',
  './js/services/uploaded-notebook.js',
  './js/services/notebook-recovery.js',
  './js/services/file-check.js',
  './js/services/export-epub.js',
  './js/services/export.js',
  './js/services/i18n.js',
  './js/services/i18n/loader.js',
  './js/services/i18n/models.js',
  './js/services/i18n/observer.js',
  './js/services/i18n/registry.js',
  './js/services/i18n/translate.js',
  './js/services/settings.js',
  './js/services/storage.js',
  './js/services/tsv.js',
  './js/study/session.js',
  './js/study/progress.js',
  './js/study/notebook.js',
  './js/study/notebook-content.js',
  './js/study/notebook-study.js',
  './js/study/review-mode.js',
  './js/study/lesson-review.js',
  './js/study/lesson-review-flow.js',
  './js/study/notebook-material.js',
  './js/study/notebook-edit.js',
  './js/study/notebook-repeated.js',
  './js/study/notebook-types.js',
  './js/study/lesson-details.js',
  './js/study/notebook-items.js',
  './js/study/notebook-manage.js',
  './js/study/notebook-name.js',
  './js/study/notebook-notes.js',
  './js/study/internal-links.js',
  './js/application/manage-download.js',
  './js/study/manage-download.js',
  './js/study/manage-session.js',
  './js/study/notebook-copy.js',
  './js/study/notebook-file-types.js',
  './js/study/export-summary.js',
  './js/study/file-check.js',
  './js/study/notebook-recovery.js',
  './js/study/open-notebooks.js',
  './js/study/notebook-conflicts.js',
  './js/study/written-lesson.js',
  './js/study/home-actions.js',
  './js/study/content-editor.js',
  './js/study/save-status.js',
  './js/study/content-edit.js',
  './js/study/passage-translations.js',
  './js/study/content-file.js',
  './js/study/notebook-type-change.js',
  './js/study/study-result.js',
  './js/study/practice-round.js',
  './js/study/quiz-options.js',
  './js/study/dictation-compare.js',
  './js/study/study-export.js',
  './js/study/open-materials.js',
  './js/pdf/notebook.js',
  './js/pdf/notes.js',
  './js/epub/notebook.js',
  './js/text/common-words.js',
  './js/text/extract.js',
  './js/text/language.js',
  './js/text/subtitles.js',
  './js/text/verse.js',
  './js/ui/notebookActions.js',
  './js/ui/notebookActions/common.js',
  './js/ui/notebookActions/lessonList.js',
  './js/ui/notebookActions/newVersion.js',
  './js/ui/notebookActions/upload.js',
  './js/ui/openNotebooks.js',
  './js/ui/openNotebooks/card.js',
  './js/ui/openNotebooks/conflict.js',
  './js/ui/openNotebooks/actions.js',
  './js/ui/writtenLesson.js',
  './js/ui/homeActions.js',
  './js/ui/chooseNotebook.js',
  './js/ui/notebookCalendar.js',
  './js/ui/notebookEdit.js',
  './js/ui/noteToolbar.js',
  './js/ui/notebookNotes.js',
  './js/ui/newLessonType.js',
  './js/ui/passageTranslations.js',
  './js/ui/receivedTypes.js',
  './js/ui/editNotebook.js',
  './js/ui/manageFocus.js',
  './js/ui/moreOptions.js',
  './js/ui/restrictedType.js',
  './js/ui/rebuildNotebook.js',
  './js/ui/lessonDetailsForm.js',
  './js/ui/lessonReview.js',
  './js/ui/notebookDownload.js',
  './js/ui/saveStatus.js',
  './js/ui/pdfViewer.js',
  './js/ui/epubViewer.js',
  './js/ui/externalChapter.js',
  './js/ui/filePages.js',
  './js/pdf/outline.js',
  './js/pdf/character-maps.js',
  './js/pdf/character-map-hashes.js',
  './js/ui/fileCheck.js',
  './js/ui/components.js',
  './js/ui/dialog.js',
  './js/ui/exportActions.js',
  './js/ui/mp3Dialog.js',
  './js/ui/focusScroll.js',
  './js/ui/studyOutputs.js',
  './js/ui/theme.js',
  './js/ui/toast.js',
];

// Bibliotecas de PDF e EPUB (carregadas sob demanda), guardadas no cache como
// otimização (também vêm primeiro do cache).
const CDN_FILES = [
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/4.2.1/jspdf.umd.min.js',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.min.mjs',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.worker.min.mjs',
  'https://cdn.jsdelivr.net/npm/fflate@0.8.4/esm/browser.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      // `cache: 'reload'` busca direto no servidor, ignorando o cache HTTP do navegador
      // (o GitHub Pages permite guardar cada arquivo por 10 min). Sem isso, a versão nova
      // podia ser montada com alguns arquivos antigos, e o app ficava com a tela vazia.
      await cache.addAll(APP_FILES.map((url) => new Request(url, { cache: 'reload' })));
      // As bibliotecas são opcionais: uma falha de rede não deve impedir a instalação.
      const cdn = await caches.open(CDN_CACHE);
      await Promise.all(CDN_FILES.map((url) => cdn.add(url).catch(() => undefined)));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith('aprendendo-palavras') && name !== APP_CACHE && name !== CDN_CACHE
          )
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_CACHE);
        const cached = await cache.match(request, { ignoreSearch: true });
        if (cached) return cached;
        try {
          return await fetch(request);
        } catch (error) {
          if (request.mode === 'navigate') return cache.match('./index.html');
          throw error;
        }
      })()
    );
    return;
  }

  // Bibliotecas com versão fixa na URL (cdnjs e jsDelivr): podem ficar em cache para sempre.
  if (url.hostname === 'cdnjs.cloudflare.com' || url.hostname === 'cdn.jsdelivr.net') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CDN_CACHE);
        const cached = await cache.match(request);
        if (cached) return cached;
        const answer = await fetch(request);
        if (answer.ok) cache.put(request, answer.clone());
        return answer;
      })()
    );
  }
});
