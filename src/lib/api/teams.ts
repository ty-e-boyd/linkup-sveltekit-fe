import { api } from './client';
import type { Team, TeamWithMembers, User } from '$lib/types';

export const teamsApi = {
	getTeams: () => api.get<Team[]>('/teams'),
	getTeamDetails: (teamId: number) => api.get<TeamWithMembers>(`/teams/${teamId}`),
	createTeam: (name: string) => api.post<Team>('/teams', { name }),
	inviteMember: (teamId: number, email: string) =>
		api.post(`/teams/${teamId}/invite`, { email }),
	removeMember: (teamId: number, userId: number) =>
		api.delete(`/teams/${teamId}/members/${userId}`),
	joinTeam: (token: string) => api.post('/teams/join', { token }, { skipAuth: true }),

	// Helper to get team members from user's first team
	async getTeamMembers(): Promise<User[]> {
		const response = await api.get<{ teams: Team[] }>('/teams');
		if (response.teams.length === 0) return [];

		const teamDetails = await api.get<TeamWithMembers>(`/teams/${response.teams[0].id}`);
		return teamDetails.members || [];
	},

	async generateInviteLink(): Promise<string> {
		const response = await api.get<{ teams: Team[] }>('/teams');
		if (response.teams.length === 0) throw new Error('No team found');

		const invite = await api.post<{ token: string }>(`/teams/${response.teams[0].id}/invite-link`);
		return invite.token;
	}
};
