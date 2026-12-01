import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../core/theme/colors';
import { MONTH_NAMES, parseISODate, todayISO, toISODate } from '../../core/utils/dateUtils';
import { ChevronRightIcon } from '../icons/MenuIcons';
import BottomSheet from './BottomSheet';

interface Props {
  visible: boolean;
  title: string;
  /** Selected date, "YYYY-MM-DD" or '' */
  value: string;
  /** Earlier days are greyed out and cannot be picked */
  minDate?: string;
  onChange: (iso: string) => void;
  onClose: () => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/**
 * Month calendar in a bottom sheet. Plain JS, so it looks and works the same on
 * iOS and Android (no native date-picker library).
 */
const DatePickerSheet = ({ visible, title, value, minDate, onChange, onClose }: Props) => {
  const today = todayISO();
  const [view, setView] = useState(() => {
    const d = parseISODate(value || minDate || today);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  // Open on the selected month each time the sheet opens
  useEffect(() => {
    if (visible) {
      const d = parseISODate(value || minDate || today);
      setView({ year: d.getFullYear(), month: d.getMonth() });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const rows = useMemo(() => {
    const lead = new Date(view.year, view.month, 1).getDay();
    const count = new Date(view.year, view.month + 1, 0).getDate();
    const cells: (number | null)[] = [
      ...Array.from({ length: lead }, () => null),
      ...Array.from({ length: count }, (_, i) => i + 1),
    ];
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    const out: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      out.push(cells.slice(i, i + 7));
    }
    return out;
  }, [view]);

  const shift = (delta: number) =>
    setView(v => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <View style={styles.body}>
        <View style={styles.nav}>
          <Pressable
            onPress={() => shift(-1)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            style={({ pressed }) => [styles.navButton, styles.flip, pressed && styles.pressed]}
          >
            <ChevronRightIcon color={colors.primary} size={20} strokeWidth={2.4} />
          </Pressable>
          <Text style={styles.month} accessibilityRole="header">
            {MONTH_NAMES[view.month]} {view.year}
          </Text>
          <Pressable
            onPress={() => shift(1)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Next month"
            style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
          >
            <ChevronRightIcon color={colors.primary} size={20} strokeWidth={2.4} />
          </Pressable>
        </View>

        <View style={styles.week}>
          {WEEKDAYS.map((w, i) => (
            <Text key={i} style={styles.weekday}>
              {w}
            </Text>
          ))}
        </View>

        {rows.map((row, r) => (
          <View key={r} style={styles.week}>
            {row.map((day, c) => {
              if (day === null) {
                return <View key={c} style={styles.cell} />;
              }
              const iso = toISODate(view.year, view.month + 1, day);
              const disabled = !!minDate && iso < minDate;
              const selected = iso === value;
              return (
                <Pressable
                  key={c}
                  disabled={disabled}
                  onPress={() => {
                    onChange(iso);
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected, disabled }}
                  accessibilityLabel={`${day} ${MONTH_NAMES[view.month]} ${view.year}`}
                  style={styles.cell}
                >
                  <View
                    style={[
                      styles.day,
                      iso === today && styles.dayToday,
                      selected && styles.daySelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        disabled && styles.dayDisabled,
                        selected && styles.dayTextSelected,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  body: { paddingHorizontal: 16, paddingBottom: 8 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flip: { transform: [{ rotate: '180deg' }] },
  pressed: { opacity: 0.6 },
  month: { fontSize: 16.5, fontWeight: '800', color: colors.text },
  week: { flexDirection: 'row' },
  weekday: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.textMuted,
    paddingVertical: 6,
  },
  cell: { width: '14.2857%', height: 46, alignItems: 'center', justifyContent: 'center' },
  day: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  dayToday: { borderWidth: 1.5, borderColor: colors.primary },
  daySelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayText: { fontSize: 15, fontWeight: '600', color: colors.text },
  dayDisabled: { color: colors.border },
  dayTextSelected: { color: colors.onPrimary, fontWeight: '800' },
});

export default DatePickerSheet;
