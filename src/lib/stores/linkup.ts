import { writable } from 'svelte/store';

export interface LinkUpStatus {
	partnerId: number;
	expiresAt: Date;
}

function createLinkUpStore() {
	const { subscribe, set, update } = writable<LinkUpStatus | null>(null);

	return {
		subscribe,
		setLinkUp: (partnerId: number, expiresAt: Date) => {
			set({ partnerId, expiresAt });
		},
		clear: () => {
			set(null);
		}
	};
}

export const linkUpStatus = createLinkUpStore();
