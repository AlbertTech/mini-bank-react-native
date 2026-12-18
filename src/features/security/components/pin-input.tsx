import { StyleSheet, TextInput } from 'react-native';

import { config } from '@/core/config';
import { colors, radius } from '@/shared/theme';

interface PinInputProps {
  value: string;
  onChange: (digits: string) => void;
  editable?: boolean;
  accessibilityLabel: string;
}

export function PinInput({ value, onChange, editable = true, accessibilityLabel }: PinInputProps) {
  return (
    <TextInput
      value={value}
      onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, config.pinLength))}
      keyboardType="number-pad"
      secureTextEntry
      maxLength={config.pinLength}
      autoFocus
      editable={editable}
      accessibilityLabel={accessibilityLabel}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 60,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    fontSize: 28,
    letterSpacing: 14,
    textAlign: 'center',
    color: colors.text,
  },
});
