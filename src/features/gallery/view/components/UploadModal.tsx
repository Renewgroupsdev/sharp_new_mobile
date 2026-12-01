import React, { ComponentType, ReactNode } from 'react';
import {
  ActivityIndicator,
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
import { formatDate } from '../../../../core/utils/dateUtils';
import { AppButton, AppTextField, DatePickerSheet, PickerField } from '../../../../shared/components';
import {
  CloseIcon,
  FolderIcon,
  GalleryIcon,
  UploadIcon,
} from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { CalendarIcon, InfoIcon, ShieldIcon } from '../../../../shared/icons/MenuIcons';
import { GALLERY_UPLOAD } from '../../../../core/constants/appConstants';
import { formatFileSize, GalleryEvent, SUPPORTED_FORMATS } from '../../model/gallery.types';
import { useUploadViewModel } from '../../viewmodel/useUploadViewModel';
import MediaThumb from './MediaThumb';

interface Props {
  /** Add into this event, or null for a new one */
  event: GalleryEvent | null;
  onClose: () => void;
  onUploaded: (event: GalleryEvent, added: number) => void;
}

const Section = ({
  Icon,
  title,
  subtitle,
  children,
}: {
  Icon: ComponentType<IconProps>;
  title: string;
  subtitle: string;
  children: ReactNode;
}) => (
  <View style={styles.card}>
    <View style={styles.sectionHead}>
      <View style={styles.sectionIcon}>
        <Icon color={colors.primary} size={18} strokeWidth={2} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSub}>{subtitle}</Text>
      </View>
    </View>
    {children}
  </View>
);

