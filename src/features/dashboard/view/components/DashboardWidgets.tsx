import React, { ComponentType, memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { CheckIcon, ClockIcon, GalleryIcon, LayersIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import {
  AttendanceIcon,
  CertificateIcon,
  CommunityIcon,
  CourseIcon,
  InfoIcon,
  UsersIcon,
} from '../../../../shared/icons/MenuIcons';
import { DashboardKpi } from '../../model/dashboard.types';

const ICONS: Record<string, ComponentType<IconProps>> = {
  chart: LayersIcon,
  users: UsersIcon,
  attendance: AttendanceIcon,
  certificate: CertificateIcon,
  course: CourseIcon,
  batch: LayersIcon,
  check: CheckIcon,
  clock: ClockIcon,
  alert: InfoIcon,
  chat: CommunityIcon,
  photo: GalleryIcon,
};

const TONES: Record<string, { bg: string; fg: string }> = {
  teal: { bg: '#DDF4F2', fg: '#0E8F89' },
  blue: { bg: colors.primarySoft, fg: colors.primary },
  green: { bg: colors.successSoft, fg: colors.success },
  amber: { bg: colors.warningSoft, fg: colors.warning },
  red: { bg: colors.errorSoft, fg: colors.error },
  purple: { bg: '#EFE9FB', fg: '#6D45C9' },
};

const shadow = Platform.select({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  android: { elevation: 2 },
});

/** One number: coloured icon tile, big value, label, small hint */
export const KpiCard = memo(({ kpi }: { kpi: DashboardKpi }) => {
  // Unknown icon / tone names from the server fall back instead of crashing
  const Icon = ICONS[kpi.icon] ?? LayersIcon;
  const tone = TONES[kpi.tone] ?? TONES.blue;
  return (
    <View
      style={styles.kpi}
      accessible
      accessibilityLabel={`${kpi.label}: ${kpi.value}${kpi.hint ? `, ${kpi.hint}` : ''}`}
    >
      <View style={[styles.kpiIcon, { backgroundColor: tone.bg }]}>
        <Icon color={tone.fg} size={20} strokeWidth={2.1} />
      </View>
      <Text style={styles.kpiValue}>{kpi.value}</Text>
      <Text style={styles.kpiLabel} numberOfLines={1}>
        {kpi.label}
      </Text>
      {kpi.hint ? (
        <Text style={[styles.kpiHint, { color: tone.fg }]} numberOfLines={1}>
          {kpi.hint}
        </Text>
      ) : null}
    </View>
  );
});

/** Big shortcut tile to a module */
export const QuickActionTile = memo(
  ({ title, Icon, onPress }: { title: string; Icon: ComponentType<IconProps>; onPress: () => void }) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <View style={styles.tileIcon}>
        <Icon color={colors.primary} size={22} strokeWidth={2} />
      </View>
      <Text style={styles.tileLabel} numberOfLines={2}>
        {title}
      </Text>
    </Pressable>
  ),
);

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },

  kpi: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 2,
    ...shadow,
  },
  kpiIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  kpiValue: { fontSize: 26, fontWeight: '800', color: colors.text },
  kpiLabel: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  kpiHint: { marginTop: 2, fontSize: 12, fontWeight: '700' },

  tile: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 6,
    ...shadow,
  },
  tileIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: { fontSize: 12.5, fontWeight: '700', color: colors.text, textAlign: 'center' },
});
