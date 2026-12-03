import { useSyncExternalStore } from 'react';

import { FilterDef, toApiError } from '../../../core/api';
import { GalleryQuery, GalleryService } from '../service/galleryService';
import { GalleryEvent, GalleryLimits } from './gallery.types';

interface State {
  /** The list, already filtered by the server for `query` */
  events: GalleryEvent[];
  /** Full events opened on the Event Gallery screen (by id) */
  details: Record<string, GalleryEvent>;
  /** Filters built by the server for this role: type, event */
  filters: FilterDef[];
  /** Screen capabilities from the server: upload, rename, delete */
  capabilities: Record<string, boolean>;
  /** Upload limits from the server (null until loaded) */
  limits: GalleryLimits | null;
  query: GalleryQuery;
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

const INITIAL: State = {
  events: [],
  details: {},
  filters: [],
  capabilities: {},
  limits: null,
  query: {},
  loaded: false,
  loading: false,
  error: null,
};

/**
 * Shared gallery cache: the Gallery list and the "all photos of an event" screen read the
 * same data, so an upload / rename / delete on one shows on the other immediately.
 * Everything loads from, and is written to, the API.
 */
let state: State = INITIAL;
const listeners = new Set<() => void>();
let requestId = 0;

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
  /** Loads the list with the current query. Pass a query to change it first. */
  async load(query?: GalleryQuery) {
    if (query) {
      state = { ...state, query };
    }
    const id = ++requestId;
    setState({ loading: true, error: null });
    try {
      const res = await GalleryService.list(undefined, state.query);
      if (id !== requestId) {
        return;
      }
      setState({
        events: res.events,
        filters: res.filters,
        capabilities: res.capabilities,
        limits: res.limits ?? state.limits,
        loaded: true,
        loading: false,
      });
    } catch (e) {
      if (id === requestId) {
        setState({ loading: false, error: toApiError(e).message });
      }
    }
  },

  /** Load once (first screen that needs it) */
  ensureLoaded() {
    if (!state.loaded && !state.loading) {
      GalleryStore.load();
    }
  },

  /** Opens one event (all its items) for the Event Gallery screen */
  async loadEvent(eventId: string) {
    try {
      const res = await GalleryService.get(eventId);
      setState({
        details: { ...state.details, [eventId]: res.event },
        capabilities: { ...state.capabilities, ...res.capabilities },
        limits: res.limits ?? state.limits,
      });
      return null;
    } catch (e) {
      return toApiError(e);
    }
  },

  /** Replace the event everywhere it is cached, or add it to the list when new */
  upsertEvent(event: GalleryEvent) {
    const exists = state.events.some(e => e.id === event.id);
    setState({
      events: exists ? state.events.map(e => (e.id === event.id ? event : e)) : [event, ...state.events],
      details: { ...state.details, [event.id]: event },
    });
  },

  removeEvent(id: string) {
    const details = { ...state.details };
    delete details[id];
    setState({ events: state.events.filter(e => e.id !== id), details });
  },

  /** On logout */
  reset() {
    requestId++;
    setState({ ...INITIAL });
  },
};

/** Event by id from the freshest cache (opened detail first, then the list) */
export const findCachedEvent = (s: State, id: string) => s.details[id] ?? s.events.find(e => e.id === id);

export const useGalleryState =() => useSyncExternalStore(subscribe, getGalleryState);
