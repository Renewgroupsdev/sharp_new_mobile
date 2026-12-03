import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AttendanceStatus } from '../../model/attendance.types';

const TONES: Record<AttendanceStatus, { bg: string; fg: string; label: string }> = {
  pending: { bg: colors.warningSoft, fg: colors.warning, label: 'Pending' },
  present: { bg: colors.successSoft, fg: colors.success, label: 'Present' },
  absent: { bg: colors.errorSoft, fg: colors.error, label: 'Absent' },
};

/** Small coloured status badge with a dot */
const StatusPill = ({ status }: { status: AttendanceStatus }) => {
  const t = TONES[status];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.text, { color: t.fg }]}>{t.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 12, fontWeight: '800' },
});

export default memo(StatusPill);
