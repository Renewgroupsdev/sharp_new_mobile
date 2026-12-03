import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDate } from '../../../../core/utils/dateUtils';
import { CheckIcon, CloseIcon, DownloadIcon, ViewIcon } from '../../../../shared/icons/ActionIcons';
import { formatSignIn } from '../../model/user.types';
import {
  AttendanceSummary,
  LearningCourse,
  StudentCertificate,
} from '../../model/studentProfile.types';
import QrCode from './QrCode';

const percentText = (v: number | null) => (v === null ? '—' : `${v}%`);

const Badge = ({ text, bg, fg }: { text: string; bg: string; fg: string }) => (
  <View style={[styles.badge, { backgroundColor: bg }]}>
    <Text style={[styles.badgeText, { color: fg }]}>{text}</Text>
  </View>
);

const Empty = ({ text }: { text: string }) => <Text style={styles.empty}>{text}</Text>;

/* ---------------- Learning ---------------- */

const Progress = ({ value, color = colors.primary }: { value: number; color?: string }) => (
  <View style={styles.track}>
    <View style={[styles.fill, { width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }]} />
  </View>
);

const CourseCard = ({ course }: { course: LearningCourse }) => {
  const [open, setOpen] = React.useState(false);
  const done = course.status === 'completed';
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {course.title}
        </Text>
        {done ? (
          <Badge text="Completed" bg={colors.successSoft} fg={colors.success} />
        ) : (
          <Badge text="In progress" bg={colors.primarySoft} fg={colors.primary} />
        )}
      </View>
      <Text style={styles.muted}>
        {course.materialsCompleted} material{course.materialsCompleted === 1 ? '' : 's'} completed
        {course.lastAccessed ? ` · last accessed ${formatSignIn(course.lastAccessed)}` : ''}
      </Text>
      <View style={styles.progressRow}>
        <View style={styles.flex}>
          <Progress value={course.progress} color={done ? colors.success : colors.primary} />
        </View>
        <Text style={styles.percent}>{course.progress}%</Text>
      </View>

      <Pressable onPress={() => setOpen(o => !o)} hitSlop={8} accessibilityRole="button">
        <Text style={styles.link}>{open ? 'Hide modules' : 'Show modules'}</Text>
      </Pressable>

      {open
        ? course.modules.map(m => {
            const p = m.total ? Math.round((m.done / m.total) * 100) : 0;
            return (
              <View key={m.id} style={styles.module}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.moduleTitle, styles.flex]} numberOfLines={2}>
                    {m.title}
                  </Text>
                  <Text style={styles.percent}>{p}%</Text>
                </View>
                <Text style={styles.muted}>
                  {m.done} / {m.total} lessons
                </Text>
                <Progress value={p} color={p === 100 ? colors.success : colors.primary} />
              </View>
            );
          })
        : null}
    </View>
  );
};

export const LearningTab = ({ courses }: { courses: LearningCourse[] }) => {
  const completed = courses.filter(c => c.status === 'completed').length;
  const avg = courses.length ? Math.round(courses.reduce((s, c) => s + c.progress, 0) / courses.length) : 0;
  return (
    <View style={styles.gap}>
      <View style={styles.statRow}>
        <Stat value={String(courses.length)} label="Courses" />
        <Stat value={`${avg}%`} label="Avg progress" tone={colors.success} />
        <Stat value={String(completed)} label="Completed" />
      </View>
      {courses.length === 0 ? <Empty text="Not enrolled in any course yet." /> : courses.map(c => <CourseCard key={c.id} course={c} />)}
    </View>
  );
};

/* ---------------- Attendance ---------------- */

const Stat = ({ value, label, tone }: { value: string; label: string; tone?: string }) => (
  <View style={styles.stat}>
    <Text style={[styles.statValue, tone ? { color: tone } : null]}>{value}</Text>
    <Text style={styles.statLabel} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

export const AttendanceTab = ({ data }: { data: AttendanceSummary }) => (
  <View style={styles.gap}>
    <View style={styles.statRow}>
      <Stat value={String(data.days)} label="Days" />
      <Stat value={String(data.present)} label="Present" tone={colors.success} />
      <Stat value={String(data.absent)} label="Absent" tone={colors.error} />
      <Stat value={`${data.percent}%`} label="Attendance" />
    </View>

    <View style={styles.card}>
      <Text style={styles.cardTitle}>Recent days</Text>
      {data.records.length === 0 ? (
        <Empty text="No attendance recorded yet." />
      ) : (
        data.records.map(r => {
          const ok = r.status === 'present';
          return (
            <View key={r.date} style={styles.dayRow}>
              <View style={[styles.dayIcon, { backgroundColor: ok ? colors.successSoft : colors.errorSoft }]}>
                {ok ? (
                  <CheckIcon color={colors.success} size={16} strokeWidth={3} />
                ) : (
                  <CloseIcon color={colors.error} size={16} strokeWidth={3} />
                )}
              </View>
              <View style={styles.flex}>
                <Text style={styles.dayDate}>{formatDate(r.date)}</Text>
                <Text style={styles.muted}>{r.markedBy}</Text>
              </View>
              <Badge
                text={ok ? 'Present' : 'Absent'}
                bg={ok ? colors.successSoft : colors.errorSoft}
                fg={ok ? colors.success : colors.error}
              />
            </View>
          );
        })
      )}
    </View>
  </View>
);

/* ---------------- Certificates ---------------- */

const InfoLine = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <View style={styles.infoLine}>
    <Text style={styles.infoLabel}>{label}</Text>
    {typeof children === 'string' ? <Text style={styles.infoValue}>{children}</Text> : children}
  </View>
);

