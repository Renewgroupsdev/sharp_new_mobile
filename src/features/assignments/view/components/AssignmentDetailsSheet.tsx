import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDate } from '../../../../core/utils/dateUtils';
import { AppButton, BottomSheet } from '../../../../shared/components';
import { DownloadIcon } from '../../../../shared/icons/ActionIcons';
import { CalendarIcon, CertificateIcon, FileTextIcon } from '../../../../shared/icons/MenuIcons';
import { Assignment, fileSize } from '../../model/assignment.types';
import { can } from '../../model/common.types';
import { StatusPill } from './AssignmentCard';

interface Props {
  assignment: Assignment | null;
  onClose: () => void;
  onDelete: (a: Assignment) => void;
  onDownload: (a: Assignment) => void;
}

const Tile = ({ Icon, label, value }: { Icon: typeof CalendarIcon; label: string; value: string }) => (
  <View style={styles.tile}>
    <Icon color={colors.primary} size={20} />
    <Text style={styles.tileLabel}>{label}</Text>
    <Text style={styles.tileValue}>{value}</Text>
  </View>
);

/** Read-only details of one assignment, with the document download */
const AssignmentDetailsSheet = ({ assignment: a, onClose, onDelete, onDownload }: Props) => (
  <BottomSheet
    visible={!!a}
    title="Assignment details"
    onClose={onClose}
    footer={
      a ? (
        <>
          <AppButton title="Close" variant="outline" onPress={onClose} style={styles.flex} />
          {can(a.actions, 'delete') ? (
            <AppButton title="Delete" variant="danger" onPress={() => onDelete(a)} style={styles.flex} />
          ) : null}
        </>
      ) : undefined
    }
  >
    {a ? (
      <ScrollView contentContainerStyle={styles.body} bounces={false}>
        <View style={styles.banner}>
          <View style={styles.bannerIcon}>
            <FileTextIcon color={colors.onPrimary} size={24} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.title}>{a.title}</Text>
            <View style={styles.tags}>
              <View style={styles.typeTag}>
                <Text style={styles.typeTagText}>Assignment</Text>
              </View>
              <StatusPill status={a.status} />
            </View>
          </View>
        </View>

        <View style={styles.tiles}>
          <Tile Icon={CalendarIcon} label="Submit date" value={formatDate(a.dueDate)} />
          <Tile Icon={CertificateIcon} label="Marks" value={`${a.marks} marks · min ${a.minPercent}%`} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>COURSE · MODULE · TOPIC</Text>
          <Text style={styles.cardValue}>
            {[a.course, a.module, a.topic].filter(Boolean).join(' · ')}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Instructions</Text>
          <Text style={styles.text}>{a.instructions || '—'}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Document</Text>
          {a.attachment ? (
            <View style={styles.file}>
              <Text style={[styles.fileName, styles.flex]} numberOfLines={2}>
                {a.attachment.name} <Text style={styles.muted}>({fileSize(a.attachment.sizeKb)})</Text>
              </Text>
              {can(a.actions, 'download') ? (
                <Pressable
                  onPress={() => onDownload(a)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.download, pressed && styles.pressed]}
                >
                  <DownloadIcon color={colors.primary} size={16} strokeWidth={2.2} />
                  <Text style={styles.downloadText}>Download</Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <Text style={styles.muted}>No document attached.</Text>
          )}
        </View>
      </ScrollView>
    ) : null}
  </BottomSheet>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  body: { paddingHorizontal: 16, paddingBottom: 12, gap: 12 },
  muted: { fontSize: 12.5, color: colors.textSecondary },
  text: { fontSize: 14, lineHeight: 21, color: colors.text },

  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: 20,
    padding: 14,
  },
  bannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16.5, fontWeight: '800', color: colors.onPrimary },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  typeTag: { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  typeTagText: { fontSize: 12, fontWeight: '800', color: colors.onPrimary },

  tiles: { flexDirection: 'row', gap: 10 },
  tile: {
    flex: 1,
    gap: 4,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  tileLabel: { fontSize: 11.5, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase' },
  tileValue: { fontSize: 14.5, fontWeight: '800', color: colors.text },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: colors.primary },
  cardLabel: { fontSize: 11.5, fontWeight: '700', color: colors.textMuted },
  cardValue: { fontSize: 14.5, fontWeight: '700', color: colors.text, lineHeight: 21 },

  file: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fileName: { fontSize: 13.5, fontWeight: '600', color: colors.text },
  download: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  downloadText: { fontSize: 13, fontWeight: '800', color: colors.primary },
});

export default AssignmentDetailsSheet;
