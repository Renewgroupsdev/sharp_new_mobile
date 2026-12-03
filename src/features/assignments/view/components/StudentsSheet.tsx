import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDate } from '../../../../core/utils/dateUtils';
import { BottomSheet, StateView } from '../../../../shared/components';
import { Assignment, AssignmentStudent, SubmissionState } from '../../model/assignment.types';

const TONE: Record<SubmissionState, { bg: string; fg: string; label: string }> = {
  pending: { bg: colors.warningSoft, fg: colors.warning, label: 'Not submitted' },
  submitted: { bg: colors.primarySoft, fg: colors.primary, label: 'Submitted' },
  graded: { bg: colors.successSoft, fg: colors.success, label: 'Graded' },
};

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

/** Students of one assignment and their submission state (loaded from the assignment detail) */
const StudentsSheet = ({
  assignment: a,
  students,
  loading,
  error,
  onClose,
}: {
  assignment: Assignment | null;
  students: AssignmentStudent[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
}) => {
  const done = students.filter(s => s.state !== 'pending').length;
  const waiting = loading && students.length === 0;
  return (
    <BottomSheet visible={!!a} title={a ? `Students · ${a.studentsCount}` : 'Students'} onClose={onClose}>
      {a ? (
        <ScrollView contentContainerStyle={styles.body} bounces={false}>
          <Text style={styles.assignment} numberOfLines={2}>
            {a.title}
          </Text>
          {students.length > 0 ? (
            <Text style={styles.muted}>
              {done} of {students.length} submitted
            </Text>
          ) : null}

          {waiting || (error && students.length === 0) ? (
            <View style={styles.state}>
              <StateView loading={waiting} error={error} />
            </View>
          ) : students.length === 0 ? (
            <Text style={styles.empty}>No students have this assignment yet.</Text>
          ) : (
            students.map(s => {
              const t = TONE[s.state] ?? TONE.pending;
              return (
                <View key={s.id} style={styles.row}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initials(s.name)}</Text>
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.name} numberOfLines={1}>
                      {s.name}
                    </Text>
                    <Text style={styles.muted} numberOfLines={1}>
                      {s.code}
                      {s.submittedOn ? ` · ${formatDate(s.submittedOn)}` : ''}
                    </Text>
                  </View>
                  <View style={styles.right}>
                    <View style={[styles.pill, { backgroundColor: t.bg }]}>
                      <Text style={[styles.pillText, { color: t.fg }]}>{t.label}</Text>
                    </View>
                    {s.marks !== null ? (
                      <Text style={styles.marks}>
                        {s.marks}/{a.marks}
                      </Text>
                    ) : null}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      ) : null}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  state: { height: 160 },
  body: { paddingHorizontal: 16, paddingBottom: 12, gap: 10 },
  assignment: { fontSize: 13.5, fontWeight: '700', color: colors.primary },
  muted: { fontSize: 12.5, color: colors.textSecondary },
  empty: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', paddingVertical: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 14, fontWeight: '800', color: colors.primary },
  name: { fontSize: 15, fontWeight: '800', color: colors.text },
  right: { alignItems: 'flex-end', gap: 4 },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 11.5, fontWeight: '800' },
  marks: { fontSize: 13, fontWeight: '800', color: colors.text },
});

export default StudentsSheet;
