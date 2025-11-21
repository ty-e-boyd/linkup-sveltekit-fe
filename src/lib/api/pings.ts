import { api } from './client';
import type { Ping } from '$lib/types';

export const pingsApi = {
	// Send a ping to a single user
	sendPing: async (toUserId: number): Promise<Ping> => {
		const response = await api.post<{ ping: Ping }>('/pings', { to_user_ids: [toUserId] });
		return response.ping;
	},

	// Respond to a ping (confirmed or rejected)
	respondToPing: async (pingId: number, status: 'confirmed' | 'rejected', message?: string): Promise<Ping> => {
		const endpoint = status === 'confirmed' ? 'confirm' : 'reject';
		const body = message ? { response_message: message } : {};
		const response = await api.put<{ ping: Ping }>(`/pings/${pingId}/${endpoint}`, body);
		return response.ping;
	},

	// Get all pings (active and history)
	getMyPings: async (): Promise<Ping[]> => {
		const response = await api.get<{ pings: Ping[] }>('/pings/active');
		return response.pings;
	},

	// Clear Link Up status
	clearLinkUp: (pingId: number) => api.post(`/pings/${pingId}/clear-linkup`)
};
