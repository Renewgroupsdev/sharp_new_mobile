import React, { ComponentType } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AppButton, BottomSheet } from '../../../../shared/components';
import { formatDateRange } from '../../../../core/utils/dateUtils';
import { BadgeIcon, LayersIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { MailIcon, MapPinIcon, PhoneIcon, UserIcon, UsersIcon } from '../../../../shared/icons/MenuIcons';
import { Batch } from '../../../batches/model/batch.types';
import { BatchStatusPill } from '../../../batches/view/components/BatchCard';
import { Institute } from '../../model/institute.types';
import { CodeBadge, StatusPill } from './InstituteCard';

interface Props {
  institute: Institute | null;
  /** Batches this institute takes part in */
  batches: Batch[];
  onClose: () => void;
  onEdit: (i: Institute) => void;
}

const Row = ({ Icon, label, value }: { Icon: ComponentType<IconProps>; label: string; value: string }) => (
  <View style={styles.row}>
    <View style={styles.iconTile}>
      <Icon color={colors.primary} size={18} />
    </View>
    <View style={styles.rowText}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  </View>
);

/** Read-only details of one institute (eye button or tap on a card) */
const InstituteDetailsSheet = ({ institute: i, batches, onClose, onEdit }: Props) => (
  <BottomSheet
    visible={!!i}
    onClose={onClose}
    footer={
      i ? (
        <>
          <AppButton title="Close" variant="outline" onPress={onClose} style={styles.flex} />
          <AppButton title="Edit institute" onPress={() => onEdit(i)} style={styles.flex} />
        </>
      ) : undefined
    }
  >
    {i ? (
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.head}>
          <CodeBadge name={i.name} size={72} />
          <Text style={styles.name}>{i.name}</Text>
          <View style={styles.headTags}>
            <View style={styles.codeTag}>
              <Text style={styles.codeTagText}>{i.code}</Text>
            </View>
            <StatusPill status={i.status} label={i.statusLabel} />
          </View>
        </View>

        <View style={styles.card}>
          <Row Icon={BadgeIcon} label="Institute code" value={i.code} />
          <Row Icon={MapPinIcon} label="City" value={i.city} />
          <Row Icon={UserIcon} label="Principal / point of contact" value={i.principal} />
          <Row Icon={PhoneIcon} label="Phone" value={i.phone} />
          <Row Icon={MailIcon} label="Email" value={i.email} />
          <Row Icon={UsersIcon} label="Students enrolled" value={String(i.students)} />
        </View>

        {/* Batches this institute takes part in */}
        <View style={styles.batchHead}>
          <View style={styles.batchIcon}>
            <LayersIcon color={colors.primary} size={16} strokeWidth={2} />
          </View>
          <Text style={styles.batchTitle}>Batches</Text>
          <View style={styles.batchCount}>
            <Text style={styles.batchCountText}>{batches.length}</Text>
          </View>
          <View style={styles.batchLine} />
        </View>
        {batches.length === 0 ? (
          <Text style={styles.batchEmpty}>Not part of any batch yet.</Text>
        ) : (
          batches.map(b => (
            <View key={b.id} style={styles.batchRow}>
              <View style={styles.batchText}>
                <Text style={styles.batchName} numberOfLines={1}>
                  {b.name}
                </Text>
                <Text style={styles.batchDates}>{formatDateRange(b.startDate, b.endDate)}</Text>
              </View>
              <BatchStatusPill status={b.status} label={b.statusLabel} />
            </View>
          ))
        )}
      </ScrollView>
    ) : null}
  </BottomSheet>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 12 },
  head: { alignItems: 'center', paddingVertical: 8 },
  name: { marginTop: 12, fontSize: 21, fontWeight: '800', color: colors.text, textAlign: 'center' },
  headTags: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  codeTag: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  codeTagText: { color: colors.onPrimary, fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  card: {
    marginTop: 16,
    backgroundColor: colors.background,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  iconTile: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  rowValue: { marginTop: 1, fontSize: 15, fontWeight: '600', color: colors.text },

  batchHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20, marginBottom: 10 },
  batchIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  batchTitle: { fontSize: 14.5, fontWeight: '800', color: colors.text },
  batchCount: {
    minWidth: 24,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 7,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  batchCountText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  batchLine: { flex: 1, height: 1, backgroundColor: colors.border },
  batchEmpty: { fontSize: 13.5, color: colors.textMuted, marginBottom: 8 },
  batchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  batchText: { flex: 1 },
  batchName: { fontSize: 14.5, fontWeight: '700', color: colors.text },
  batchDates: { marginTop: 2, fontSize: 12.5, color: colors.textSecondary },
});

export default InstituteDetailsSheet;
