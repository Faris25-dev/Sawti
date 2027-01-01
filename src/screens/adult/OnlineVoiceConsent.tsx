import { AdultButton, Buttons } from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import type { VoiceConsent } from '../../domain/consent';
import { sawti } from '../../storage/sawti';
import { onlineVoiceCopy } from '../../strings/ar';

/** What is sent, and to whom. Nothing is sent before an adult agrees (P2). */
export function OnlineVoiceConsent({ onClose }: { onClose: () => void }) {
  const agree = (givenBy: VoiceConsent['givenBy']) => {
    void sawti.allowOnlineVoice({
      agreedAt: new Date().toISOString(),
      until: null,
      givenBy,
      purpose: onlineVoiceCopy.explanation,
    });
    onClose();
  };
  return (
    <Dialog
      title={onlineVoiceCopy.question}
      text={onlineVoiceCopy.explanation}
      onClose={onClose}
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
  );
}
