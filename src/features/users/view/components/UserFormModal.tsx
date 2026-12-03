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

import { colors, radius } from '../../../../core/theme/colors';
import { AppButton, AppTextField, PickerField, SelectSheet, StateView } from '../../../../shared/components';
import { AtIcon, BadgeIcon, CloseIcon, KeyIcon, LayersIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import {
  CommunityIcon,
  CourseIcon,
  InstituteIcon,
  LogsIcon,
  MailIcon,
  PhoneIcon,
  ShieldIcon,
  UserIcon,
  UsersIcon,
} from '../../../../shared/icons/MenuIcons';
import { initialsOf, ManagedUser } from '../../model/user.types';
import { useUserFormViewModel } from '../../viewmodel/useUserFormViewModel';

interface Props {
  mode: 'add' | 'edit';
  user?: ManagedUser;
  onClose: () => void;
  onSaved: (user: ManagedUser, mode: 'add' | 'edit', message: string) => void;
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

/** Full-screen Add / Edit user form. Mount only while open (fresh state each time). */
const UserFormModal = ({ mode, user, onClose, onSaved }: Props) => {
  const vm = useUserFormViewModel({ mode, user, onSaved });
  const v = vm.values;
  const isAdd = mode === 'add';

  return (
    <Modal visible animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.screen}>
        <StatusBar barStyle="light-content" />
        {/* Header */}
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={[styles.blob, styles.blobRight]} />
          <View style={styles.headerRow}>
            <View style={styles.headerIcon}>
              <UsersIcon color={colors.primary} size={22} strokeWidth={2} />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>{isAdd ? 'Add User' : 'Edit User'}</Text>
              <Text style={styles.headerSub}>
                {isAdd ? 'Create a user with a role and access' : `Update ${user?.name ?? 'user'}`}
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
            {/* Live preview of who is being created */}
            <View style={styles.preview}>
              <View style={styles.previewAvatar}>
                <Text style={styles.previewInitials}>{v.name.trim() ? initialsOf(v.name) : '?'}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.previewName} numberOfLines={1}>
                  {v.name.trim() || 'New user'}
                </Text>
                <Text style={styles.previewSub} numberOfLines={1}>
                  {[vm.roleText || 'No role yet', v.username.trim() && `@${v.username.trim()}`]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>
            </View>

            {vm.loading || vm.loadError ? (
              <View style={styles.stateBox}>
                <StateView loading={vm.loading} error={vm.loadError} onRetry={vm.retry} />
              </View>
            ) : null}

            {/* Fields and their options come from GET users/form */}
            {vm.ready && (vm.visible('role') || vm.visible('institute_id') || vm.visible('batch')) ? (
              <Section Icon={ShieldIcon} title="Access">
                {vm.visible('role') ? (
                  <PickerField
                    label={vm.fieldOf('role')?.label ?? 'Role'}
                    required={vm.fieldOf('role')?.required}
                    icon={BadgeIcon}
                    value={vm.roleText}
                    placeholder={vm.fieldOf('role')?.placeholder ?? 'Select role'}
                    error={vm.errors.role}
                    onPress={() => vm.openPicker('role')}
                  />
                ) : null}
                {vm.visible('institute_id') ? (
                  <PickerField
                    label={vm.fieldOf('institute_id')?.label ?? 'College / institute'}
                    required={vm.fieldOf('institute_id')?.required}
                    icon={InstituteIcon}
                    value={vm.instituteText}
                    error={vm.errors.instituteId}
                    onPress={() => vm.openPicker('institute_id')}
                  />
                ) : null}
                {vm.visible('batch') ? (
                  <PickerField
                    label={vm.fieldOf('batch')?.label ?? 'Batch'}
                    required={vm.fieldOf('batch')?.required}
                    icon={LayersIcon}
                    value={vm.batchText}
                    error={vm.errors.batch}
                    onPress={() => vm.openPicker('batch')}
                  />
                ) : null}
              </Section>
            ) : null}

            {vm.ready ? (
              <Section Icon={UserIcon} title="Account details">
                {vm.visible('name') ? (
                  <AppTextField
                    label={vm.fieldOf('name')?.label ?? 'Full name'}
                    required={vm.fieldOf('name')?.required}
                    icon={UserIcon}
                    placeholder={vm.fieldOf('name')?.placeholder ?? 'e.g. Priya Kumar'}
                    value={v.name}
                    onChangeText={t => vm.set('name', t)}
                    error={vm.errors.name}
                    autoCapitalize="words"
                    autoCorrect={false}
                  />
                ) : null}
                {vm.visible('username') ? (
                  <AppTextField
                    label={vm.fieldOf('username')?.label ?? 'Username'}
                    required={vm.fieldOf('username')?.required}
                    icon={AtIcon}
                    placeholder={vm.fieldOf('username')?.placeholder ?? 'letters, numbers, dot'}
                    value={v.username}
                    onChangeText={t => vm.set('username', t.replace(/\s/g, ''))}
                    error={vm.errors.username}
                  />
                ) : null}
                {isAdd && vm.visible('password') ? (
                  <View style={styles.passwordBlock}>
                    <AppTextField
                      label={vm.fieldOf('password')?.label ?? 'Temporary password'}
                      required={vm.fieldOf('password')?.required}
                      icon={KeyIcon}
                      placeholder={vm.fieldOf('password')?.placeholder ?? 'min 6 characters'}
                      value={v.password}
                      onChangeText={t => vm.set('password', t)}
                      error={vm.errors.password}
                      secureTextEntry={!vm.showPassword}
                      onToggleSecure={vm.toggleShowPassword}
                    />
                    <Pressable
                      onPress={vm.onGeneratePassword}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.generate, pressed && styles.pressed]}
                    >
                      <KeyIcon color={colors.primary} size={15} strokeWidth={2} />
                      <Text style={styles.generateText}>Generate one</Text>
                    </Pressable>
                  </View>
                ) : null}
                {vm.visible('mobile') ? (
                  <AppTextField
                    label={vm.fieldOf('mobile')?.label ?? 'Mobile number'}
                    required={vm.fieldOf('mobile')?.required}
                    icon={PhoneIcon}
                    placeholder={vm.fieldOf('mobile')?.placeholder ?? '10 digits'}
                    value={v.mobile}
                    onChangeText={t => vm.set('mobile', t.replace(/\D/g, '').slice(0, 10))}
                    error={vm.errors.mobile}
                    keyboardType="number-pad"
                    maxLength={10}
                  />
                ) : null}
                {vm.visible('email') ? (
                  <AppTextField
                    label={vm.fieldOf('email')?.label ?? 'Email address'}
                    required={vm.fieldOf('email')?.required}
                    icon={MailIcon}
                    placeholder={vm.fieldOf('email')?.placeholder ?? 'name@example.com'}
                    value={v.email}
                    onChangeText={t => vm.set('email', t.trim())}
                    error={vm.errors.email}
                    keyboardType="email-address"
                  />
                ) : null}
              </Section>
            ) : null}

            {/* Profile fields show only when the server's form says so (roles with a profile) */}
            {vm.visible('specialists') || vm.visible('short_description') || vm.visible('biography') ? (
              <Section Icon={LogsIcon} title="Profile">
                {vm.visible('specialists') ? (
                  <PickerField
                    label={vm.fieldOf('specialists')?.label ?? 'Specialist'}
                    icon={CourseIcon}
                    value={vm.specialistText}
                    placeholder={vm.fieldOf('specialists')?.placeholder ?? 'Select specialist(s)'}
                    error={vm.errors.specialists}
                    onPress={() => vm.openPicker('specialists')}
                  />
                ) : null}
                {vm.visible('short_description') ? (
                  <AppTextField
                    label={vm.fieldOf('short_description')?.label ?? 'Short description'}
                    icon={CommunityIcon}
                    placeholder={vm.fieldOf('short_description')?.placeholder ?? 'One line about them'}
                    value={v.shortDescription}
                    onChangeText={t => vm.set('shortDescription', t)}
                    error={vm.errors.shortDescription}
                    maxLength={120}
                  />
                ) : null}
                {vm.visible('biography') ? (
                  <AppTextField
                    label={vm.fieldOf('biography')?.label ?? 'Biography'}
                    placeholder={vm.fieldOf('biography')?.placeholder ?? 'A few lines about their background'}
                    value={v.biography}
                    onChangeText={t => vm.set('biography', t)}
                    error={vm.errors.biography}
                    multiline
                    maxLength={1000}
                  />
                ) : null}
              </Section>
            ) : null}

            {vm.saveError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{vm.saveError}</Text>
              </View>
            ) : null}
          </ScrollView>

          {/* Footer */}
          <SafeAreaView edges={['bottom']} style={styles.footer}>
            <AppButton title="Cancel" variant="outline" onPress={onClose} style={styles.flex} />
            <AppButton
              title={isAdd ? 'Create user' : 'Save changes'}
              onPress={vm.onSubmit}
              disabled={!vm.ready}
              loading={vm.saving}
              style={styles.flex}
            />
          </SafeAreaView>
        </KeyboardAvoidingView>

        {/* Pickers */}
        <SelectSheet
          visible={vm.picker === 'role'}
          title="Select role"
          options={vm.roleOptions}
          value={v.role}
          onChange={val => vm.set('role', val)}
          onClose={vm.closePicker}
        />
        <SelectSheet
          visible={vm.picker === 'institute_id'}
          title="Select institute"
          options={vm.instituteOptions}
          value={v.instituteId}
          onChange={val => vm.set('instituteId', val)}
          onClose={vm.closePicker}
        />
        <SelectSheet
          multi
          visible={vm.picker === 'specialists'}
          title="Select specialists"
          options={vm.specialistOptions}
          value={v.specialists}
          onChange={ids => vm.set('specialists', ids)}
          onClose={vm.closePicker}
        />
        <SelectSheet
          visible={vm.picker === 'batch'}
          title="Select batch"
          options={vm.batchOptions}
          value={v.batch}
          onChange={val => vm.set('batch', val)}
          onClose={vm.closePicker}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stateBox: { height: 220 },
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
  blob: { position: 'absolute', borderRadius: 999 },
  blobRight: {
    width: 200,
    height: 200,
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
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  previewAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewInitials: { color: colors.onPrimary, fontSize: 19, fontWeight: '800' },
  previewName: { fontSize: 16, fontWeight: '800', color: colors.text },
  previewSub: { marginTop: 2, fontSize: 13, color: colors.textSecondary },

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
  passwordBlock: { gap: 8 },
  generate: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  generateText: { fontSize: 13, fontWeight: '700', color: colors.primary },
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

export default UserFormModal;
