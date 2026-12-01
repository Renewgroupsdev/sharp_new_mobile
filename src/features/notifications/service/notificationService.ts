import { ApiError } from '../../../core/api';
import { AppNotification } from '../model/notification.types';

/**
 * true  = sample data (no notifications API yet)
 * false = real API: add ENDPOINTS.NOTIFICATIONS and map the response to AppNotification[]
 */
const USE_MOCK = true;

const minutesAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();

const mockList = (): AppNotification[] => [
  {
    id: 'n8',
    kind: 'chat',
    title: 'New message in Mentor group',
    message: 'Dinesh: Weekly mentor sync is at 4 PM.',
    createdAt: minutesAgo(2),
    read: false,
    // Opens that chat and scrolls to the message (c2 / its pinned message are sample data)
    target: { screen: 'chatRoom', conversationId: 'c2' },
  },
  {
    id: 'n9',
    kind: 'gallery',
    title: 'Photos added to Skills Fair',
    message: '7 photos and videos were uploaded to the Skills Fair gallery.',
    createdAt: minutesAgo(30),
    read: false,
    target: { screen: 'gallery' },
  },
  {
    id: 'n1',
    kind: 'user',
    target: { screen: 'users' },
    title: 'New user registered',
    message: 'Priya K joined the Chennai institute and is waiting for approval.',
    createdAt: minutesAgo(5),
    read: false,
  },
  {
    id: 'n2',
    kind: 'attendance',
    target: { screen: 'module', key: 'attendance' },
    title: 'Attendance report ready',
    message: "Today's attendance summary for all institutes is available.",
    createdAt: minutesAgo(48),
    read: false,
  },
  {
    id: 'n3',
    kind: 'certificate',
    target: { screen: 'module', key: 'certificates' },
    title: '12 certificates issued',
    message: 'Batch B-24 certificates were generated for Advanced Hair Care.',
    createdAt: minutesAgo(190),
    read: false,
  },
  {
    id: 'n4',
    kind: 'course',
    target: { screen: 'module', key: 'courses' },
    title: 'Course updated',
    message: 'Skin Care Fundamentals has 2 new lessons.',
    createdAt: minutesAgo(60 * 26),
    read: true,
  },
  {
    id: 'n5',
    kind: 'security',
    title: 'Role permissions changed',
    message: 'Branch Manager role can now view attendance logs.',
    createdAt: minutesAgo(60 * 30),
    read: true,
  },
  {
    id: 'n6',
    kind: 'community',
    target: { screen: 'community' },
    title: 'New community post',
    message: 'Arun M shared "Tips for first-week trainees" in Sharp Community.',
    createdAt: minutesAgo(60 * 72),
    read: true,
  },
  {
    id: 'n7',
    kind: 'system',
    title: 'Scheduled maintenance',
    message: 'Sharp will be unavailable on Sunday, 2:00–3:00 AM.',
    createdAt: minutesAgo(60 * 24 * 5),
    read: true,
  },
];

export const NotificationService = {
  async list(signal?: AbortSignal): Promise<AppNotification[]> {
    if (USE_MOCK) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => resolve(mockList()), 500);
        signal?.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new ApiError('cancelled', 'Request cancelled.'));
        });
      });
    }
    throw new ApiError('unknown', 'Notifications API is not configured yet.');
  },
};
