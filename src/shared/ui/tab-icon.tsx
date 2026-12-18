import { type ColorValue, Text } from 'react-native';

/** Simple text glyphs, so the tab bar needs no icon font. */
export function TabIcon({ glyph, color }: { glyph: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 18 }}>{glyph}</Text>;
}
