import { useCallback, useEffect, useState } from 'react';

import { NavigationService } from '../../../navigation/navigationRef';
import { findCachedEvent, GalleryStore, useGalleryState } from '../model/galleryStore';
import { useGalleryActions } from './useGalleryActions';

/** "All photos and videos of one event" screen: loads the full event from the API */
export const useEventGalleryViewModel = (eventId: string) => {
  const cache = useGalleryState();
  const actions = useGalleryActions();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const event = findCachedEvent(cache, eventId) ?? null;

  const fetchEvent = useCallback(async () => {
    const err = await GalleryStore.loadEvent(eventId);
    if (err) {
      if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message);
      }
    } else {
      setError(null);
      setNotFound(false);
    }
    setLoading(false);
  }, [eventId]);

  useEffect(() => {
    // Upload limits / capabilities of the list may be missing when opened from a notification
    GalleryStore.ensureLoaded();
    fetchEvent();
  }, [fetchEvent]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchEvent();
    setRefreshing(false);
  }, [fetchEvent]);

  const onRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchEvent();
  }, [fetchEvent]);

  return {
    actions,
    event,
    isInitialLoading: !event && loading,
    errorMessage: !event && error ? error : null,
    // The server said 404, or the event was deleted while open
    notFound: !event && (notFound || !loading),
    refreshing,
    onRefresh,
    onRetry,
    onBack: NavigationService.goBack,
  };
};
