import React, { memo, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../../../../core/theme/colors';

interface Props {
  title: string;
  children: ReactNode;
}

/** White card with a title, holding a simple list of rows */
const SectionCard = ({ title, children }: Props) => (
  <View style={styles.card}>
    <Text style={styles.title}>{title}</Text>
    {children}
  </View>
);

interface RowProps {
  title: string;
  subtitle?: string;
  right?: string;
  last?: boolean;
}

export const ListRow = memo(({ title, subtitle, right, last }: RowProps) => (
  <View style={[styles.row, !last && styles.rowDivider]}>
    <View style={styles.rowText}>
      <Text style={styles.rowTitle} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={styles.rowSubtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    {right ? <Text style={styles.rowRight}>{right}</Text> : null}
  </View>
));

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, gap: 12 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 14.5, fontWeight: '600', color: colors.text },
  rowSubtitle: { fontSize: 12.5, color: colors.textSecondary },
  rowRight: { fontSize: 13.5, fontWeight: '700', color: colors.primary },
});

export default memo(SectionCard);
