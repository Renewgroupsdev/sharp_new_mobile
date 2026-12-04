import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import SectionCard, { ListRow } from '../../../admin/view/components/SectionCard';
import { DashboardBlock } from '../../model/dashboard.types';

const PALETTE = [colors.primary, colors.success, colors.warning, colors.error, '#6D45C9', '#0E8F89'];

/** One horizontal bar: label + value on top, filled track below */
const BarRow = ({ label, value, max, text }: { label: string; value: number; max: number; text: string }) => {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <View style={styles.barRow}>
      <View style={styles.barHead}>
        <Text style={styles.barLabel} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.barValue}>{text}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
    </View>
  );
};

/** A server-sent card: pie (segment bar + legend), progress / bars (bar rows) or list */
const BlockCard = ({ block }: { block: DashboardBlock }) => {
  switch (block.type) {
    case 'pie': {
      const total = block.slices.reduce((sum, s) => sum + (s.value || 0), 0);
      return (
        <SectionCard title={block.title}>
          <View style={styles.segments}>
            {total > 0 ? (
              block.slices.map((s, i) =>
                s.value > 0 ? (
                  <View key={s.label} style={{ flex: s.value, backgroundColor: PALETTE[i % PALETTE.length] }} />
                ) : null,
              )
            ) : (
              <View style={styles.emptySegment} />
            )}
          </View>
          {block.slices.map((s, i) => (
            <View key={s.label} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: PALETTE[i % PALETTE.length] }]} />
              <Text style={styles.legendLabel}>{s.label}</Text>
              <Text style={styles.legendValue}>{s.value}</Text>
            </View>
          ))}
        </SectionCard>
      );
    }
    case 'progress':
      return (
        <SectionCard title={block.title}>
          {block.items.map(i => (
            <BarRow key={i.label} label={i.label} value={i.value} max={100} text={`${i.value}%`} />
          ))}
        </SectionCard>
      );
    case 'bars': {
      const unit = block.unit ?? '';
      const max = unit === '%' ? 100 : Math.max(...block.items.map(i => i.value), 0);
      return (
        <SectionCard title={block.title}>
          {block.items.map(i => (
            <BarRow key={i.label} label={i.label} value={i.value} max={max} text={`${i.value}${unit}`} />
          ))}
        </SectionCard>
      );
    }
    case 'list':
      return (
        <SectionCard title={block.title}>
          {block.items.map((i, idx) => (
            <ListRow
              key={`${i.text}-${idx}`}
              title={i.text}
              right={i.badge || undefined}
              last={idx === block.items.length - 1}
            />
          ))}
        </SectionCard>
      );
    default:
      return null;
  }
};

const styles = StyleSheet.create({
  segments: {
    flexDirection: 'row',
    height: 14,
    borderRadius: 7,
    overflow: 'hidden',
    marginVertical: 10,
    backgroundColor: colors.border,
  },
  emptySegment: { flex: 1, backgroundColor: colors.border },
  legendRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, fontSize: 13.5, color: colors.text },
  legendValue: { fontSize: 13.5, fontWeight: '800', color: colors.text },

  barRow: { paddingVertical: 6, gap: 6 },
  barHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  barLabel: { flex: 1, fontSize: 13.5, color: colors.text },
  barValue: { fontSize: 13, fontWeight: '800', color: colors.textSecondary },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
});

export default memo(BlockCard);
