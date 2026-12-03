import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { initialsOf } from '../../model/attendance.types';

/** Round initials badge */
const Avatar = ({ name, size = 46 }: { name: string; size?: number }) => (
  <View style={[styles.box, { width: size, height: size, borderRadius: size / 2 }]}>
    <Text style={[styles.text, { fontSize: size * 0.34 }]}>{initialsOf(name)}</Text>
  </View>
);

const styles = StyleSheet.create({
  box: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: '800', color: colors.primary },
});

export default memo(Avatar);
