import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import { AppAlert } from '../../../shared/alert';
import { ChatStore } from '../../chat/model/chatStore';
import { GalleryStore } from '../../gallery/model/galleryStore';
import { NotificationStore } from '../../notifications/model/notificationStore';
import { AuthService } from './authService';

/** One logout flow for every screen: confirm, clear session, back to Login */
export const confirmLogout = () =>
  AppAlert.show('Log out?', 'You will need to log in again.', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Log out',
      style: 'destructive',
      onPress: () => {
        NotificationStore.reset();
        GalleryStore.reset();
        ChatStore.reset();
        AuthService.logout().finally(() => NavigationService.reset(Routes.Login));
      },
    },
  ]);
