import React, { ComponentType } from 'react';
import { Modal, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../../core/theme/colors';
import { BottomSheet } from '../../../../shared/components';
import {
  CloseIcon,
  GalleryIcon,
  PinIcon,
  PlayIcon,
  TrashIcon,
} from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { LogsIcon } from '../../../../shared/icons/MenuIcons';
import { formatFileSize } from '../../../gallery/model/gallery.types';
import MediaThumb from '../../../gallery/view/components/MediaThumb';
import { AttachmentKind, ChatMessage } from '../../model/chat.types';

export const Option = ({
  Icon,
  label,
  hint,
  danger,
  onPress,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  hint?: string;
  danger?: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.option, pressed && styles.pressed]}
  >
    <View style={[styles.optionIcon, danger && styles.optionIconDanger]}>
      <Icon color={danger ? colors.error : colors.primary} size={22} strokeWidth={2} />
    </View>
    <View style={styles.flex}>
      <Text style={[styles.optionLabel, danger && styles.optionLabelDanger]}>{label}</Text>
      {hint ? <Text style={styles.optionHint}>{hint}</Text> : null}
    </View>
  </Pressable>
);

/** "What do you want to share?" */
export const AttachSheet = ({
  visible,
  onClose,
  onPick,
  limits,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (kind: AttachmentKind) => void;
  limits: { image: number; video: number; file: number };
}) => (
  <BottomSheet visible={visible} title="Share" onClose={onClose}>
    <View style={styles.list}>
      <Option Icon={GalleryIcon} label="Photo" hint={`Up to ${limits.image} MB`} onPress={() => onPick('image')} />
      <Option Icon={PlayIcon} label="Video" hint={`Up to ${limits.video} MB`} onPress={() => onPick('video')} />
      <Option Icon={LogsIcon} label="Document" hint={`PDF, Word, Excel... up to ${limits.file} MB`} onPress={() => onPick('file')} />
    </View>
  </BottomSheet>
);

/** Long-press menu of one message */
export const MessageActionsSheet = ({
  message,
  canPin,
  canDelete,
  onClose,
  onTogglePin,
  onDelete,
}: {
  message: ChatMessage | null;
  canPin: boolean;
  canDelete: boolean;
  onClose: () => void;
  onTogglePin: (m: ChatMessage) => void;
  onDelete: (m: ChatMessage) => void;
}) => (
  <BottomSheet visible={!!message} title="Message" onClose={onClose}>
    {message ? (
      <View style={styles.list}>
        {canPin ? (
          <Option
            Icon={PinIcon}
            label={message.pinned ? 'Unpin message' : 'Pin message'}
            hint="Pinned messages stay at the top of the chat"
            onPress={() => onTogglePin(message)}
          />
        ) : null}
        {canDelete ? (
          <Option Icon={TrashIcon} label="Delete message" danger onPress={() => onDelete(message)} />
        ) : null}
        {!canPin && !canDelete ? <Text style={styles.none}>No actions available for this message.</Text> : null}
      </View>
    ) : null}
  </BottomSheet>
);

/** Large preview of a photo / video / document sent in chat */
export const AttachmentPreview = ({ message, onClose }: { message: ChatMessage | null; onClose: () => void }) => {
  const a = message?.attachment;
  if (!message || !a) {
    return null;
  }
  return (
    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.previewScreen}>
        <StatusBar barStyle="light-content" />
        <SafeAreaView edges={['top']} style={styles.previewTop}>
          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close preview"
            style={styles.previewClose}
          >
            <CloseIcon color={colors.onPrimary} size={20} strokeWidth={2.2} />
          </Pressable>
        </SafeAreaView>
        <View style={styles.previewBody}>
          {message.type === 'file' ? (
            <View style={styles.docCard}>
              <LogsIcon color={colors.primary} size={54} strokeWidth={1.6} />
            </View>
          ) : (
            <MediaThumb
              type={message.type === 'video' ? 'video' : 'photo'}
              uri={a.uri}
              seed={a.name}
              badge={false}
              iconSize={72}
              style={styles.previewMedia}
            />
          )}
        </View>
        <SafeAreaView edges={['bottom']} style={styles.previewInfo}>
          <Text style={styles.previewName}>{a.name}</Text>
          <Text style={styles.previewSub}>
            {message.type === 'video' ? 'Video' : message.type === 'file' ? 'Document' : 'Photo'} · {formatFileSize(a.sizeBytes)}
          </Text>
          {message.text ? <Text style={styles.previewCaption}>{message.text}</Text> : null}
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  list: { paddingHorizontal: 12, paddingBottom: 8, gap: 4 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: 16 },
  optionIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconDanger: { backgroundColor: colors.errorSoft },
  optionLabel: { fontSize: 16, fontWeight: '700', color: colors.text },
  optionLabelDanger: { color: colors.error },
  optionHint: { marginTop: 1, fontSize: 12.5, color: colors.textMuted },
  none: { padding: 14, fontSize: 14, color: colors.textMuted },

  previewScreen: { flex: 1, backgroundColor: '#0B1220' },
  previewTop: { paddingHorizontal: 16, paddingTop: 10, alignItems: 'flex-end' },
  previewClose: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBody: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  previewMedia: { width: '100%', height: 340, borderRadius: 22 },
  docCard: {
    width: 150,
    height: 170,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewInfo: { paddingHorizontal: 20, paddingBottom: 12, gap: 3 },
  previewName: { color: colors.onPrimary, fontSize: 17, fontWeight: '800' },
  previewSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  previewCaption: { color: colors.onPrimary, fontSize: 14.5, marginTop: 6 },
});
