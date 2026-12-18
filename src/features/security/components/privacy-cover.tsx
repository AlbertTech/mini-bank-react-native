import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { colors } from '@/shared/theme';

/** Shown while the app isn't in front, so balances never appear in the app switcher. */
export function PrivacyCover() {
  return (
    <View style={styles.cover}>
      <AppText variant="title" color={colors.onPrimary}>
        Mini Bank
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
