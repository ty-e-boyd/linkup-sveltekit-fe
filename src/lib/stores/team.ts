import { writable } from 'svelte/store';
import type { User } from '$lib/types';

function createTeamMembersStore() {
	const { subscribe, set, update } = writable<User[]>([]);

	return {
		subscribe,
		set: (members: User[]) => {
			set(members);
		},
		updateMemberStatus: (userId: number, status: User['current_status'], statusMessage?: string) => {
			update((members) =>
				members.map((member) =>
					member.id === userId
						? { ...member, current_status: status, status_message: statusMessage }
						: member
				)
			);
		},
		removeMember: (userId: number) => {
			update((members) => members.filter((member) => member.id !== userId));
		},
		clear: () => {
			set([]);
		}
	};
}

export const teamMembers = createTeamMembersStore();
