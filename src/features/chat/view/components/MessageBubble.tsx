import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { CheckIcon, PinIcon } from '../../../../shared/icons/ActionIcons';
import { LogsIcon } from '../../../../shared/icons/MenuIcons';
import { formatFileSize } from '../../../gallery/model/gallery.types';
import MediaThumb from '../../../gallery/view/components/MediaThumb';
import { ChatMessage, colorFor, formatTime, splitMentions } from '../../model/chat.types';

interface Props {
  message: ChatMessage;
  mine: boolean;
  senderName: string;
  /** Show the sender's name above the bubble (group / announcement, not mine) */
  showSender: boolean;
  mentionNames: string[];
  /** Briefly outlined after jumping here from the pinned list */
  highlight?: boolean;
  onLongPress: (m: ChatMessage) => void;
  onOpenAttachment: (m: ChatMessage) => void;
}

const Ticks = ({ status }: { status?: ChatMessage['status'] }) => {
  if (status === 'sending') {
    return <Text style={styles.sending}>…</Text>;
  }
  return (
    <View style={styles.ticks}>
      <CheckIcon color={status === 'read' ? '#9AD7FF' : 'rgba(255,255,255,0.7)'} size={13} strokeWidth={3} />
      {status === 'read' ? (
        <View style={styles.secondTick}>
          <CheckIcon color="#9AD7FF" size={13} strokeWidth={3} />
        </View>
      ) : null}
    </View>
  );
};

/** One chat message: text with @mentions, photo, video or document, time, pin and ticks */
const MessageBubble = ({
  message: m,
  mine,
  senderName,
  showSender,
  mentionNames,
  highlight,
  onLongPress,
  onOpenAttachment,
}: Props) => {
  const textColor = mine ? colors.onPrimary : colors.text;
  const parts = m.text ? splitMentions(m.text, mentionNames) : [];
  const a = m.attachment;

  return (
    <View style={[styles.row, mine ? styles.rowMine : styles.rowOther]}>
      <Pressable
        onLongPress={() => onLongPress(m)}
        delayLongPress={300}
        accessibilityLabel={`${mine ? 'You' : senderName}: ${m.deleted ? 'deleted message' : m.text || a?.name || ''}`}
        style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther, highlight && styles.highlight]}
      >
        {showSender && !mine ? (
          <Text style={[styles.sender, { color: colorFor(senderName) }]} numberOfLines={1}>
            {senderName}
          </Text>
        ) : null}

        {m.deleted ? (
          <Text style={[styles.deleted, mine && styles.deletedMine]}>This message was deleted</Text>
        ) : (
          <>
            {a && (m.type === 'image' || m.type === 'video') ? (
              <Pressable onPress={() => onOpenAttachment(m)} accessibilityRole="button" accessibilityLabel={`Open ${a.name}`}>
                <MediaThumb
                  type={m.type === 'video' ? 'video' : 'photo'}
                  uri={a.uri}
                  seed={a.name}
                  iconSize={30}
                  style={styles.media}
                />
              </Pressable>
            ) : null}

            {a && m.type === 'file' ? (
              <Pressable
                onPress={() => onOpenAttachment(m)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${a.name}`}
                style={[styles.file, mine && styles.fileMine]}
              >
                <View style={[styles.fileIcon, mine && styles.fileIconMine]}>
                  <LogsIcon color={mine ? colors.onPrimary : colors.primary} size={20} />
                </View>
                <View style={styles.fileText}>
                  <Text style={[styles.fileName, { color: textColor }]} numberOfLines={1}>
                    {a.name}
                  </Text>
                  <Text style={[styles.fileSize, mine && styles.fileSizeMine]}>{formatFileSize(a.sizeBytes)}</Text>
                </View>
              </Pressable>
            ) : null}

            {parts.length > 0 ? (
              <Text style={[styles.text, { color: textColor }]}>
                {parts.map((p, i) =>
                  p.mention ? (
                    <Text key={i} style={[styles.mention, mine && styles.mentionMine]}>
                      {p.text}
                    </Text>
                  ) : (
                    p.text
                  ),
                )}
              </Text>
            ) : null}
          </>
        )}

        <View style={styles.meta}>
          {m.pinned ? <PinIcon color={mine ? 'rgba(255,255,255,0.85)' : colors.primary} size={12} strokeWidth={2.2} /> : null}
          <Text style={[styles.time, mine && styles.timeMine]}>{formatTime(m.createdAt)}</Text>
          {mine && !m.deleted ? <Ticks status={m.status} /> : null}
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { paddingHorizontal: 12, paddingVertical: 3 },
  rowMine: { alignItems: 'flex-end' },
  rowOther: { alignItems: 'flex-start' },
  bubble: { maxWidth: '82%', borderRadius: 16, paddingHorizontal: 11, paddingTop: 7, paddingBottom: 5, gap: 4 },
  bubbleMine: { backgroundColor: colors.primary, borderBottomRightRadius: 5 },
  bubbleOther: { backgroundColor: colors.surface, borderBottomLeftRadius: 5 },
  highlight: { borderWidth: 2, borderColor: '#F5B301' },
  sender: { fontSize: 12.5, fontWeight: '800' },
  text: { fontSize: 15, lineHeight: 21 },
  mention: { fontWeight: '800', color: colors.primary },
  mentionMine: { color: '#CFE8FF', textDecorationLine: 'underline' },
  deleted: { fontSize: 14, fontStyle: 'italic', color: colors.textMuted },
  deletedMine: { color: 'rgba(255,255,255,0.75)' },

  media: { width: 220, height: 160, borderRadius: 12 },
  file: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 8,
    minWidth: 190,
  },
  fileMine: { backgroundColor: 'rgba(255,255,255,0.16)' },
  fileIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileIconMine: { backgroundColor: 'rgba(255,255,255,0.2)' },
  fileText: { flexShrink: 1 },
  fileName: { fontSize: 14, fontWeight: '700' },
  fileSize: { fontSize: 12, color: colors.textMuted },
  fileSizeMine: { color: 'rgba(255,255,255,0.75)' },

  meta: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 4 },
  time: { fontSize: 11, color: colors.textMuted },
  timeMine: { color: 'rgba(255,255,255,0.75)' },
  ticks: { flexDirection: 'row', width: 19 },
  secondTick: { marginLeft: -7 },
  sending: { fontSize: 13, color: 'rgba(255,255,255,0.75)', lineHeight: 13 },
});

export default memo(MessageBubble);
