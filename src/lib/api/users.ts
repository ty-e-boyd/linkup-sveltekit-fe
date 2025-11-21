import { api } from './client';
import type { User, UserStatus, NotificationSettings } from '$lib/types';

interface StatusResponse {
	status: UserStatus;
	status_message: string | null;
	status_until: string | null;
}

interface UpdateStatusResponse {
	message: string;
	status: StatusResponse;
}

export const usersApi = {
	getStatus: () => api.get('/users/me/status'),
	updateStatus: (status: UserStatus, message?: string, until?: string) =>
		api.put<UpdateStatusResponse>('/users/me/status', {
			status,
			status_message: message,
			status_until: until
		}),
	getNotificationSettings: () => api.get<NotificationSettings>('/users/me/notification-settings'),
	updateNotificationSettings: (settings: Partial<NotificationSettings>) =>
		api.put<NotificationSettings>('/users/me/notification-settings', settings),
	subscribeWebPush: (subscription: PushSubscription) =>
		api.post('/users/me/web-push/subscribe', { subscription }),
	unsubscribeWebPush: (endpoint: string) =>
		api.delete('/users/me/web-push/unsubscribe', {
			body: JSON.stringify({ endpoint })
		})
};