const CertificateCard = ({
  cert,
  onOpenLink,
}: {
  cert: StudentCertificate;
  onOpenLink: (url: string) => void;
}) => {
  const issued = cert.certificateStatus === 'issued';
  const completed = cert.courseStatus === 'completed';
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {cert.course}
        </Text>
        {issued ? <Badge text="★ Certified" bg="#F5A524" fg="#FFFFFF" /> : null}
      </View>

      <View style={styles.certBody}>
        <View style={styles.flex}>
          <InfoLine label="Score">{percentText(cert.score)}</InfoLine>
          <InfoLine label="Attendance">{percentText(cert.attendance)}</InfoLine>
          <InfoLine label="Course">
            {completed ? (
              <Badge text="Completed" bg={colors.successSoft} fg={colors.success} />
            ) : (
              <Badge text={`In progress · ${cert.progress}%`} bg={colors.warningSoft} fg={colors.warning} />
            )}
          </InfoLine>
          <InfoLine label="Certificate">
            {issued ? (
              <Badge text="Issued" bg={colors.successSoft} fg={colors.success} />
            ) : (
              <Badge text="Not issued" bg="#EEF1F5" fg={colors.textSecondary} />
            )}
          </InfoLine>
          {issued ? (
            <>
              <InfoLine label="Number">{cert.number ?? '—'}</InfoLine>
              <InfoLine label="Issued">{formatDate(cert.issuedOn)}</InfoLine>
            </>
          ) : null}
        </View>

        <View style={styles.qrCol}>
          <QrCode value={cert.qrLink} size={92} />
          <Badge
            text={issued ? 'Certificate issued' : `In progress · ${cert.progress}%`}
            bg={issued ? colors.successSoft : colors.warningSoft}
            fg={issued ? colors.success : colors.warning}
          />
        </View>
      </View>

      <View style={styles.actions}>
        {issued ? (
          <Pressable
            onPress={() => onOpenLink(cert.qrLink)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <ViewIcon color={colors.primary} size={17} strokeWidth={2.2} />
            <Text style={styles.actionText}>View certificate</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => onOpenLink(cert.qrLink)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
        >
          <DownloadIcon color={colors.primary} size={17} strokeWidth={2.2} />
          <Text style={styles.actionText}>QR link</Text>
        </Pressable>
      </View>
    </View>
  );
};

export const CertificatesTab = ({
  certificates,
  onOpenLink,
}: {
  certificates: StudentCertificate[];
  onOpenLink: (url: string) => void;
}) => (
  <View style={styles.gap}>
    {certificates.length === 0 ? (
      <Empty text="No certificates yet." />
    ) : (
      certificates.map(c => <CertificateCard key={c.id} cert={c} onOpenLink={onOpenLink} />)
    )}
  </View>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: 12 },
  pressed: { opacity: 0.7 },
  empty: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', paddingVertical: 16 },
  muted: { fontSize: 12.5, color: colors.textSecondary },
  link: { fontSize: 13.5, fontWeight: '800', color: colors.primary },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.text },

  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: '800' },

  statRow: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.text },
  statLabel: { marginTop: 2, fontSize: 11.5, color: colors.textSecondary },

  track: { height: 8, borderRadius: 4, backgroundColor: '#E8EEF4', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  percent: { fontSize: 13, fontWeight: '800', color: colors.text },
  module: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  moduleTitle: { fontSize: 13.5, fontWeight: '700', color: colors.text },

  dayRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  dayIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayDate: { fontSize: 14.5, fontWeight: '700', color: colors.text },

  certBody: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  qrCol: { alignItems: 'center', gap: 8 },
  infoLine: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 28 },
  infoLabel: { width: 84, fontSize: 13, color: colors.textSecondary },
  infoValue: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colors.text },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
  },
  actionText: { fontSize: 13.5, fontWeight: '800', color: colors.primary },
});
