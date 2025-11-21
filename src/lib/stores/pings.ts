import { writable, derived, get } from 'svelte/store';
import { currentUser } from './auth';
import type { Ping } from '$lib/types';

function createPingStore() {
	const { subscribe, set, update } = writable<Ping[]>([]);

	return {
		subscribe,
		set: (pings: Ping[]) => {
			set(pings);
		},
		addPing: (ping: Ping) => {
			update((pings) => [ping, ...pings]);
		},
		updatePing: (pingId: number, updates: Partial<Ping> | Ping) => {
			update((pings) => pings.map((p) => (p.id === pingId ? { ...p, ...updates } : p)));
		},
		removePing: (pingId: number) => {
			update((pings) => pings.filter((p) => p.id !== pingId));
		},
		clear: () => {
			set([]);
		}
	};
}

export const pings = createPingStore();

// Derived stores
export const activePings = derived(pings, ($pings) => $pings.filter((p) => p.status === 'pending'));

export const sentPings = derived([pings, currentUser], ([$pings, $currentUser]) => {
	if (!$currentUser) return [];
	return $pings.filter((p) => p.status === 'pending' && p.from_user_id === $currentUser.id);
});

export const receivedPings = derived([pings, currentUser], ([$pings, $currentUser]) => {
	if (!$currentUser) return [];
	return $pings.filter((p) => p.status === 'pending' && p.to_user_id === $currentUser.id);
});

export const pingHistory = derived(pings, ($pings) =>
	$pings.filter((p) => p.status !== 'pending')
);
