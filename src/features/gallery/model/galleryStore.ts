import { useSyncExternalStore } from 'react';

import { toApiError } from '../../../core/api';
import { GalleryService } from '../service/galleryService';
import { GalleryEvent } from './gallery.types';

interface State {
  events: GalleryEvent[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

/**
 * Shared gallery data: the Gallery list and the "all photos of an event" screen read the
 * same events, so an upload / rename / delete on one shows on the other immediately.
 */
let state: State = { events: [], loaded: false, loading: false, error: null };
const listeners = new Set<() => void>();

const setState = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach(l => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const getGalleryState = () => state;

export const GalleryStore = {
  async load() {
    if (state.loading) {
      return;
    }
    setState({ loading: true, error: null });
    try {
      const events = await GalleryService.list();
      setState({ events, loaded: true, loading: false });
    } catch (e) {
      setState({ loading: false, error: toApiError(e).message });
    }
  },

  /** Load once (first screen that needs it) */
  ensureLoaded() {
    if (!state.loaded && !state.loading) {
      GalleryStore.load();
    }
  },

  /** Add the event, or replace it when it already exists */
  upsertEvent(event: GalleryEvent) {
    const exists = state.events.some(e => e.id === event.id);
    setState({
      events: exists ? state.events.map(e => (e.id === event.id ? event : e)) : [event, ...state.events],
    });
  },

  removeEvent(id: string) {
    setState({ events: state.events.filter(e => e.id !== id) });
  },

  /** On logout */
  reset() {
    setState({ events: [], loaded: false, loading: false, error: null });
  },
};

export const useGalleryState = () => useSyncExternalStore(subscribe, getGalleryState);
