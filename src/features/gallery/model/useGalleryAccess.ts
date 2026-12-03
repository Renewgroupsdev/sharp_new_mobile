import { usePermissions } from '../../../core/permissions';
import { useGalleryState } from './galleryStore';

/**
 * What the logged-in user may do in the Gallery. The server `capabilities` (upload, rename,
 * delete) win; until they arrive the role's permissions are used (gallery.edit / gallery.delete).
 * The server re-checks every call.
 */
export const useGalleryAccess = () => {
  const granted = usePermissions();
  const { capabilities, loaded } = useGalleryState();
  const fromServer = (key: string, fallback: boolean) => (loaded && key in capabilities ? capabilities[key] : fallback);
  const edit = granted.has('gallery.edit');
  return {
    /** Add files */
    canEdit: fromServer('upload', edit),
    canRename: fromServer('rename', edit),
    canDelete: fromServer('delete', granted.has('gallery.delete')),
  };
};

export type GalleryAccess = ReturnType<typeof useGalleryAccess>;
