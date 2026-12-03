import React, { ComponentType, memo } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDate } from '../../../../core/utils/dateUtils';
import {
  BanIcon,
  CheckIcon,
  CloseIcon,
  DownloadIcon,
  TrashIcon,
  ViewIcon,
} from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { Certificate, CertificateStatus, initialsOf, percent } from '../../model/certificate.types';

export const STATUS_TONE: Record<CertificateStatus, { bg: string; fg: string; label: string }> = {
  pending: { bg: colors.warningSoft, fg: colors.warning, label: 'Pending' },
  issued: { bg: colors.successSoft, fg: colors.success, label: 'Issued' },
  rejected: { bg: colors.errorSoft, fg: colors.error, label: 'Rejected' },
  cancelled: { bg: '#EEF1F5', fg: colors.textSecondary, label: 'Cancelled' },
};

export const StatusPill = ({ status, label }: { status: CertificateStatus; label?: string }) => {
  const t = STATUS_TONE[status] ?? { bg: '#EEF1F5', fg: colors.textSecondary, label: String(status) };
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.pillText, { color: t.fg }]}>{label || t.label}</Text>
    </View>
  );
};

interface Props {
  certificate: Certificate;
  busy: boolean;
  onPreview: (c: Certificate) => void;
  onApprove: (c: Certificate) => void;
  onReject: (c: Certificate) => void;
  onDelete: (c: Certificate) => void;
  onDownload: (c: Certificate) => void;
  onCancel: (c: Certificate) => void;
}

const Action = ({
  Icon,
  label,
  tone,
  onPress,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  tone: 'blue' | 'green' | 'red';
  onPress: () => void;
}) => {
  const fg = tone === 'blue' ? colors.primary : tone === 'green' ? colors.success : colors.error;
  const bg = tone === 'blue' ? colors.primarySoft : tone === 'green' ? colors.successSoft : colors.errorSoft;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.action, { backgroundColor: bg }, pressed && styles.pressed]}
    >
      <Icon color={fg} size={17} strokeWidth={2.4} />
      <Text style={[styles.actionText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
};

/** One certificate. Pending: Preview, Approve, Reject, Delete. Issued: View, Download, Cancel. */
const CertificateCard = ({
  certificate: c,
  busy,
  onPreview,
  onApprove,
  onReject,
  onDelete,
  onDownload,
  onCancel,
}: Props) => {
  const has = (action: string) => c.actions.includes(action);
  return (
  <View style={styles.card}>
    <View style={styles.top}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initialsOf(c.studentName)}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {c.studentName}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {c.studentCode}
        </Text>
      </View>
      <StatusPill status={c.status} label={c.statusLabel} />
    </View>

    <Text style={styles.course} numberOfLines={1}>
      {c.course}
    </Text>

    <View style={styles.numbers}>
      <View style={styles.num}>
        <Text style={styles.numValue}>{percent(c.score)}</Text>
        <Text style={styles.numLabel}>Score</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.num}>
        <Text style={styles.numValue}>{percent(c.attendance)}</Text>
        <Text style={styles.numLabel}>Attendance</Text>
      </View>
      <View style={styles.divider} />
      <View style={[styles.num, styles.numWide]}>
        <Text style={styles.numValue} numberOfLines={1}>
          {c.number ?? '—'}
        </Text>
        <Text style={styles.numLabel}>{c.issuedOn ? formatDate(c.issuedOn) : 'Certificate ID'}</Text>
      </View>
    </View>

    {c.note ? <Text style={styles.note}>{c.note}</Text> : null}

    {busy ? (
      <ActivityIndicator color={colors.primary} style={styles.spinner} />
    ) : (
      <>
        {has('approve') || has('reject') ? (
          <View style={styles.row}>
            {has('approve') ? (
              <Action Icon={CheckIcon} label="Approve" tone="green" onPress={() => onApprove(c)} />
            ) : null}
            {has('reject') ? <Action Icon={CloseIcon} label="Reject" tone="red" onPress={() => onReject(c)} /> : null}
          </View>
        ) : null}
        {has('preview') || has('view') || has('download') || has('cancel') || has('delete') ? (
          <View style={styles.row}>
            {has('preview') ? (
              <Action Icon={ViewIcon} label="Preview" tone="blue" onPress={() => onPreview(c)} />
            ) : null}
            {has('view') ? <Action Icon={ViewIcon} label="View" tone="blue" onPress={() => onPreview(c)} /> : null}
            {has('download') ? (
              <Action Icon={DownloadIcon} label="Download" tone="green" onPress={() => onDownload(c)} />
            ) : null}
            {has('cancel') ? <Action Icon={BanIcon} label="Cancel" tone="red" onPress={() => onCancel(c)} /> : null}
            {has('delete') ? <Action Icon={TrashIcon} label="Delete" tone="red" onPress={() => onDelete(c)} /> : null}
          </View>
        ) : null}
      </>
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '800', color: colors.success },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { marginTop: 2, fontSize: 12.5, color: colors.textSecondary },
  course: { fontSize: 14.5, fontWeight: '700', color: colors.primary },
  numbers: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    paddingVertical: 10,
  },
  num: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  numWide: { flex: 1.8 },
  numValue: { fontSize: 14.5, fontWeight: '800', color: colors.text },
  numLabel: { marginTop: 2, fontSize: 11.5, color: colors.textSecondary },
  divider: { width: 1, height: 28, backgroundColor: colors.border },
  note: { fontSize: 12.5, fontWeight: '700', color: colors.warning },
  row: { flexDirection: 'row', gap: 8 },
  spinner: { height: 44 },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 13,
  },
  actionText: { fontSize: 13.5, fontWeight: '800' },
  pressed: { opacity: 0.7 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 12, fontWeight: '800' },
});

export default memo(CertificateCard);
