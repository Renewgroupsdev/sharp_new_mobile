import React from 'react';
import { Pressable, SectionList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CHAT_PINS } from '../../../core/constants/appConstants';
import { colors } from '../../../core/theme/colors';
import { Routes } from '../../../navigation/routes';
import { ScreenProps } from '../../../navigation/types';
import { ScreenHeader, StateView } from '../../../shared/components';
import { GalleryIcon, PinIcon, PlayIcon } from '../../../shared/icons/ActionIcons';
import { LogsIcon } from '../../../shared/icons/MenuIcons';
import { PinnedRow, usePinnedMessagesViewModel } from '../viewmodel/usePinnedMessagesViewModel';
import ChatAvatar from './components/ChatAvatar';

const TYPE_ICON = { image: GalleryIcon, video: PlayIcon, file: LogsIcon } as const;

const Row = ({
  row,
  canUnpin,
  onOpen,
  onUnpin,
}: {
  row: PinnedRow;
  canUnpin: boolean;
  onOpen: (r: PinnedRow) => void;
  onUnpin: (r: PinnedRow) => void;
}) => {
  const TypeIcon = row.type === 'text' ? null : TYPE_ICON[row.type];
  return (
    <Pressable
      onPress={() => onOpen(row)}
      accessibilityRole="button"
      accessibilityLabel={`Pinned message from ${row.senderName}: ${row.text}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <ChatAvatar name={row.senderName} size={44} />
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={styles.sender} numberOfLines={1}>
            {row.senderName}
          </Text>
          <Text style={styles.time}>{row.time}</Text>
        </View>
        <View style={styles.textRow}>
          {TypeIcon ? <TypeIcon color={colors.primary} size={15} strokeWidth={2} /> : null}
          <Text style={styles.text} numberOfLines={2}>
            {row.text || 'Attachment'}
          </Text>
        </View>
      </View>
      {canUnpin ? (
        <Pressable
          onPress={() => onUnpin(row)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Unpin message"
          style={({ pressed }) => [styles.unpin, pressed && styles.pressed]}
        >
          <PinIcon color={colors.primary} size={18} strokeWidth={2.2} />
        </Pressable>
      ) : null}
    </Pressable>
  );
};

/** All pinned messages: of one chat, or of every chat (grouped by chat) */
const PinnedMessagesScreen = ({ route }: ScreenProps<typeof Routes.PinnedMessages>) => {
  const vm = usePinnedMessagesViewModel(route.params?.conversationId);
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Pinned messages" onBack={vm.onBack} />

      {vm.isLoading ? (
        <StateView loading />
      ) : (
        <SectionList
          sections={vm.sections}
          keyExtractor={r => r.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.count}>
              {vm.total} pinned {vm.total === 1 ? 'message' : 'messages'}
              {vm.single ? ` · up to ${CHAT_PINS.MAX_PINNED_PER_CHAT} per chat` : ''}
            </Text>
          }
          renderSectionHeader={({ section }) =>
            vm.single ? null : (
              <View style={styles.sectionHead}>
                <ChatAvatar kind={section.kind} name={section.title} size={26} />
                <Text style={styles.sectionTitle} numberOfLines={1}>
                  {section.title}
                </Text>
                <Text style={styles.sectionCount}>{section.data.length}</Text>
              </View>
            )
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Row row={item} canUnpin={vm.canUnpin} onOpen={vm.open} onUnpin={vm.unpin} />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyHalo}>
                <View style={styles.emptyCircle}>
                  <PinIcon color={colors.onPrimary} size={30} />
                </View>
              </View>
              <Text style={styles.emptyTitle}>No pinned messages</Text>
              <Text style={styles.emptyText}>
                {vm.canUnpin
                  ? 'Press and hold a message in a chat, then choose Pin.'
                  : 'Important messages pinned by admins will show here.'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.75 },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  count: { fontSize: 13.5, fontWeight: '800', color: colors.textSecondary, marginBottom: 8 },

  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, marginBottom: 8 },
  sectionTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: colors.text },
  sectionCount: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    borderRadius: 11,
    paddingHorizontal: 7,
    paddingVertical: 2,
    overflow: 'hidden',
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  body: { flex: 1, gap: 3 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sender: { flex: 1, fontSize: 14.5, fontWeight: '800', color: colors.text },
  time: { fontSize: 11.5, color: colors.textMuted },
  textRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  text: { flex: 1, fontSize: 14, lineHeight: 19, color: colors.textSecondary },
  unpin: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 24 },
  emptyHalo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  emptyText: { marginTop: 6, fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});

export default PinnedMessagesScreen;
