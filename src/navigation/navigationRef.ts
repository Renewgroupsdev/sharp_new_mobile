import {
  createNavigationContainerRef,
  CommonActions,
  StackActions,
} from '@react-navigation/native';
import { RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/**
 * Navigate from anywhere (ViewModels, services, API interceptors)
 * without needing the navigation prop.
 */
export const NavigationService = {
  navigate<T extends keyof RootStackParamList>(screen: T, params?: RootStackParamList[T]) {
    if (navigationRef.isReady()) {
      (navigationRef.navigate as (...a: unknown[]) => void)(screen, params);
    }
  },

  goBack() {
    if (navigationRef.isReady() && navigationRef.canGoBack()) {
      navigationRef.goBack();
    }
  },

  replace<T extends keyof RootStackParamList>(screen: T, params?: RootStackParamList[T]) {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(StackActions.replace(screen, params));
    }
  },

  /** Clears history, e.g. after login / logout */
  reset<T extends keyof RootStackParamList>(screen: T, params?: RootStackParamList[T]) {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(CommonActions.reset({ index: 0, routes: [{ name: screen, params }] }));
    }
  },
};
