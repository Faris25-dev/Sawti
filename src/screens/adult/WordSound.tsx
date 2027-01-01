import { useState, useSyncExternalStore } from 'react';
import { AdultButton, Buttons, Note } from '../../components/adult/controls';
import type { SpokenWord } from '../../domain/wording';
import { soundKey } from '../../domain/wordSounds';
import { soundOf, speak, voiceFor } from '../../speech/speech';
import { soundMaker } from '../../speech/wordSoundMaker';
import { sawti, useSawti } from '../../storage/sawti';
import { soundCopy } from '../../strings/ar';
import { OnlineVoiceConsent } from './OnlineVoiceConsent';

const noSubscription = () => () => undefined;
const noneFailed: ReadonlySet<string> = new Set();
const getNone = () => noneFailed;

type Props = {
  word: SpokenWord;
  /** In a list, show something only when the sound is missing. */
  onlyMissing?: boolean;
};

/** Lets an adult hear a word, and give one they wrote a sound (B21). */
export function WordSound({ word, onlyMissing = false }: Props) {
  const { profile, settings, onlineVoiceAllowed } = useSawti();
  const failed = useSyncExternalStore(
    soundMaker?.subscribe ?? noSubscription,
    soundMaker?.getFailed ?? getNone,
    getNone,
  );
  const [asking, setAsking] = useState(false);
  const [silent, setSilent] = useState(false);
  const voice = voiceFor(profile);
  const hasSound = soundOf(word, voice) !== undefined;
  const written = sawti.writtenTexts().includes(soundKey(word.spoken));
  if (hasSound && onlyMissing) return null;

  const listen = () => {
    setSilent(false);
    void speak(
      {
        words: [word],
        dialect: profile.dialect,
        voice,
        volume: settings.volume,
        speed: settings.speed,
        onlineAllowed: onlineVoiceAllowed,
      },
      { onError: () => setSilent(true) },
    );
  };
  const missing = !hasSound && written;
  const canMake = soundMaker !== null && profile.dialect === 'jo';
  const didFail = failed.has(soundKey(word.spoken));
  return (
    <>
      {missing ? (
        <Note>
          {!canMake
            ? soundCopy.noService
            : !onlineVoiceAllowed
              ? soundCopy.needsConsent
              : didFail
                ? soundCopy.failed
                : soundCopy.making}
        </Note>
      ) : silent ? (
        <Note>{soundCopy.silent}</Note>
      ) : null}
      <Buttons>
        {missing && canMake && !onlineVoiceAllowed ? (
          <AdultButton
            label={soundCopy.make}
            spokenLabel={`${soundCopy.make}: ${word.text}`}
            kind="strong"
            onPress={() => setAsking(true)}
          />
        ) : null}
        {missing && canMake && onlineVoiceAllowed && didFail ? (
          <AdultButton
            label={soundCopy.again}
            spokenLabel={`${soundCopy.again}: ${word.text}`}
            onPress={() => soundMaker?.retry()}
          />
        ) : null}
        {hasSound || !written ? (
          <AdultButton label={soundCopy.listen} onPress={listen} />
        ) : null}
      </Buttons>
      {asking ? <OnlineVoiceConsent onClose={() => setAsking(false)} /> : null}
    </>
  );
}
