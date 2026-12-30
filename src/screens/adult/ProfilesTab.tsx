import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AdultButton,
  Buttons,
  Choice,
  Field,
  Note,
  SavedField,
  Section,
} from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import type { Profile } from '../../domain/types';
import { sawti, useSawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';

/** One board per user. Each profile keeps its own words and options. */
export function ProfilesTab() {
  const { profile, profiles } = useSawti();
  const [naming, setNaming] = useState<'new' | 'copy' | null>(null);
  const [name, setName] = useState('');
  const [deleting, setDeleting] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);

  const run = (job: Promise<unknown>) => {
    setFailed(false);
    job.catch(() => setFailed(true));
  };
  const others = profiles.filter((item) => item.id !== profile.id);

  return (
    <>
      <Section title={adultCopy.currentProfile}>
        <Note>{adultCopy.profilesNote}</Note>
        {failed ? <Note warning>{adultCopy.profileFailed}</Note> : null}
        <SavedField
          label={adultCopy.profileName}
          value={profile.name}
          onChange={(next) => run(sawti.updateProfile({ name: next }))}
        />
        <Choice
          label={adultCopy.speaker}
          value={profile.speaker}
          options={[
            { value: 'masculine', label: adultCopy.speakerMan },
            { value: 'feminine', label: adultCopy.speakerWoman },
          ]}
          onChange={(speaker) => run(sawti.updateProfile({ speaker }))}
        />
        <Buttons>
          <AdultButton label={adultCopy.addProfile} onPress={() => setNaming('new')} />
          <AdultButton label={adultCopy.copyProfile} onPress={() => setNaming('copy')} />
          {others.length > 0 ? (
            <AdultButton
              label={adultCopy.deleteProfile}
              kind="danger"
              onPress={() => setDeleting(profile)}
            />
          ) : null}
        </Buttons>
      </Section>
      {others.length > 0 ? (
        <Section title={adultCopy.otherProfiles}>
          {others.map((item) => (
            <View key={item.id} style={styles.profile}>
              <Text style={styles.name}>{item.name}</Text>
              <Buttons>
                <AdultButton
                  label={adultCopy.open}
                  spokenLabel={`${adultCopy.open}: ${item.name}`}
                  kind="strong"
                  onPress={() => run(sawti.openProfile(item.id))}
                />
                <AdultButton
                  label={adultCopy.deleteProfile}
                  spokenLabel={`${adultCopy.deleteProfile}: ${item.name}`}
                  kind="danger"
                  onPress={() => setDeleting(item)}
                />
              </Buttons>
            </View>
          ))}
        </Section>
      ) : null}
      {naming ? (
        <Dialog
          title={naming === 'new' ? adultCopy.addProfile : adultCopy.copyProfile}
          confirm={
            name.trim()
              ? {
                  label: adultCopy.save,
                  onPress: () => {
                    run(
                      naming === 'new'
                        ? sawti.addProfile(name)
                        : sawti.copyProfile(profile.id, name),
                    );
                    setNaming(null);
                    setName('');
                  },
                }
              : undefined
          }
          onClose={() => setNaming(null)}
        >
          <Field
            label={naming === 'new' ? adultCopy.newProfileName : adultCopy.copyName}
            value={name}
            onChange={setName}
          />
        </Dialog>
      ) : null}
      {deleting ? (
        <Dialog
          title={`${adultCopy.deleteProfile}: ${deleting.name}`}
          text={adultCopy.deleteProfileQuestion}
          confirm={{
            label: adultCopy.deleteProfile,
            danger: true,
            onPress: () => {
              run(sawti.deleteProfile(deleting.id));
              setDeleting(null);
            },
          }}
          onClose={() => setDeleting(null)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: dimensions.gap,
  },
  name: { color: colors.heading, fontSize: dimensions.adultText, fontWeight: '700' },
});
