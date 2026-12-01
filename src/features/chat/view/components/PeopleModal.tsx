import React, { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../../core/theme/colors';
import { AppButton, AppTextField, SelectSheet } from '../../../../shared/components';
import type { SelectOption } from '../../../../shared/components';
import { ChevronDownIcon, CheckIcon, CloseIcon, SearchIcon } from '../../../../shared/icons/ActionIcons';
import { BackIcon, CommunityIcon } from '../../../../shared/icons/MenuIcons';
import { ChatPerson, isOnline } from '../../model/chat.types';
import ChatAvatar from './ChatAvatar';

export type PeopleMode = 'personal' | 'members' | 'group' | 'channel';

interface Props {
  mode: PeopleMode;
  people: ChatPerson[];
  /** People already in the chat (hidden from the list) */
  excludeIds?: string[];
  onClose: () => void;
  /** personal -> [id]; the others -> the ticked ids (+ the name for group / channel) */
  onSubmit: (ids: string[], title?: string) => void;
}

const COPY: Record<PeopleMode, { title: string; subtitle: string; action: string }> = {
  personal: { title: 'New personal chat', subtitle: 'Only you and the person take part', action: '' },
  members: { title: 'Add members', subtitle: 'Choose people to add', action: 'Add selected' },
  group: { title: 'New group', subtitle: 'Everyone in the group can chat', action: 'Create group' },
  channel: { title: 'New announcement channel', subtitle: 'Only admins can post here', action: 'Create channel' },
};

type FilterKey = 'roles' | 'institutes' | 'batches';

const unique = (list: SelectOption[]) => {
  const seen = new Set<string>();
  return list.filter(o => o.value && !seen.has(o.value) && seen.add(o.value));
};

/** Full-screen people picker used for every "pick people" flow in chat */
const PeopleModal = ({ mode, people, excludeIds = [], onClose, onSubmit }: Props) => {
  const copy = COPY[mode];
  const multi = mode !== 'personal';
  const needsName = mode === 'group' || mode === 'channel';

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [roles, setRoles] = useState<string[]>([]);
  const [institutes, setInstitutes] = useState<string[]>([]);
  const [batches, setBatches] = useState<string[]>([]);
  const [sheet, setSheet] = useState<FilterKey | null>(null);

  const available = useMemo(() => people.filter(p => !excludeIds.includes(p.id)), [people, excludeIds]);

  const roleOptions = useMemo(
    () => unique(available.map(p => ({ value: p.roleKey, label: p.roleLabel }))),
    [available],
  );
  const instituteOptions = useMemo(
    () => unique(available.map(p => ({ value: p.instituteId ?? '', label: p.instituteName }))),
    [available],
  );
  const batchOptions = useMemo(
    () => unique(available.map(p => ({ value: p.batch, label: p.batch }))),
    [available],
  );

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return available.filter(p => {
      if (roles.length && !roles.includes(p.roleKey)) {
        return false;
      }
      if (institutes.length && !(p.instituteId && institutes.includes(p.instituteId))) {
        return false;
      }
      if (batches.length && !batches.includes(p.batch)) {
        return false;
      }
      return !q || [p.name, p.roleLabel, p.code, p.instituteName].some(f => f.toLowerCase().includes(q));
    });
  }, [available, search, roles, institutes, batches]);

  const toggle = (id: string) =>
    setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));

  const selectAllShown = () => setSelected(s => Array.from(new Set([...s, ...shown.map(p => p.id)])));

  const confirm = () => {
    if (needsName && !name.trim()) {
      setNameError('Enter a name.');
      return;
    }
    onSubmit(selected, name.trim());
  };

  const filterButton = (key: FilterKey, label: string, count: number) => (
    <Pressable
      onPress={() => setSheet(key)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.filter, count > 0 && styles.filterActive, pressed && styles.pressed]}
    >
      <Text style={[styles.filterText, count > 0 && styles.filterTextActive]} numberOfLines={1}>
        {count > 0 ? `${label} (${count})` : label}
      </Text>
      <ChevronDownIcon color={count > 0 ? colors.primary : colors.textSecondary} size={15} />
    </Pressable>
  );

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
                {copy.title}
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {copy.subtitle}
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

        <KeyboardAvoidingView style={styles.flex} behavior="padding">
          <View style={styles.top}>
            {needsName ? (
              <AppTextField
                label={mode === 'group' ? 'Group name' : 'Channel name'}
                required
                icon={CommunityIcon}
                placeholder={mode === 'group' ? 'e.g. Batch 07 mentors' : 'e.g. Exam notices'}
                value={name}
                onChangeText={t => {
                  setName(t);
                  setNameError(undefined);
                }}
                error={nameError}
                autoCapitalize="sentences"
              />
            ) : null}

            <View style={styles.search}>
              <SearchIcon color={colors.textMuted} size={18} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={multi ? 'Search by name, role, ID or institute' : 'Search by name or role'}
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {multi ? (
              <>
                <View style={styles.filters}>
                  {filterButton('roles', 'Roles', roles.length)}
                  {filterButton('institutes', 'Institutes', institutes.length)}
                  {filterButton('batches', 'Batches', batches.length)}
                </View>
                <View style={styles.selectRow}>
                  <Pressable
                    onPress={selectAllShown}
                    disabled={shown.length === 0}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.selectAll, pressed && styles.pressed]}
                  >
                    <Text style={styles.selectAllText}>+ Select all shown ({shown.length})</Text>
                  </Pressable>
                  <Text style={styles.count}>
                    {selected.length} selected · {shown.length} matching
                  </Text>
                </View>
              </>
            ) : null}
          </View>

          <FlatList
            data={shown}
            keyExtractor={p => p.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>No people match.</Text>}
            renderItem={({ item: p }) => {
              const on = selected.includes(p.id);
              return (
                <Pressable
                  onPress={() => (multi ? toggle(p.id) : onSubmit([p.id]))}
                  accessibilityRole={multi ? 'checkbox' : 'button'}
                  accessibilityState={multi ? { checked: on } : undefined}
                  style={({ pressed }) => [styles.person, on && styles.personOn, pressed && styles.pressed]}
                >
                  <ChatAvatar name={p.name} size={44} online={isOnline(p)} />
                  <View style={styles.flex}>
                    <Text style={styles.personName} numberOfLines={1}>
                      {p.name}
                    </Text>
                    <Text style={styles.personRole} numberOfLines={1}>
                      {[p.roleLabel, p.instituteName || p.code].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  {multi ? (
                    <View style={[styles.box, on && styles.boxOn]}>
                      {on ? <CheckIcon color={colors.onPrimary} size={14} strokeWidth={3} /> : null}
                    </View>
                  ) : null}
                </Pressable>
              );
            }}
          />

          {multi ? (
            <SafeAreaView edges={['bottom']} style={styles.footer}>
              <Text style={styles.footerCount}>{selected.length} selected</Text>
              <AppButton title="Cancel" variant="outline" onPress={onClose} style={styles.footerButton} />
              <AppButton
                title={copy.action}
                onPress={confirm}
                disabled={mode === 'members' && selected.length === 0}
                style={styles.footerButton}
              />
            </SafeAreaView>
          ) : null}
        </KeyboardAvoidingView>

        <SelectSheet
          multi
          visible={sheet === 'roles'}
          title="Select roles"
          options={roleOptions}
          value={roles}
          onChange={setRoles}
          onClose={() => setSheet(null)}
        />
        <SelectSheet
          multi
          visible={sheet === 'institutes'}
          title="Select institutes"
          options={instituteOptions}
          value={institutes}
          onChange={setInstitutes}
          onClose={() => setSheet(null)}
        />
        <SelectSheet
          multi
          visible={sheet === 'batches'}
          title="Select batches"
          options={batchOptions}
          value={batches}
          onChange={setBatches}
          onClose={() => setSheet(null)}
        />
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

  top: { padding: 14, gap: 12 },
  search: {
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
  filters: { flexDirection: 'row', gap: 8 },
  filter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
  },
  filterActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  filterText: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.text },
  filterTextActive: { color: colors.primary },
  selectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  selectAll: { backgroundColor: colors.primarySoft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  selectAllText: { fontSize: 12.5, fontWeight: '800', color: colors.primary },
  count: { fontSize: 12.5, color: colors.textMuted, fontWeight: '600' },

  list: { paddingHorizontal: 8, paddingBottom: 16 },
  empty: { textAlign: 'center', padding: 30, color: colors.textMuted },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 14 },
  personOn: { backgroundColor: colors.primarySoft },
  personName: { fontSize: 15.5, fontWeight: '700', color: colors.text },
  personRole: { marginTop: 1, fontSize: 12.5, color: colors.textSecondary },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  footerCount: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  footerButton: { paddingHorizontal: 14 },
});

export default PeopleModal;
