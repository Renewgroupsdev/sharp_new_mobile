import React from 'react';

import { findCachedEvent, useGalleryState } from '../../model/galleryStore';
import { GalleryActions } from '../../viewmodel/useGalleryActions';
import EditTitleSheet from './EditTitleSheet';
import MediaViewer from './MediaViewer';
import UploadModal from './UploadModal';

/**
 * The preview, rename sheet and upload form. Both Gallery screens render this with the
 * same actions, so they behave identically. Edit / delete buttons only appear for users
 * whose role allows them.
 */
const GalleryOverlays = ({ actions }: { actions: GalleryActions }) => {
  const cache = useGalleryState();
  const { access, viewer, editing, upload } = actions;

  const viewerEvent = viewer ? findCachedEvent(cache, viewer.eventId) : undefined;
  const editEvent = editing ? findCachedEvent(cache, editing.eventId) : undefined;
  const editItem = editEvent?.items.find(i => i.id === editing?.itemId);
  const uploadEvent = upload?.eventId ? findCachedEvent(cache, upload.eventId) ?? null : null;

  return (
    <>
      {viewer && viewerEvent && viewerEvent.items.length > 0 ? (
        <MediaViewer
          // Fresh state per opened event / position
          key={`${viewer.eventId}-${viewer.index}`}
          event={viewerEvent}
          startIndex={viewer.index}
          onClose={actions.closeViewer}
          onEdit={access.canRename ? item => actions.openEdit(viewerEvent.id, item.id) : undefined}
          onDelete={access.canDelete ? item => actions.deleteItem(viewerEvent, item) : undefined}
        />
      ) : null}

      <EditTitleSheet
        editing={editEvent && editItem ? { event: editEvent, item: editItem } : null}
        onClose={actions.closeEdit}
        onSave={actions.saveTitle}
      />

      {upload ? (
        <UploadModal event={uploadEvent} onClose={actions.closeUpload} onUploaded={actions.onUploaded} />
      ) : null}
    </>
  );
};

export default GalleryOverlays;
