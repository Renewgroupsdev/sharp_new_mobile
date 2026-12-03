import React, { memo } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDate } from '../../../../core/utils/dateUtils';
import { CheckIcon, CloseIcon } from '../../../../shared/icons/ActionIcons';
import { AttendanceReport, MarkValue, canMark } from '../../model/attendance.types';
import Avatar from './Avatar';
import StatusPill from './StatusPill';

interface Props {
  report: AttendanceReport;
  busy: boolean;
  onMark: (report: AttendanceReport, value: MarkValue) => void;
}

const ActionButton = ({
  tone,
  onPress,
}: {
  tone: MarkValue;
  onPress: () => void;
}) => {
  const ok = tone === 'present';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.action,
        { backgroundColor: ok ? colors.success : colors.errorSoft },
        pressed && styles.pressed,
      ]}
    >
      {ok ? (
        <CheckIcon color={colors.onPrimary} size={16} strokeWidth={3} />
      ) : (
        <CloseIcon color={colors.error} size={16} strokeWidth={2.8} />
      )}
      <Text style={[styles.actionText, { color: ok ? colors.onPrimary : colors.error }]}>
        {ok ? 'Present' : 'Absent'}
      </Text>
    </Pressable>
  );
};

/** One student report: who, what they reported, and Present / Absent buttons while pending */
const ReportCard = ({ report, busy, onMark }: Props) => {
  const canPresent = canMark(report.actions, 'present');
  const canAbsent = canMark(report.actions, 'absent');
  const hasActions = canPresent || canAbsent;
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Avatar name={report.name} />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {report.name}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {report.code}
          </Text>
        </View>
        <StatusPill status={report.status} />
      </View>

      <Text style={styles.metaText} numberOfLines={1}>
        {report.college} · {report.batch} · {formatDate(report.date)}
      </Text>

      <View style={styles.reported}>
        <Text style={styles.reportedLabel}>Student reported</Text>
        <StatusPill status={report.reported} />
      </View>

      {hasActions ? (
        <View style={styles.actions}>
          {busy ? (
            <ActivityIndicator color={colors.primary} style={styles.spinner} />
          ) : (
            <>
              {canPresent ? <ActionButton tone="present" onPress={() => onMark(report, 'present')} /> : null}
              {canAbsent ? <ActionButton tone="absent" onPress={() => onMark(report, 'absent')} /> : null}
            </>
          )}
        </View>
      ) : (
        <Text style={styles.markedBy} numberOfLines={2}>
          Marked by {report.markedBy}
          {report.remark ? ` · ${report.remark}` : ''}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: { elevation: 2 },
    }),
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { marginTop: 2, fontSize: 12.5, color: colors.textSecondary },
  metaText: { fontSize: 13, color: colors.textSecondary },
  reported: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  reportedLabel: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: 10, minHeight: 44 },
  spinner: { flex: 1 },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: 14,
  },
  actionText: { fontSize: 14.5, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  markedBy: { fontSize: 12.5, color: colors.textMuted },
});

export default memo(ReportCard);
