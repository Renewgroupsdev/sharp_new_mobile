import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { BottomSheet } from '../../../../shared/components';
import { Course, EnrolledStudent } from '../../model/course.types';

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

/** List of students enrolled in one course, with their progress */
interface Props {
  course: Course | null;
  students: EnrolledStudent[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
}

const StudentsSheet = ({ course: c, students, loading, error, onClose }: Props) => (
  <BottomSheet
    visible={!!c}
    title={c ? `Students · ${c.students}` : 'Students'}
    onClose={onClose}
  >
    {c ? (
      <ScrollView contentContainerStyle={styles.body} bounces={false}>
        <Text style={styles.course} numberOfLines={2}>
          {c.title}
        </Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : error ? (
          <Text style={styles.empty}>{error}</Text>
        ) : students.length === 0 ? (
          <Text style={styles.empty}>No students enrolled yet.</Text>
        ) : (
          students.map(s => (
            <View key={s.id} style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials(s.name)}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.name} numberOfLines={1}>
                  {s.name}
                </Text>
                <Text style={styles.sub} numberOfLines={1}>
                  {s.code}
                </Text>
                <Text style={styles.sub} numberOfLines={1}>
                  {s.college} · {s.batch}
                </Text>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${s.progress}%`,
                        backgroundColor: s.progress === 100 ? colors.success : colors.primary,
                      },
                    ]}
                  />
                </View>
              </View>
              <Text style={styles.percent}>{s.progress}%</Text>
            </View>
          ))
        )}
      </ScrollView>
    ) : null}
  </BottomSheet>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { paddingHorizontal: 16, paddingBottom: 12, gap: 10 },
  loader: { paddingVertical: 24 },
  course: { fontSize: 13.5, fontWeight: '700', color: colors.primary },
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
  sub: { marginTop: 1, fontSize: 12, color: colors.textSecondary },
  track: { height: 6, borderRadius: 3, backgroundColor: '#E8EEF4', overflow: 'hidden', marginTop: 8 },
  fill: { height: 6, borderRadius: 3 },
  percent: { fontSize: 13, fontWeight: '800', color: colors.text },
});

export default StudentsSheet;
