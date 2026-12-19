import { translate } from '../services/i18n.js';
import { openDialog } from './dialog.js';

export async function askVoiceConsent(voice, local, signal) {
  const description =
    voice.localService === false
      ? translate('A voz selecionada, {voice}, é online.').replace(
          '{voice}',
          () => voice.name || voice.lang
        )
      : translate('O navegador não informou se a voz selecionada é local.');
  const warning = translate(
    'Para gerar o áudio, o navegador pode enviar o texto ao fornecedor da voz. Sua escolha vale só para esta visita.'
  );
  const buttons = [{ value: 'online', label: translate('Permitir vozes online') }];
  if (local)
    buttons.push({
      value: 'local',
      label: translate('Usar voz local ({voice})').replace(
        '{voice}',
        () => local.name || local.lang
      ),
    });
  buttons.push(
    { value: 'silent', label: translate('Estudar sem áudio') },
    { value: '', label: translate('Cancelar'), style: 'ghost' }
  );
  const { closed, fechar } = openDialog({
    titulo: translate('Permitir o uso de vozes online?'),
    message: `${description} ${warning}`,
    buttons,
    focus: 'button:last-child',
    bind(dialog, close) {
      // O navegador pode devolver o foco antes do evento close e permitir outro teste de voz.
      dialog.addEventListener('submit', (event) => {
        event.preventDefault();
        close(event.submitter?.value);
      });
      dialog.classList.add('dialog--voice');
    },
  });
  const cancel = () => fechar();
  signal.addEventListener('abort', cancel, { once: true });
  const result = await closed;
  signal.removeEventListener('abort', cancel);
  return result;
}
