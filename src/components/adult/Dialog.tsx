import type { ReactNode } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { AdultButton, Buttons, Note } from './controls';

type Props = {
  title: string;
  text?: string;
  /** The main answer. Without it there is only "cancel". */
  confirm?: { label: string; onPress: () => void; danger?: boolean };
  cancelLabel?: string;
  onClose: () => void;
  /** A list that fills the window instead of a short question. */
  tall?: boolean;
  children?: ReactNode;
};

/** Questions are asked in the app, because Alert does nothing on the web (C27). */
export function Dialog({
  title,
  text,
  confirm,
  cancelLabel = adultCopy.cancel,
  onClose,
  tall = false,
  children,
}: Props) {
  return (
    <Modal transparent visible onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.shade}>
          <View style={[styles.box, tall && styles.tall]}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            {text ? <Note>{text}</Note> : null}
            {children}
            <Buttons>
              {confirm ? (
                <AdultButton
                  label={confirm.label}
                  kind={confirm.danger ? 'danger' : 'strong'}
                  onPress={confirm.onPress}
                />
              ) : null}
              <AdultButton label={cancelLabel} onPress={onClose} />
            </Buttons>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  shade: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: dimensions.adultPadding,
    backgroundColor: colors.shade,
  },
  box: {
    width: '100%',
    maxWidth: dimensions.adultDialog,
    maxHeight: '100%',
    gap: dimensions.gap * 2,
    padding: dimensions.adultPadding,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  tall: { maxWidth: dimensions.adultList, flex: 1 },
  title: { color: colors.heading, fontSize: dimensions.adultTitle, fontWeight: '700' },
});
