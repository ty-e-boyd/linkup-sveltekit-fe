import { writable, derived } from 'svelte/store';
import type { User } from '$lib/types';
import { browser } from '$app/environment';

interface AuthState {
	currentUser: User | null;
	token: string | null;
	loading: boolean;
}

function createAuthStore() {
	// Initialize from localStorage if in browser
	const initialState: AuthState = {
		currentUser: null,
		token: browser ? localStorage.getItem('auth_token') : null,
		loading: false
	};

	const { subscribe, set, update } = writable<AuthState>(initialState);

	return {
		subscribe,
		setUser: (user: User, token: string) => {
			if (browser) {
				localStorage.setItem('auth_token', token);
			}
			update((state) => ({
				...state,
				currentUser: user,
				token,
				loading: false
			}));
		},
		updateUser: (user: Partial<User>) => {
			update((state) => ({
				...state,
				currentUser: state.currentUser ? { ...state.currentUser, ...user } : null
			}));
		},
		logout: () => {
			if (browser) {
				localStorage.removeItem('auth_token');
			}
			set({
				currentUser: null,
				token: null,
				loading: false
			});
		},
		setLoading: (loading: boolean) => {
			update((state) => ({ ...state, loading }));
		}
	};
}

export const authStore = createAuthStore();

// Derived stores for convenience
export const currentUser = derived(authStore, ($auth) => $auth.currentUser);
export const authToken = derived(authStore, ($auth) => $auth.token);
export const isAuthenticated = derived(authStore, ($auth) => !!$auth.currentUser && !!$auth.token);
export const isEmailVerified = derived(
	authStore,
	($auth) => $auth.currentUser?.email_verified ?? false
);
export const isPhoneVerified = derived(
	authStore,
	($auth) => $auth.currentUser?.phone_verified ?? false
);
export const authLoading = derived(authStore, ($auth) => $auth.loading);
