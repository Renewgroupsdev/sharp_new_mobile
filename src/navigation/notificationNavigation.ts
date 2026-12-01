import { can } from '../core/permissions';
import type { Permission } from '../core/permissions';
import { NotificationTarget } from '../features/notifications/model/notification.types';
import { AppAlert } from '../shared/alert';
import { NavigationService } from './navigationRef';
import { Routes } from './routes';

/**
 * NOTIFICATION NAVIGATION: the one place that turns a notification's `target` into a screen.
 * Use it for in-app notification taps today, and for push-notification taps later
 * (call it with the target from the push payload).
 *
 *   openNotificationTarget({ screen: 'chatRoom', conversationId: 'c2' });
 *
 * Safe by design: only the screens listed here can be opened (an unknown value from the
 * server does nothing), and a screen the user has no permission for shows "No access"
 * instead of opening. The backend must still authorize the data itself.
 */

/** Permission needed to open a screen (none listed = any logged-in user) */
const REQUIRED: Partial<Record<NotificationTarget['screen'], Permission>> = {
  chat: 'chat.use',
  chatRoom: 'chat.use',
  pinned: 'chat.use',
  community: 'chat.manage',
  gallery: 'gallery.view',
  galleryEvent: 'gallery.view',
};

/** Opens the screen for a notification. Returns true when something was opened. */
export const openNotificationTarget = (target?: NotificationTarget | null): boolean => {
  if (!target) {
    return false;
  }

  const needed = REQUIRED[target.screen];
  if (needed && !can(needed)) {
    AppAlert.show('No access', "Your role can't open this. Ask an admin if you need access.");
    return false;
  }

  switch (target.screen) {
    case 'users':
      NavigationService.navigate(Routes.UserManagement);
      return true;
    case 'institutes':
      NavigationService.navigate(Routes.InstituteManagement);
      return true;
    case 'batches':
      NavigationService.navigate(Routes.BatchManagement);
      return true;
    case 'gallery':
      NavigationService.navigate(Routes.Gallery);
      return true;
    case 'galleryEvent':
      NavigationService.navigate(Routes.GalleryEvent, { eventId: target.eventId });
      return true;
    case 'chat':
      NavigationService.navigate(Routes.Chat);
      return true;
    case 'chatRoom':
      NavigationService.navigate(Routes.ChatRoom, {
        conversationId: target.conversationId,
        focusMessageId: target.messageId,
      });
      return true;
    case 'pinned':
      NavigationService.navigate(
        Routes.PinnedMessages,
        target.conversationId ? { conversationId: target.conversationId } : undefined,
      );
      return true;
    case 'community':
      NavigationService.navigate(Routes.CommunityGroups);
      return true;
    case 'notifications':
      NavigationService.navigate(Routes.Notifications);
      return true;
    case 'module':
      NavigationService.navigate(Routes.Module, { key: target.key });
      return true;
    default:
      // A screen name this version of the app does not know: ignore it
      return false;
  }
};
