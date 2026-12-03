import { useCallback, useEffect, useRef, useState } from 'react';

import { filterLabel, filterOptions } from '../../../core/api';
import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import { GalleryEvent } from '../model/gallery.types';
import { GalleryStore, useGalleryState } from '../model/galleryStore';
import { useGalleryActions } from './useGalleryActions';

export type FilterSheet = 'type' | 'event' | null;

const SEARCH_DEBOUNCE_MS = 350;

/**
 * Gallery list ViewModel: search + filters are sent to the API (the server filters),
 * the filter choices come from the server response.
 * Actions (preview, upload, rename, delete) come from useGalleryActions.
 */
export const useGalleryViewModel = () => {
  const { events, filters, loaded, loading, error } = useGalleryState();
  const actions = useGalleryActions();
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [eventId, setEventId] = useState('all');
  const [sheet, setSheet] = useState<FilterSheet>(null);

  // Load on open, then reload (debounced for search) whenever a filter changes
  const first = useRef(true);
  useEffect(() => {
    const run = () => GalleryStore.load({ search: search.trim(), type, event: eventId });
    if (first.current) {
      first.current = false;
      run();
      return undefined;
    }
    const timer = setTimeout(run, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search, type, eventId]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await GalleryStore.load();
    setRefreshing(false);
  }, []);

  const hasFilters = search.trim() !== '' || type !== 'all' || eventId !== 'all';
  const itemCount = events.reduce((sum, e) => sum + e.items.length, 0);

  const clearFilters = useCallback(() => {
    setSearch('');
    setType('all');
    setEventId('all');
  }, []);

  const onShowAll = useCallback((event: GalleryEvent) => {
    NavigationService.navigate(Routes.GalleryEvent, { eventId: event.id });
  }, []);

  return {
    actions,

    // list
    events,
    itemCount,
    isInitialLoading: !loaded && (loading || !error),
    errorMessage: !loaded && error ? error : null,
    refreshing,
    onRefresh,
    onRetry: () => GalleryStore.load(),
    onShowAll,

    // filters (options and labels come from the server)
    search,
    setSearch,
    type,
    setType,
    typeLabel: filterLabel(filters, 'type', type),
    typeOptions: filterOptions(filters, 'type'),
    eventId,
    setEventId,
    eventLabel: filterLabel(filters, 'event', eventId),
    eventOptions: filterOptions(filters, 'event'),
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters,
    clearFilters,

    onBack: NavigationService.goBack,
  };
};
