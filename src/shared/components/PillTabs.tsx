import React, { ComponentType } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { colors } from '../../core/theme/colors';
import { IconProps } from '../icons/HeaderIcons';

export interface PillTab<K extends string> {
  key: K;
  label: string;
  /** Number shown as "Label (n)" */
  count?: number | null;
  Icon?: ComponentType<IconProps>;
}

interface Props<K extends string> {
  tabs: PillTab<K>[];
  value: K;
  onChange: (key: K) => void;
}

/** Sideways-scrolling pill tabs */
function PillTabs<K extends string>({ tabs, value, onChange }: Props<K>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {tabs.map(({ key, label, count, Icon }) => {
        const active = value === key;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.tab, active && styles.tabActive]}
          >
            {Icon ? <Icon color={active ? colors.onPrimary : colors.textSecondary} size={16} /> : null}
            <Text style={[styles.text, active && styles.textActive]}>
              {label}
              {count != null ? ` (${count})` : ''}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // A horizontal ScrollView is flexible by default: in a screen column it was squeezed by the
  // list below and cut the tabs. Fixed to its content height instead.
  scroll: { flexGrow: 0, flexShrink: 0 },
  row: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10, gap: 8, alignItems: 'center' },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#E6EDF4',
  },
  tabActive: { backgroundColor: colors.primary },
  text: { fontSize: 13.5, fontWeight: '700', color: colors.textSecondary },
  textActive: { color: colors.onPrimary },
});

export default PillTabs;
