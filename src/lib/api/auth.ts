import { api } from './client';
import type { User, LoginRequest, RegisterRequest, AuthResponse } from '$lib/types';

export const authApi = {
	register: (data: RegisterRequest) =>
		api.post<AuthResponse>('/auth/register', data, { skipAuth: true }),
	login: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data, { skipAuth: true }),
	verifyEmail: (token: string) =>
		api.get<AuthResponse>(`/auth/verify-email?token=${token}`, { skipAuth: true }),
	verifyPhone: (code: string) => api.post<AuthResponse>('/auth/verify-phone', { code }),
	resendEmail: (email: string) =>
		api.post('/auth/resend-email', { email }, { skipAuth: true }),
	resendSMS: () => api.post('/auth/resend-sms'),
	logout: () => api.post('/auth/logout'),
	getMe: async (): Promise<User> => {
		const response = await api.get<{ user: User }>('/auth/me');
		return response.user;
	}
};
