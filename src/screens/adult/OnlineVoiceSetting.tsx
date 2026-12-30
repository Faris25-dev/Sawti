import { useEffect, useState } from 'react';
import { AdultButton, Buttons, Choice, Note } from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import type { VoiceConsent } from '../../domain/consent';
import { isOnlineVoiceReady } from '../../speech/voiceServer';
import { sawti, useSawti } from '../../storage/sawti';
import { onlineVoiceCopy } from '../../strings/ar';

/** Off until an adult reads what is sent, and to whom, and agrees (P2, H9). */
export function OnlineVoiceSetting() {
  const { onlineVoiceAllowed } = useSawti();
  const [asking, setAsking] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let open = true;
    void isOnlineVoiceReady().then((answer) => {
      if (open) setReady(answer);
    });
    return () => {
      open = false;
    };
  }, []);
  // When it is on, the adult can always turn it off, also without internet.
  if (!ready && !onlineVoiceAllowed) return null;

  const agree = (givenBy: VoiceConsent['givenBy']) => {
    void sawti.allowOnlineVoice({
      agreedAt: new Date().toISOString(),
      until: null,
      givenBy,
      purpose: onlineVoiceCopy.explanation,
    });
    setAsking(false);
  };

  return (
    <>
      <Choice
        label={onlineVoiceCopy.title}
        value={onlineVoiceAllowed}
        options={[
          { value: false, label: onlineVoiceCopy.off },
          { value: true, label: onlineVoiceCopy.on },
        ]}
        onChange={(wanted) => {
          if (!wanted) void sawti.stopOnlineVoice();
          else if (!onlineVoiceAllowed) setAsking(true);
        }}
      />
      <Note>{onlineVoiceCopy.note}</Note>
      {asking ? (
        <Dialog
          title={onlineVoiceCopy.question}
          text={onlineVoiceCopy.explanation}
          onClose={() => setAsking(false)}
        >
          <Buttons>
            <AdultButton
              label={onlineVoiceCopy.agreeUser}
              kind="strong"
              onPress={() => agree('user')}
            />
            <AdultButton
              label={onlineVoiceCopy.agreeGuardian}
              kind="strong"
              onPress={() => agree('guardian')}
            />
          </Buttons>
        </Dialog>
      ) : null}
    </>
  );
}
