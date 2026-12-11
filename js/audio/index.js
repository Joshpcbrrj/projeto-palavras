/**
 * Instâncias compartilhadas de áudio usadas pelas telas.
 */

import { settings } from '../services/settings.js';
import { Speaker } from './speaker.js';
import { VoiceManager } from './voices.js';

export const voices = new VoiceManager({
  preferences: {
    getVoice: (language) => settings.getVoice(language),
    setVoice: (language, uri) => settings.setVoice(language, uri),
  },
});

export const speaker = new Speaker({ vozes: voices });
