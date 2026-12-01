import React, { ComponentType, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../../core/theme/colors';
import { AppButton, AppTextField } from '../../../../shared/components';
import { BadgeIcon, CloseIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import {
  InfoIcon,
  InstituteIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
} from '../../../../shared/icons/MenuIcons';
import { Institute } from '../../model/institute.types';
import { useInstituteFormViewModel } from '../../viewmodel/useInstituteFormViewModel';

interface Props {
  mode: 'add' | 'edit';
  institute?: Institute;
  existing: Institute[];
  cities: string[];
  onClose: () => void;
  onSaved: (institute: Institute, mode: 'add' | 'edit') => void;
}

const Section = ({
  Icon,
  title,
  children,
}: {
  Icon: ComponentType<IconProps>;
  title: string;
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
    <View style={styles.card}>{children}</View>
  </View>
);

/** Full-screen Create / Edit institute form. Mount only while open (fresh state each time). */
const InstituteFormModal = ({ mode, institute, existing, cities, onClose, onSaved }: Props) => {
  const vm = useInstituteFormViewModel({ mode, institute, existing, cities, onSaved });
  const v = vm.values;
  const isAdd = mode === 'add';

  return (
    <Modal visible animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.screen}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.blob} />
          <View style={styles.headerRow}>
            <View style={styles.headerIcon}>
              <InstituteIcon color={colors.primary} size={22} strokeWidth={2} />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                {isAdd ? 'Create College / Institute' : 'Edit College / Institute'}
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {isAdd ? 'Add a college to the programme' : institute?.name}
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
            {/* Code note */}
            <View style={styles.note}>
              <InfoIcon color={colors.primary} size={18} />
              <Text style={styles.noteText}>
                The institute code is created from the name and is used to build student IDs.
              </Text>
              <View style={[styles.codePill, !vm.code && styles.codePillEmpty]}>
                <BadgeIcon color={vm.code ? colors.onPrimary : colors.textMuted} size={14} />
                <Text style={[styles.codeText, !vm.code && styles.codeTextEmpty]}>
                  {vm.code || '---'}
                </Text>
              </View>
            </View>

            <Section Icon={InstituteIcon} title="Institute">
              <AppTextField
                label="Name"
                required
                icon={InstituteIcon}
                placeholder="e.g. American College"
                value={v.name}
                onChangeText={t => vm.set('name', t)}
                error={vm.errors.name}
                autoCapitalize="words"
                autoCorrect={false}
              />

              <View style={styles.cityBlock}>
                <AppTextField
                  label="City"
                  required
                  icon={MapPinIcon}
                  placeholder="e.g. Madurai"
                  value={v.city}
                  onChangeText={t => vm.set('city', t)}
                  error={vm.errors.city}
                  autoCapitalize="words"
                />
                {vm.citySuggestions.length > 0 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.chips}
                  >
                    {vm.citySuggestions.map(c => (
                      <Pressable
                        key={c}
                        onPress={() => vm.set('city', c)}
                        accessibilityRole="button"
                        style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                      >
                        <MapPinIcon color={colors.primary} size={13} strokeWidth={2} />
                        <Text style={styles.chipText}>{c}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                ) : null}
              </View>

              <View style={styles.statusRow}>
                <View style={styles.flex}>
                  <Text style={styles.statusLabel}>Status</Text>
                  <Text style={[styles.statusValue, !v.active && styles.statusInactive]}>
                    {v.active ? 'Active' : 'Inactive'}
                  </Text>
                </View>
                <Switch
                  value={v.active}
                  onValueChange={val => vm.set('active', val)}
                  trackColor={{ true: colors.success, false: colors.border }}
                  thumbColor={colors.surface}
                  ios_backgroundColor={colors.border}
                  accessibilityLabel="Active"
                />
              </View>
            </Section>

            <Section Icon={UserIcon} title="Contact">
              <AppTextField
                label="Principal / point of contact"
                required
                icon={UserIcon}
                placeholder="e.g. Dr. Ken Jos"
                value={v.principal}
                onChangeText={t => vm.set('principal', t)}
                error={vm.errors.principal}
                autoCapitalize="words"
              />
              <AppTextField
                label="Phone"
                required
                icon={PhoneIcon}
                placeholder="+91 452 2300000"
                value={v.phone}
                onChangeText={t => vm.set('phone', t.replace(/[^\d+\s\-()]/g, ''))}
                error={vm.errors.phone}
                keyboardType="phone-pad"
                maxLength={20}
              />
              <AppTextField
                label="Email address"
                required
                icon={MailIcon}
                placeholder="principal@college.edu"
                value={v.email}
                onChangeText={t => vm.set('email', t.trim())}
                error={vm.errors.email}
                keyboardType="email-address"
              />
            </Section>

            {vm.saveError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{vm.saveError}</Text>
              </View>
            ) : null}
          </ScrollView>

          <SafeAreaView edges={['bottom']} style={styles.footer}>
            <AppButton title="Cancel" variant="outline" onPress={onClose} style={styles.flex} />
            <AppButton
              title={isAdd ? 'Create institute' : 'Save changes'}
              onPress={vm.onSubmit}
              loading={vm.saving}
              style={styles.flex}
            />
          </SafeAreaView>
        </KeyboardAvoidingView>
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
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 14 },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 19, fontWeight: '800', color: colors.onPrimary },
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
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primarySoft,
    borderRadius: 16,
    padding: 12,
  },
  noteText: { flex: 1, fontSize: 13, lineHeight: 18, color: colors.text },
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  codePillEmpty: { backgroundColor: colors.surface },
  codeText: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5, color: colors.onPrimary },
  codeTextEmpty: { color: colors.textMuted },

  section: { gap: 10 },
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

  cityBlock: { gap: 8 },
  chips: { gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.primary },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  statusLabel: { fontSize: 12.5, fontWeight: '600', color: colors.textMuted },
  statusValue: { marginTop: 1, fontSize: 15, fontWeight: '800', color: '#178A52' },
  statusInactive: { color: colors.textSecondary },

  errorBox: { backgroundColor: colors.errorSoft, borderRadius: 12, padding: 12 },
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

export default InstituteFormModal;
