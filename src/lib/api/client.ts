import { authStore } from '$lib/stores/auth';
import { get } from 'svelte/store';
import { goto } from '$app/navigation';
import type { ApiResponse } from '$lib/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export class ApiError extends Error {
	constructor(
		message: string,
		public status: number,
		public data?: any
	) {
		super(message);
		this.name = 'ApiError';
	}
}

async function handleResponse<T>(response: Response): Promise<T> {
	const contentType = response.headers.get('content-type');
	const isJson = contentType?.includes('application/json');

	if (!response.ok) {
		if (response.status === 401) {
			// Unauthorized - redirect to login
			authStore.logout();
			goto('/login');
			throw new ApiError('Unauthorized', 401);
		}

		const errorData = isJson ? await response.json() : { error: response.statusText };
		throw new ApiError(errorData.error || 'API request failed', response.status, errorData);
	}

	if (isJson) {
		return response.json();
	}

	return {} as T;
}

interface FetchOptions extends RequestInit {
	skipAuth?: boolean;
}

export async function apiFetch<T = any>(
	endpoint: string,
	options: FetchOptions = {}
): Promise<T> {
	const { skipAuth = false, ...fetchOptions } = options;

	const headers: HeadersInit = {
		'Content-Type': 'application/json',
		...fetchOptions.headers
	};

	// Add auth token if available and not skipped
	if (!skipAuth) {
		const { token } = get(authStore);
		if (token) {
			headers.Authorization = `Bearer ${token}`;
		}
	}

	try {
		const response = await fetch(`${API_BASE_URL}${endpoint}`, {
			...fetchOptions,
			headers
		});

		return handleResponse<T>(response);
	} catch (error) {
		if (error instanceof ApiError) {
			throw error;
		}
		// Network error or other fetch failure
		throw new ApiError('Network error', 0, error);
	}
}

// Convenience methods
export const api = {
	get: <T = any>(endpoint: string, options?: FetchOptions) =>
		apiFetch<T>(endpoint, { ...options, method: 'GET' }),

	post: <T = any>(endpoint: string, body?: any, options?: FetchOptions) =>
		apiFetch<T>(endpoint, {
			...options,
			method: 'POST',
			body: body ? JSON.stringify(body) : undefined
		}),

	put: <T = any>(endpoint: string, body?: any, options?: FetchOptions) =>
		apiFetch<T>(endpoint, {
			...options,
			method: 'PUT',
			body: body ? JSON.stringify(body) : undefined
		}),

	patch: <T = any>(endpoint: string, body?: any, options?: FetchOptions) =>
		apiFetch<T>(endpoint, {
			...options,
			method: 'PATCH',
			body: body ? JSON.stringify(body) : undefined
		}),

	delete: <T = any>(endpoint: string, options?: FetchOptions) =>
		apiFetch<T>(endpoint, { ...options, method: 'DELETE' })
};
