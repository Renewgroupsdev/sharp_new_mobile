import { useCallback, useEffect, useMemo, useState } from 'react';

import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import { GalleryEvent, TYPE_OPTIONS, TypeFilter } from '../model/gallery.types';
import { GalleryStore, useGalleryState } from '../model/galleryStore';
import { useGalleryActions } from './useGalleryActions';

export type FilterSheet = 'type' | 'event' | null;

/**
 * Gallery list ViewModel: search + filters over the shared events.
 * Actions (preview, upload, rename, delete) come from useGalleryActions.
 */
export const useGalleryViewModel = () => {
  const { events, loaded, loading, error } = useGalleryState();
  const actions = useGalleryActions();
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [type, setType] = useState<TypeFilter>('all');
  const [eventId, setEventId] = useState('all');
  const [sheet, setSheet] = useState<FilterSheet>(null);

  useEffect(() => {
    GalleryStore.ensureLoaded();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await GalleryStore.load();
    setRefreshing(false);
  }, []);

  const hasFilters = search.trim() !== '' || type !== 'all' || eventId !== 'all';

  // ---- Filtered events (each with only the items that match) ----
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const result: GalleryEvent[] = [];
    events.forEach(e => {
      if (eventId !== 'all' && e.id !== eventId) {
        return;
      }
      const eventMatch =
        !q || [e.title, e.eventName, e.description].some(f => f.toLowerCase().includes(q));
      const items = e.items.filter(
        i =>
          (type === 'all' || i.type === type) &&
          (eventMatch || i.title.toLowerCase().includes(q) || i.fileName.toLowerCase().includes(q)),
      );
      // An event with no files at all still shows (so files can be added), unless filtering
      if (items.length > 0 || (!hasFilters && e.items.length === 0)) {
        result.push({ ...e, items });
      }
    });
    return result;
  }, [events, search, type, eventId, hasFilters]);

  const itemCount = useMemo(() => visible.reduce((sum, e) => sum + e.items.length, 0), [visible]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setType('all');
    setEventId('all');
  }, []);

  // The event id may point at an event that was deleted: fall back to "all"
  useEffect(() => {
    if (eventId !== 'all' && !events.some(e => e.id === eventId)) {
      setEventId('all');
    }
  }, [events, eventId]);

  const onShowAll = useCallback((event: GalleryEvent) => {
    NavigationService.navigate(Routes.GalleryEvent, { eventId: event.id });
  }, []);

  return {
    actions,

    // list
    events: visible,
    itemCount,
    isInitialLoading: !loaded && (loading || !error),
    errorMessage: !loaded && error ? error : null,
    refreshing,
    onRefresh,
    onRetry: GalleryStore.load,
    onShowAll,

    // filters
    search,
    setSearch,
    type,
    setType: (v: string) => setType(v as TypeFilter),
    typeLabel: type === 'all' ? 'All media' : TYPE_OPTIONS.find(o => o.value === type)?.label ?? 'Media',
    typeOptions: TYPE_OPTIONS,
    eventId,
    setEventId,
    eventLabel: eventId === 'all' ? 'All events' : events.find(e => e.id === eventId)?.title ?? 'Event',
    eventOptions: [{ value: 'all', label: 'All events' }, ...events.map(e => ({ value: e.id, label: e.title }))],
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters,
    clearFilters,

    onBack: NavigationService.goBack,
  };
};
