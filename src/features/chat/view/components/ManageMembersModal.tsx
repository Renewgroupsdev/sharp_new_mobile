import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../../core/theme/colors';
import { AppButton } from '../../../../shared/components';
import { CloseIcon, SearchIcon, TrashIcon, UserPlusIcon } from '../../../../shared/icons/ActionIcons';
import { BackIcon, ShieldIcon } from '../../../../shared/icons/MenuIcons';
import { ChatPerson, isLockedMember, isOnline, presenceText } from '../../model/chat.types';
import ChatAvatar from './ChatAvatar';

interface Props {
  title: string;
  members: ChatPerson[];
  onClose: () => void;
  onAdd: () => void;
  onRemove: (p: ChatPerson) => void;
}

/** Full-screen "Edit members": everyone in the group, remove people, or add more */
const ManageMembersModal = ({ title, members, onClose, onAdd, onRemove }: Props) => {
  const [search, setSearch] = useState('');

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter(
      m => !q || [m.name, m.roleLabel, m.code, m.instituteName].some(f => f.toLowerCase().includes(q)),
    );
  }, [members, search]);

  return (
    <Modal visible animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.screen}>
        <StatusBar barStyle="light-content" />

        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
            >
              <BackIcon color={colors.onPrimary} size={20} strokeWidth={2.2} />
            </Pressable>
            <View style={styles.flex}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                Edit members
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {title} · {members.length + 1} members
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
            >
              <CloseIcon color={colors.onPrimary} size={20} strokeWidth={2.2} />
            </Pressable>
          </View>
        </SafeAreaView>

        <View style={styles.top}>
          <View style={styles.search}>
            <SearchIcon color={colors.textMuted} size={18} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search members"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <Pressable
            onPress={onAdd}
            accessibilityRole="button"
            accessibilityLabel="Add members"
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          >
            <UserPlusIcon color={colors.onPrimary} size={20} strokeWidth={2} />
          </Pressable>
        </View>

        <FlatList
          data={shown}
          keyExtractor={p => p.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={styles.empty}>{search ? 'No members match.' : 'No other members yet.'}</Text>}
          renderItem={({ item: p }) => {
            const locked = isLockedMember(p);
            return (
              <View style={styles.row}>
                <ChatAvatar name={p.name} size={46} online={isOnline(p)} />
                <View style={styles.flex}>
                  <Text style={styles.name} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <Text style={styles.detail} numberOfLines={1}>
                    {[p.roleLabel, p.instituteName].filter(Boolean).join(' · ')}
                  </Text>
                  <Text style={styles.presence}>{presenceText(p)}</Text>
                </View>
                {locked ? (
                  <View style={styles.locked} accessibilityLabel="Always in every group">
                    <ShieldIcon color={colors.textMuted} size={15} />
                    <Text style={styles.lockedText}>Always in</Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => onRemove(p)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${p.name}`}
                    style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
                  >
                    <TrashIcon color={colors.error} size={19} strokeWidth={2} />
                  </Pressable>
                )}
              </View>
            );
          }}
        />

        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <AppButton title="Done" onPress={onClose} />
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.surface },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 12 },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.onPrimary },
  headerSub: { marginTop: 1, fontSize: 12.5, color: 'rgba(255,255,255,0.8)' },

  top: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: colors.text, paddingVertical: 0 },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  list: { paddingHorizontal: 8, paddingBottom: 12 },
  empty: { textAlign: 'center', padding: 30, color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 14 },
  name: { fontSize: 15.5, fontWeight: '800', color: colors.text },
  detail: { marginTop: 1, fontSize: 12.5, color: colors.textSecondary },
  presence: { marginTop: 1, fontSize: 11.5, color: colors.textMuted },
  remove: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locked: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, height: 34, borderRadius: 10, backgroundColor: colors.background },
  lockedText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },

  footer: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});

export default ManageMembersModal;
