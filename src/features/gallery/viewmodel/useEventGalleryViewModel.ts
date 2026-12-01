import { useCallback, useEffect, useState } from 'react';

import { NavigationService } from '../../../navigation/navigationRef';
import { GalleryStore, useGalleryState } from '../model/galleryStore';
import { useGalleryActions } from './useGalleryActions';

/** "All photos and videos of one event" screen */
export const useEventGalleryViewModel = (eventId: string) => {
  const { events, loaded, loading, error } = useGalleryState();
  const actions = useGalleryActions();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    GalleryStore.ensureLoaded();
  }, []);

  const event = events.find(e => e.id === eventId) ?? null;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await GalleryStore.load();
    setRefreshing(false);
  }, []);

  return {
    actions,
    event,
    isInitialLoading: !loaded && (loading || !error),
    errorMessage: !loaded && error ? error : null,
    // Loaded, but this event is gone (deleted elsewhere)
    notFound: loaded && !event,
    refreshing,
    onRefresh,
    onRetry: GalleryStore.load,
    onBack: NavigationService.goBack,
  };
};
