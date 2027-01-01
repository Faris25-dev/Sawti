import { sawti } from '../storage/sawti';
import { createOnlineVoice } from './onlineVoice.ts';
import { SoundMaker } from './soundMaker.ts';
import { soundOf, voiceFor } from './speech';
import { voiceServer } from './voiceServer';

/** The one that makes the app's sounds, or null when there is no server. */
export const soundMaker = voiceServer
  ? new SoundMaker({
      online: createOnlineVoice(voiceServer),
      save: (voice, text, sound) => sawti.saveSound(voice, text, sound),
    })
  : null;

/** Asks for the sounds this profile still needs. Call after every change. */
export function makeMissingSounds(): void {
  const { profile, onlineVoiceAllowed, status } = sawti.getState();
  const voice = voiceFor(profile);
  soundMaker?.want({
    texts: sawti
      .writtenTexts()
      .filter((text) => !soundOf({ symbolId: '', text, spoken: text }, voice)),
    voice,
    // The online voice is only Jordanian.
    allowed: status === 'ready' && onlineVoiceAllowed && profile.dialect === 'jo',
  });
}
