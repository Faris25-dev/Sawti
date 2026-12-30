// The one server that Replit publishes: the web page, and the online voice.
import { createServer } from 'node:http';
import { createVoiceApi } from './voiceApi.mjs';
import { serveWebPage } from './webPage.mjs';

const answerVoice = createVoiceApi({
  key: process.env.ELEVENLABS_API_KEY,
  charactersPerDay: Number(process.env.CHARACTERS_PER_DAY ?? 2000),
});
const port = Number(process.env.PORT ?? 5000);

createServer((request, response) => {
  if (request.url?.startsWith('/api/')) answerVoice(request, response);
  else {
    Promise.resolve(serveWebPage(request, response)).catch((error) => {
      console.error(`The page failed: ${error?.code ?? error?.name}.`);
      if (response.headersSent) response.destroy();
      else response.writeHead(500).end();
    });
  }
}).listen(port, '0.0.0.0', () => console.log(`Sawti is on port ${port}.`));
