import { usePermissions } from '../../../core/permissions';

/**
 * What the logged-in user may do in the Gallery (from their role's permissions).
 * Everyone who can open the Gallery can view. Add / rename needs gallery.edit,
 * deleting needs gallery.delete. The backend must still check these too.
 */
export const useGalleryAccess = () => {
  const granted = usePermissions();
  return {
    canEdit: granted.has('gallery.edit'),
    canDelete: granted.has('gallery.delete'),
  };
};

export type GalleryAccess = ReturnType<typeof useGalleryAccess>;
