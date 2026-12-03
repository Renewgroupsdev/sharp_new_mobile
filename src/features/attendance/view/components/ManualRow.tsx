import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { CheckIcon } from '../../../../shared/icons/ActionIcons';
import { UnmarkedStudent, canMark } from '../../model/attendance.types';
import Avatar from './Avatar';

interface Props {
  student: UnmarkedStudent;
  /** Tick boxes for bulk marking (screen capability bulk_mark) */
  selectable: boolean;
  selected: boolean;
  onToggle: (id: string) => void;
  onMark: (student: UnmarkedStudent) => void;
}

/** Student with no attendance yet: tick to bulk-mark, or tap Mark for one student */
const ManualRow = ({ student, selectable, selected, onToggle, onMark }: Props) => (
  <Pressable
    onPress={() => onToggle(student.id)}
    disabled={!selectable}
    accessibilityRole="checkbox"
    accessibilityState={{ checked: selected }}
    style={[styles.row, selected && styles.rowSelected]}
  >
    {selectable ? (
      <View style={[styles.box, selected && styles.boxOn]}>
        {selected ? <CheckIcon color={colors.onPrimary} size={14} strokeWidth={3} /> : null}
      </View>
    ) : null}
    <Avatar name={student.name} size={42} />
    <View style={styles.info}>
      <Text style={styles.name} numberOfLines={1}>
        {student.name}
      </Text>
      <Text style={styles.sub} numberOfLines={1}>
        {student.code}
      </Text>
      <Text style={styles.sub} numberOfLines={1}>
        {student.college} · {student.batch}
      </Text>
    </View>
    {canMark(student.actions, 'present') || canMark(student.actions, 'absent') ? (
      <Pressable
        onPress={() => onMark(student)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Mark ${student.name}`}
        style={({ pressed }) => [styles.mark, pressed && styles.pressed]}
      >
        <Text style={styles.markText}>Mark</Text>
      </Pressable>
    ) : null}
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 12,
  },
  rowSelected: { borderColor: colors.primary, backgroundColor: '#F5FAFE' },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '800', color: colors.text },
  sub: { marginTop: 1, fontSize: 12, color: colors.textSecondary },
  mark: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: { color: colors.onPrimary, fontSize: 13.5, fontWeight: '800' },
  pressed: { opacity: 0.75 },
});

export default memo(ManualRow);
