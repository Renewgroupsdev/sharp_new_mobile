import React, { memo } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors } from '../../core/theme/colors';
import { CloseIcon, SearchIcon } from '../icons/ActionIcons';

interface Props {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
}

/** Rounded search box with a clear button */
const SearchBar = ({ value, onChange, placeholder }: Props) => (
  <View style={styles.search}>
    <SearchIcon color={colors.textMuted} size={18} />
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      style={styles.input}
      autoCapitalize="none"
      autoCorrect={false}
      returnKeyType="search"
    />
    {value ? (
      <Pressable onPress={() => onChange('')} hitSlop={8} accessibilityLabel="Clear search">
        <CloseIcon color={colors.textMuted} size={16} strokeWidth={2.2} />
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  input: { flex: 1, fontSize: 14.5, color: colors.text, paddingVertical: 0 },
});

export default memo(SearchBar);
