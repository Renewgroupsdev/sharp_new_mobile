import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CHAT_ATTACHMENT } from '../../../../core/constants/appConstants';
import { colors } from '../../../../core/theme/colors';
import { CloseIcon, PaperclipIcon, SendIcon } from '../../../../shared/icons/ActionIcons';
import { LogsIcon } from '../../../../shared/icons/MenuIcons';
import { formatFileSize } from '../../../gallery/model/gallery.types';
import MediaThumb from '../../../gallery/view/components/MediaThumb';
import { Attachment, AttachmentKind, ChatPerson } from '../../model/chat.types';
import ChatAvatar from './ChatAvatar';

interface Props {
  canPost: boolean;
  text: string;
  onChangeText: (t: string) => void;
  onSend: () => void;
  onAttach: () => void;
  pending: { kind: AttachmentKind; attachment: Attachment } | null;
  onClearPending: () => void;
  suggestions: ChatPerson[];
  onPickMention: (p: ChatPerson) => void;
  placeholder: string;
}

/** Message box: attach, text (with @mention suggestions), attachment preview and send */
const Composer = ({
  canPost,
  text,
  onChangeText,
  onSend,
  onAttach,
  pending,
  onClearPending,
  suggestions,
  onPickMention,
  placeholder,
}: Props) => {
  if (!canPost) {
    return (
      <SafeAreaView edges={['bottom']} style={styles.readOnly}>
        <Text style={styles.readOnlyText}>Only admins can post in announcements.</Text>
      </SafeAreaView>
    );
  }

  const canSend = text.trim().length > 0 || !!pending;

  return (
    <SafeAreaView edges={['bottom']} style={styles.wrap}>
      {/* @mention suggestions */}
      {suggestions.length > 0 ? (
        <View style={styles.suggestions}>
          {suggestions.map(p => (
            <Pressable
              key={p.id}
              onPress={() => onPickMention(p)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
            >
              <ChatAvatar name={p.name} size={30} />
              <View style={styles.flex}>
                <Text style={styles.suggestionName} numberOfLines={1}>
                  {p.name}
                </Text>
                <Text style={styles.suggestionRole}>{p.roleLabel}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}

      {/* Chosen attachment, waiting to be sent */}
      {pending ? (
        <View style={styles.pending}>
          {pending.kind === 'file' ? (
            <View style={styles.pendingIcon}>
              <LogsIcon color={colors.primary} size={20} />
            </View>
          ) : (
            <MediaThumb
              type={pending.kind === 'video' ? 'video' : 'photo'}
              uri={pending.attachment.uri}
              seed={pending.attachment.name}
              badge={false}
              iconSize={20}
              style={styles.pendingThumb}
            />
          )}
          <View style={styles.flex}>
            <Text style={styles.pendingName} numberOfLines={1}>
              {pending.attachment.name}
            </Text>
            <Text style={styles.pendingSize}>{formatFileSize(pending.attachment.sizeBytes)} · add a caption below</Text>
          </View>
          <Pressable
            onPress={onClearPending}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Remove attachment"
            style={styles.pendingRemove}
          >
            <CloseIcon color={colors.textSecondary} size={15} strokeWidth={2.4} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.row}>
        <Pressable
          onPress={onAttach}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Attach a photo, video or document"
          style={({ pressed }) => [styles.attach, pressed && styles.pressed]}
        >
          <PaperclipIcon color={colors.primary} size={22} strokeWidth={2} />
        </Pressable>

        <TextInput
          value={text}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          multiline
          maxLength={CHAT_ATTACHMENT.MAX_MESSAGE_CHARS}
          accessibilityLabel="Message"
        />

        <Pressable
          onPress={onSend}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Send"
          style={({ pressed }) => [styles.send, !canSend && styles.sendOff, pressed && styles.pressed]}
        >
          <SendIcon color={colors.onPrimary} size={20} strokeWidth={2} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  wrap: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 8,
    paddingHorizontal: 10,
    paddingBottom: 8,
    gap: 8,
  },
  readOnly: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingVertical: 16,
    alignItems: 'center',
  },
  readOnlyText: { fontSize: 13.5, fontWeight: '600', color: colors.textMuted },

  suggestions: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8 },
  suggestionName: { fontSize: 14.5, fontWeight: '700', color: colors.text },
  suggestionRole: { fontSize: 12, color: colors.textMuted },

  pending: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: 8,
  },
  pendingThumb: { width: 44, height: 44, borderRadius: 10 },
  pendingIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingName: { fontSize: 14, fontWeight: '700', color: colors.text },
  pendingSize: { fontSize: 12, color: colors.textMuted },
  pendingRemove: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  attach: { width: 42, height: 44, alignItems: 'center', justifyContent: 'center' },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 11,
    fontSize: 15,
    color: colors.text,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendOff: { backgroundColor: '#9CC4E4' },
});

export default Composer;
