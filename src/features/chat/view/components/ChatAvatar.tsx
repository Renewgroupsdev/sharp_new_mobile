import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { MegaphoneIcon } from '../../../../shared/icons/ActionIcons';
import { UsersIcon } from '../../../../shared/icons/MenuIcons';
import { colorFor, ConversationKind, initialsOf } from '../../model/chat.types';

interface Props {
  /** Group / announcement show an icon; a person (or no kind) shows coloured initials */
  kind?: ConversationKind;
  name: string;
  size?: number;
  online?: boolean;
}

const ChatAvatar = ({ kind, name, size = 50, online }: Props) => {
  const isPerson = !kind || kind === 'personal';
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.circle,
          { width: size, height: size, borderRadius: size / 2 },
          isPerson ? { backgroundColor: colorFor(name) } : styles.iconCircle,
        ]}
      >
        {isPerson ? (
          <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initialsOf(name)}</Text>
        ) : kind === 'group' ? (
          <UsersIcon color={colors.primary} size={size * 0.46} strokeWidth={1.9} />
        ) : (
          <MegaphoneIcon color={colors.primary} size={size * 0.46} strokeWidth={1.9} />
        )}
      </View>
      {online ? <View style={[styles.dot, { width: size * 0.28, height: size * 0.28 }]} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  iconCircle: { backgroundColor: colors.primarySoft },
  initials: { color: colors.onPrimary, fontWeight: '800' },
  dot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderRadius: 99,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surface,
  },
});

export default memo(ChatAvatar);
