import { useCallback, useState } from 'react';

import { toApiError } from '../../../core/api';
import { AppAlert } from '../../../shared/alert';
import { GalleryEvent, GalleryItem } from '../model/gallery.types';
import { findCachedEvent, getGalleryState, GalleryStore } from '../model/galleryStore';
import { useGalleryAccess } from '../model/useGalleryAccess';
import { GalleryService } from '../service/galleryService';

export interface ViewerState {
  eventId: string;
  index: number;
}
export interface ItemKey {
  eventId: string;
  itemId: string;
}
/** null = upload into a new event, otherwise into this event */
export type UploadState = { eventId: string | null } | null;

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/**
 * Everything the user can DO in the gallery (preview, rename, delete, upload), shared by the
 * Gallery list and the event screen. Checks the role's permissions: without gallery.edit /
 * gallery.delete the action does nothing (the buttons are hidden as well).
 */
export const useGalleryActions = () => {
  const access = useGalleryAccess();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewer, setViewer] = useState<ViewerState | null>(null);
  const [editing, setEditing] = useState<ItemKey | null>(null);
  const [upload, setUpload] = useState<UploadState>(null);

  const { canEdit, canRename, canDelete } = access;

  const openViewer = useCallback(
    (eventId: string, index: number) => setViewer({ eventId, index }),
    [],
  );

  const openEdit = useCallback(
    (eventId: string, itemId: string) => {
      if (!canRename) {
        return;
      }
      setViewer(null);
      setEditing({ eventId, itemId });
    },
    [canRename],
  );

  const saveTitle = useCallback(
    async (title: string) => {
      if (!editing || !canRename) {
        return;
      }
      const { eventId, itemId } = editing;
      setEditing(null);
      setBusyId(itemId);
      try {
        GalleryStore.upsertEvent((await GalleryService.renameItem(eventId, itemId, title)).event);
      } catch (e) {
        showError('Could not rename', e);
      } finally {
        setBusyId(null);
      }
    },
    [editing, canRename],
  );

  const deleteItem = useCallback(
    (event: GalleryEvent, item: GalleryItem) => {
      if (!canDelete) {
        return;
      }
      setViewer(null);
      AppAlert.confirm({
        title: item.type === 'video' ? 'Delete video?' : 'Delete photo?',
        message: `${item.title} will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: async () => {
          setBusyId(item.id);
          try {
            const res = await GalleryService.removeItem(event.id, item.id);
            GalleryStore.upsertEvent(res.event);
            AppAlert.show('Deleted', res.message, undefined, { tone: 'success' });
          } catch (e) {
            showError('Could not delete', e);
          } finally {
            setBusyId(null);
          }
        },
      });
    },
    [canDelete],
  );

  const deleteEvent = useCallback(
    (event: GalleryEvent, onDeleted?: () => void) => {
      if (!canDelete) {
        return;
      }
      AppAlert.confirm({
        title: 'Delete event?',
        message: `${event.title} and its ${event.items.length} file${
          event.items.length === 1 ? '' : 's'
        } will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: async () => {
          setBusyId(event.id);
          try {
            const message = await GalleryService.removeEvent(event.id);
            GalleryStore.removeEvent(event.id);
            onDeleted?.();
            AppAlert.show('Deleted', message, undefined, { tone: 'success' });
          } catch (e) {
            showError('Could not delete', e);
          } finally {
            setBusyId(null);
          }
        },
      });
    },
    [canDelete],
  );

  const openUpload = useCallback(
    (eventId: string | null) => {
      if (canEdit) {
        setUpload({ eventId });
      }
    },
    [canEdit],
  );

  const onUploaded = useCallback((saved: GalleryEvent, message: string) => {
    GalleryStore.upsertEvent(saved);
    setUpload(null);
    AppAlert.show(
      'Upload complete',
      message,
      undefined,
      { tone: 'success' },
    );
  }, []);

  return {
    access,
    busyId,
    viewer,
    editing,
    upload,
    openViewer,
    closeViewer: () => setViewer(null),
    openEdit,
    closeEdit: () => setEditing(null),
    saveTitle,
    deleteItem,
    deleteEvent,
    openUpload,
    closeUpload: () => setUpload(null),
    onUploaded,
    /** Current events (read at call time, for confirm texts and look-ups) */
    findEvent: (id: string) => findCachedEvent(getGalleryState(), id),
  };
};

export type GalleryActions = ReturnType<typeof useGalleryActions>;
