import { Mp3Builder, obterEncoderMp3, prepararTrecho } from './mp3.js';
import { iniciarWorkerMp3 } from './mp3-worker-runtime.js';

iniciarWorkerMp3(self, { obterEncoderMp3, Mp3Builder, prepararTrecho });
