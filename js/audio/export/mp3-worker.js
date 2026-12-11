import { Mp3Builder, getMp3Encoder, prepareSegment } from './mp3.js';
import { startMp3Worker } from './mp3-worker-runtime.js';

startMp3Worker(self, {
  getMp3Encoder: getMp3Encoder,
  Mp3Builder,
  prepareSegment: prepareSegment,
});
