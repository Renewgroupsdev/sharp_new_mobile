import React from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { ScreenHeader, SelectSheet, StateView } from '../../../shared/components';
import { ChevronDownIcon, CloseIcon, FilterIcon, SearchIcon } from '../../../shared/icons/ActionIcons';
import { CertificateIcon } from '../../../shared/icons/MenuIcons';
import { useCertificateViewModel } from '../viewmodel/useCertificateViewModel';
import CertificateCard from './components/CertificateCard';
import CertificatePreview from './components/CertificatePreview';

const Filter = ({ label, active, onPress, icon }: { label: string; active: boolean; onPress: () => void; icon?: boolean }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.filter, active && styles.filterActive, pressed && styles.pressed]}
  >
    {icon ? <FilterIcon color={active ? colors.primary : colors.textSecondary} size={16} strokeWidth={2} /> : null}
    <Text style={[styles.filterText, active && styles.filterTextActive]} numberOfLines={1}>
      {label}
    </Text>
    <ChevronDownIcon color={active ? colors.primary : colors.textSecondary} size={16} />
  </Pressable>
);

const CertificateScreen = () => {
  const vm = useCertificateViewModel();
  const insets = useSafeAreaInsets();

  const header = (
    <View style={styles.headerBlock}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <CertificateIcon color={colors.onPrimary} size={26} strokeWidth={1.8} />
        </View>
        <Text style={styles.heroTitle}>Certificates</Text>
        <Text style={styles.heroSub}>Review, approve, download and cancel course certificates.</Text>
        <View style={styles.heroRow}>
          {[
            { label: 'Total', value: vm.stats.total },
            { label: 'Awaiting', value: vm.stats.pending },
            { label: 'Issued', value: vm.stats.issued },
            { label: 'Cancelled', value: vm.stats.cancelled },
          ].map(s => (
            <View key={s.label} style={styles.heroStat}>
              <Text style={styles.heroValue}>{s.value}</Text>
              <Text style={styles.heroLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.search}>
        <SearchIcon color={colors.textMuted} size={18} />
        <TextInput
          value={vm.search}
          onChangeText={vm.setSearch}
          placeholder="Search student, course or certificate ID"
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {vm.search ? (
          <Pressable onPress={() => vm.setSearch('')} hitSlop={8} accessibilityLabel="Clear search">
            <CloseIcon color={colors.textMuted} size={16} strokeWidth={2.2} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filterRow}>
        <Filter label={vm.courseLabel} active={vm.course !== 'all'} onPress={() => vm.openSheet('course')} />
        <Filter icon label={vm.statusLabel} active={vm.status !== 'all'} onPress={() => vm.openSheet('status')} />
      </View>

      <View style={styles.listHead}>
        <Text style={styles.listTitle}>Certificates</Text>
        <View style={styles.records}>
          <Text style={styles.recordsText}>
            {vm.certificates.length === vm.totalCount
              ? `${vm.totalCount} records`
              : `${vm.certificates.length} of ${vm.totalCount}`}
          </Text>
        </View>
        {vm.hasFilters ? (
          <Pressable onPress={vm.clearFilters} hitSlop={8} style={styles.clear}>
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  const empty = (
    <View style={styles.empty}>
      <View style={styles.emptyHalo}>
        <View style={styles.emptyCircle}>
          <CertificateIcon color={colors.onPrimary} size={28} />
        </View>
      </View>
      <Text style={styles.emptyTitle}>{vm.hasFilters ? 'No matching certificates' : 'No certificates yet'}</Text>
      <Text style={styles.emptyText}>
        {vm.hasFilters ? 'Try a different search or clear the filters.' : 'Certificates will appear here.'}
      </Text>
    </View>
  );

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Certificate Management" onBack={vm.onBack} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : (
        <FlatList
          data={vm.certificates}
          keyExtractor={c => c.id}
          renderItem={({ item }) => (
            <CertificateCard
              certificate={item}
              busy={vm.busyId === item.id}
              onPreview={vm.onPreview}
              onApprove={vm.onApprove}
              onReject={vm.onReject}
              onDelete={vm.onDelete}
              onDownload={vm.onDownload}
              onCancel={vm.onCancel}
            />
          )}
          ListHeaderComponent={header}
          ListEmptyComponent={empty}
          ItemSeparatorComponent={Separator}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={
            <RefreshControl
              refreshing={vm.refreshing}
              onRefresh={vm.onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}

      <SelectSheet
        visible={vm.sheet === 'status'}
        title="Select status"
        options={vm.statusOptions}
        value={vm.status}
        onChange={vm.setStatus}
        onClose={vm.closeSheet}
      />
      <SelectSheet
        visible={vm.sheet === 'course'}
        title="Select course"
        options={vm.courseOptions}
        value={vm.course}
        onChange={vm.setCourse}
        onClose={vm.closeSheet}
      />
      <CertificatePreview
        certificate={vm.preview}
        onClose={vm.closePreview}
        onApprove={vm.onApprove}
        onReject={vm.onReject}
        onDownload={vm.onDownload}
        onCancel={vm.onCancel}
      />
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.7 },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  separator: { height: 12 },
  headerBlock: { gap: 12, marginBottom: 14 },

  hero: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.28,
        shadowRadius: 16,
      },
      android: { elevation: 6 },
    }),
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.onPrimary },
  heroSub: { marginTop: 4, fontSize: 13, lineHeight: 18, color: 'rgba(255,255,255,0.8)' },
  heroRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  heroStat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  heroValue: { fontSize: 22, fontWeight: '800', color: colors.onPrimary },
  heroLabel: { marginTop: 2, fontSize: 11.5, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: colors.text, paddingVertical: 0 },
  filterRow: { flexDirection: 'row', gap: 10 },
  filter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  filterActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  filterText: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colors.text },
  filterTextActive: { color: colors.primary },

  listHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  records: { backgroundColor: colors.primarySoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  recordsText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  clear: { marginLeft: 'auto' },
  clearText: { fontSize: 13, fontWeight: '700', color: colors.primary },

  empty: { alignItems: 'center', paddingTop: 24, paddingHorizontal: 24 },
  emptyHalo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  emptyText: { marginTop: 6, fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});

export default CertificateScreen;
