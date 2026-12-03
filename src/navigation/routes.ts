/**
 * Root stack screen names.
 * Bottom tab names are dynamic: they come from the role's nav config
 * (navigation/dynamic/navConfigPresets.ts).
 */
export const Routes = {
  Splash: 'Splash',
  Login: 'Login',
  MainTabs: 'MainTabs',
  /** Admin side-menu module page (params: { key }) */
  Module: 'Module',
  Notifications: 'Notifications',
  UserManagement: 'UserManagement',
  /** One user's profile (params: { userId }) */
  UserProfile: 'UserProfile',
  InstituteManagement: 'InstituteManagement',
  BatchManagement: 'BatchManagement',
  Attendance: 'Attendance',
  Certificates: 'Certificates',
  CourseManagement: 'CourseManagement',
  Assignments: 'Assignments',
  Assessments: 'Assessments',
  Quizzes: 'Quizzes',
  Submissions: 'Submissions',
  Gallery: 'Gallery',
  /** All photos / videos of one event (params: { eventId }) */
  GalleryEvent: 'GalleryEvent',
  Chat: 'Chat',
  /** One conversation (params: { conversationId }) */
  ChatRoom: 'ChatRoom',
  /** Pinned messages: one chat (params: { conversationId }) or all chats (no params) */
  PinnedMessages: 'PinnedMessages',
  /** Admin screen to manage chat groups and announcement groups */
  CommunityGroups: 'CommunityGroups',
} as const;

export type RouteName = (typeof Routes)[keyof typeof Routes];
