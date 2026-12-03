import React, { ComponentType, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../../core/theme/colors';
import {
  AppButton,
  AppTextField,
  ChipSelect,
  DatePickerSheet,
  PickerField,
  SelectSheet,
} from '../../../../shared/components';
import {
  BadgeIcon,
  CloseIcon,
  LayersIcon,
} from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import {
  CalendarIcon,
  CourseIcon,
  InstituteIcon,
  UserIcon,
  UsersIcon,
} from '../../../../shared/icons/MenuIcons';
import { Batch } from '../../model/batch.types';
import { useBatchFormViewModel } from '../../viewmodel/useBatchFormViewModel';

interface Props {
  mode: 'add' | 'edit';
  batch?: Batch;
  onClose: () => void;
  onSaved: (batch: Batch, mode: 'add' | 'edit', message: string) => void;
}

const Section = ({
  Icon,
  title,
  hint,
  children,
}: {
  Icon: ComponentType<IconProps>;
  title: string;
  hint?: string;
  children: ReactNode;
}) => (
  <View style={styles.section}>
    <View style={styles.sectionHead}>
      <View style={styles.sectionIcon}>
        <Icon color={colors.primary} size={16} strokeWidth={2} />
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionLine} />
    </View>
    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    <View style={styles.card}>{children}</View>
  </View>
);

/** Full-screen Add / Edit batch form. Mount only while open (fresh state each time). */
const BatchFormModal = ({ mode, batch, onClose, onSaved }: Props) => {
  const vm = useBatchFormViewModel({ mode, batch, onSaved });
  const v = vm.values;
  const isAdd = mode === 'add';

  return (
    <Modal
      visible
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.screen}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.blob} />
          <View style={styles.headerRow}>
            <View style={styles.headerIcon}>
              <LayersIcon color={colors.primary} size={22} strokeWidth={2} />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                {isAdd ? 'Add Batch' : 'Edit Batch'}
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {isAdd
                  ? 'Schedule, seats, mentors and institutes'
                  : batch?.name}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            >
              <CloseIcon color={colors.onPrimary} size={20} strokeWidth={2.2} />
            </Pressable>
          </View>
        </SafeAreaView>

        {/* 'padding' on both platforms: Android is edge-to-edge and no longer resizes for the keyboard */}
        <KeyboardAvoidingView style={styles.flex} behavior="padding">
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Section Icon={CalendarIcon} title="Schedule">
              <AppTextField
                label="Batch name"
                required
                icon={LayersIcon}
                placeholder={vm.namePlaceholder}
                value={v.name}
                onChangeText={t => vm.set('name', t)}
                error={vm.errors.name}
                autoCapitalize="words"
              />
              <PickerField
                label="Start date"
                required
                icon={CalendarIcon}
                value={vm.startText}
                placeholder="Select start date"
                error={vm.errors.startDate}
                onPress={() => vm.openPicker('start')}
              />
              <PickerField
                label="End date"
                required
                icon={CalendarIcon}
                value={vm.endText}
                placeholder="Select end date"
                error={vm.errors.endDate}
                onPress={() => vm.openPicker('end')}
              />
            </Section>

            <Section Icon={UsersIcon} title="Capacity">
              <View style={styles.pair}>
                <View style={styles.flex}>
                  <AppTextField
                    label="Seats"
                    required
                    icon={BadgeIcon}
                    placeholder="60"
                    value={v.seats}
                    onChangeText={t =>
                      vm.set('seats', t.replace(/\D/g, '').slice(0, 5))
                    }
                    error={vm.errors.seats}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.flex}>
                  <AppTextField
                    label="Mentors"
                    icon={UserIcon}
                    placeholder="0"
                    value={v.mentors}
                    onChangeText={t =>
                      vm.set('mentors', t.replace(/\D/g, '').slice(0, 3))
                    }
                    error={vm.errors.mentors}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
              <PickerField
                label="Status"
                value={vm.statusText}
                onPress={() => vm.openPicker('status')}
              />
            </Section>

            <Section
              Icon={InstituteIcon}
              title="Participating institutes"
              hint="Leave all unticked to include every institute."
            >
              <ChipSelect
                options={vm.instituteOptions}
                value={v.instituteIds}
                onChange={ids => vm.set('instituteIds', ids)}
              />
            </Section>

            <Section
              Icon={CourseIcon}
              title="Courses"
              hint="Every student in this batch is enrolled in the ticked courses automatically."
            >
              <ChipSelect
                options={vm.courseOptions}
                value={v.courseIds}
                onChange={ids => vm.set('courseIds', ids)}
              />
            </Section>

            {vm.saveError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{vm.saveError}</Text>
              </View>
            ) : null}
          </ScrollView>

          <SafeAreaView edges={['bottom']} style={styles.footer}>
            <AppButton
              title="Cancel"
              variant="outline"
              onPress={onClose}
              style={styles.flex}
            />
            <AppButton
              title={isAdd ? 'Create batch' : 'Save changes'}
              onPress={vm.onSubmit}
              loading={vm.saving}
              style={styles.flex}
            />
          </SafeAreaView>
        </KeyboardAvoidingView>

        {/* Pickers */}
        <DatePickerSheet
          visible={vm.picker === 'start'}
          title="Start date"
          value={v.startDate}
          onChange={d => vm.set('startDate', d)}
          onClose={vm.closePicker}
        />
        <DatePickerSheet
          visible={vm.picker === 'end'}
          title="End date"
          value={v.endDate}
          minDate={v.startDate || undefined}
          onChange={d => vm.set('endDate', d)}
          onClose={vm.closePicker}
        />
        <SelectSheet
          visible={vm.picker === 'status'}
          title="Select status"
          options={vm.statusOptions}
          value={v.status}
          onChange={val => vm.set('status', val)}
          onClose={vm.closePicker}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.65 },

  // ---- Header ----
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    top: -90,
    right: -60,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 14,
  },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: colors.onPrimary },
  headerSub: { marginTop: 2, fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  close: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ---- Body ----
  content: { padding: 16, paddingBottom: 28, gap: 18 },
  section: { gap: 8 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 14.5, fontWeight: '800', color: colors.text },
  sectionLine: { flex: 1, height: 1, backgroundColor: colors.border },
  hint: { fontSize: 13, color: colors.textSecondary, marginLeft: 4 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    gap: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: { elevation: 2 },
    }),
  },
  pair: { flexDirection: 'row', gap: 12 },
  errorBox: {
    backgroundColor: colors.errorSoft,
    borderRadius: 12,
    padding: 12,
  },
  errorText: { color: colors.error, fontSize: 13.5 },

  // ---- Footer ----
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});

export default BatchFormModal;