/** Full-screen "Add event photos / videos" form. Mount only while open (fresh state each time). */
const UploadModal = ({ event, onClose, onUploaded }: Props) => {
  const vm = useUploadViewModel({ event, onUploaded });
  const v = vm.values;

  return (
    <Modal visible animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.screen}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.blob} />
          <View style={styles.headerRow}>
            <View style={styles.headerIcon}>
              <GalleryIcon color={colors.primary} size={22} strokeWidth={2} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.headerTitle}>Add event photos / videos</Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {event ? `Adding to ${event.title}` : 'Upload SHARP event memories'}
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
            <Section Icon={InfoIcon} title="Event details" subtitle="Provide the event information">
              <AppTextField
                label="Title"
                required
                icon={GalleryIcon}
                placeholder="Enter gallery title"
                value={v.title}
                onChangeText={t => vm.set('title', t)}
                error={vm.errors.title}
                editable={!vm.detailsLocked}
                autoCapitalize="words"
              />
              <AppTextField
                label="Event name"
                icon={CalendarIcon}
                placeholder="Enter event name"
                value={v.eventName}
                onChangeText={t => vm.set('eventName', t)}
                editable={!vm.detailsLocked}
                autoCapitalize="words"
              />
              <PickerField
                label="Event date"
                icon={CalendarIcon}
                value={formatDate(v.date)}
                placeholder="Select date"
                disabled={vm.detailsLocked}
                onPress={vm.openDatePicker}
              />
              <AppTextField
                label="Description"
                placeholder="Enter event description"
                value={v.description}
                onChangeText={t => vm.set('description', t)}
                editable={!vm.detailsLocked}
                multiline
                maxLength={500}
              />
            </Section>

            <Section
              Icon={UploadIcon}
              title="Upload photos & videos"
              subtitle="Select multiple event images or videos"
            >
              <Pressable
                onPress={vm.onBrowse}
                accessibilityRole="button"
                accessibilityLabel="Choose photos or videos"
                style={({ pressed }) => [
                  styles.drop,
                  vm.errors.files ? styles.dropError : null,
                  pressed && styles.pressed,
                ]}
              >
                <GalleryIcon color={colors.primary} size={44} strokeWidth={1.6} />
                <Text style={styles.dropTitle}>Choose photos or videos</Text>
                <Text style={styles.dropFormats}>Supported formats: {SUPPORTED_FORMATS}</Text>
                <View style={styles.browse}>
                  {vm.picking ? (
                    <ActivityIndicator color={colors.onPrimary} size="small" />
                  ) : (
                    <FolderIcon color={colors.onPrimary} size={17} strokeWidth={2} />
                  )}
                  <Text style={styles.browseText}>Browse files</Text>
                </View>
                <Text style={styles.dropLimits}>
                  Maximum {GALLERY_UPLOAD.MAX_FILES} files · Images {GALLERY_UPLOAD.MAX_IMAGE_MB} MB each ·
                  Videos {GALLERY_UPLOAD.MAX_VIDEO_MB} MB each
                </Text>
              </Pressable>
              {vm.errors.files ? <Text style={styles.errorText}>{vm.errors.files}</Text> : null}

              {/* Files that were too big: not added, with the reason */}
              {vm.fileErrors.length > 0 ? (
                <View style={styles.fileErrors} accessibilityLiveRegion="polite">
                  <View style={styles.fileErrorsHead}>
                    <Text style={styles.fileErrorsTitle}>
                      {vm.fileErrors.length} file{vm.fileErrors.length > 1 ? 's' : ''} not added
                    </Text>
                    <Pressable
                      onPress={vm.dismissFileErrors}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Dismiss"
                    >
                      <CloseIcon color={colors.error} size={16} strokeWidth={2.4} />
                    </Pressable>
                  </View>
                  {vm.fileErrors.map(msg => (
                    <Text key={msg} style={styles.fileErrorLine}>
                      • {msg}
                    </Text>
                  ))}
                </View>
              ) : null}

              {vm.pickMessage ? <Text style={styles.notice}>{vm.pickMessage}</Text> : null}

              {vm.files.length > 0 ? (
                <View style={styles.files}>
                  {vm.files.map((f, i) => (
                    <View key={`${f.fileName}-${i}`} style={styles.fileRow}>
                      <MediaThumb
                        type={f.type}
                        uri={f.uri}
                        seed={f.fileName}
                        badge={false}
                        iconSize={20}
                        style={styles.fileThumb}
                      />
                      <View style={styles.flex}>
                        <Text style={styles.fileName} numberOfLines={1}>
                          {f.fileName}
                        </Text>
                        <Text style={styles.fileSize}>
                          {f.type === 'video' ? 'Video' : 'Photo'} · {formatFileSize(f.sizeBytes)}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => vm.removeFile(i)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${f.fileName}`}
                        style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
                      >
                        <CloseIcon color={colors.textSecondary} size={15} strokeWidth={2.4} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : null}

              <View style={styles.selected}>
                <ShieldIcon color={colors.textMuted} size={15} />
                <Text style={styles.selectedText}>{vm.files.length} file(s) selected</Text>
              </View>
            </Section>

            {vm.saveError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorBoxText}>{vm.saveError}</Text>
              </View>
            ) : null}
          </ScrollView>

          <SafeAreaView edges={['bottom']} style={styles.footer}>
            <AppButton title="Cancel" variant="outline" onPress={onClose} style={styles.flex} />
            <AppButton
              title="Upload files"
              onPress={vm.onSubmit}
              loading={vm.saving}
              style={styles.flex}
            />
          </SafeAreaView>
        </KeyboardAvoidingView>

        <DatePickerSheet
          visible={vm.datePicker}
          title="Event date"
          value={v.date}
          onChange={d => vm.set('date', d)}
          onClose={vm.closeDatePicker}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.7 },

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
  content: { padding: 16, paddingBottom: 28, gap: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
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
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 15.5, fontWeight: '800', color: colors.text },
  sectionSub: { marginTop: 1, fontSize: 12.5, color: colors.textSecondary },

  // ---- Drop zone ----
  drop: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 26,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: '#EAF4FC',
  },
  dropError: { borderColor: colors.error },
  dropTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  dropFormats: { fontSize: 12.5, color: colors.textSecondary, textAlign: 'center' },
  browse: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  browseText: { color: colors.onPrimary, fontSize: 14.5, fontWeight: '700' },
  dropLimits: { fontSize: 11.5, color: colors.textMuted, textAlign: 'center', lineHeight: 16 },
  errorText: { fontSize: 12.5, color: colors.error },
  fileErrors: {
    backgroundColor: colors.errorSoft,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F5C2C2',
    padding: 12,
    gap: 6,
  },
  fileErrorsHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fileErrorsTitle: { fontSize: 13.5, fontWeight: '800', color: colors.error },
  fileErrorLine: { fontSize: 13, lineHeight: 18, color: colors.error },
  notice: { fontSize: 12.5, color: colors.warning, fontWeight: '600' },

  // ---- Chosen files ----
  files: { gap: 8 },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: 8,
  },
  fileThumb: { width: 46, height: 46, borderRadius: 12 },
  fileName: { fontSize: 14, fontWeight: '700', color: colors.text },
  fileSize: { marginTop: 1, fontSize: 12, color: colors.textMuted },
  remove: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  selectedText: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },

  errorBox: { backgroundColor: colors.errorSoft, borderRadius: 12, padding: 12 },
  errorBoxText: { color: colors.error, fontSize: 13.5 },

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

export default UploadModal;
