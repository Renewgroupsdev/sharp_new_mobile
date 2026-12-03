import { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Routes } from './routes';

/** Tabs are dynamic: any tab key, optional params */
export type MainTabParamList = Record<string, Record<string, unknown> | undefined>;

/** Params for every root stack screen. undefined = no params. */
export type RootStackParamList = {
  [Routes.Splash]: undefined;
  [Routes.Login]: undefined;
  [Routes.MainTabs]: NavigatorScreenParams<MainTabParamList> | undefined;
  [Routes.Module]: { key: string };
  [Routes.Notifications]: undefined;
  [Routes.UserManagement]: undefined;
  [Routes.UserProfile]: { userId: string };
  [Routes.InstituteManagement]: undefined;
  [Routes.BatchManagement]: undefined;
  [Routes.Attendance]: undefined;
  [Routes.Certificates]: undefined;
  [Routes.CourseManagement]: undefined;
  [Routes.Assignments]: undefined;
  [Routes.Assessments]: undefined;
  [Routes.Quizzes]: undefined;
  [Routes.Submissions]: undefined;
  [Routes.Gallery]: undefined;
  [Routes.GalleryEvent]: { eventId: string };
  [Routes.Chat]: undefined;
  /** focusMessageId: scroll to that message and highlight it when the chat opens */
  [Routes.ChatRoom]: { conversationId: string; focusMessageId?: string };
  [Routes.PinnedMessages]: { conversationId?: string } | undefined;
  [Routes.CommunityGroups]: undefined;
};

/** Stack screen props: ({ navigation }: ScreenProps<'Splash'>) */
export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

/** Tab screen props (a tab screen can also open stack screens) */
export type TabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, string>,
  NativeStackScreenProps<RootStackParamList>
>;

// Makes plain useNavigation() typed everywhere in the app
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
