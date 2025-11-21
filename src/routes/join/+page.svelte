<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { isAuthenticated } from '$lib/stores/auth';
	import { teamsApi } from '$lib/api/teams';

	let loading = true;
	let error = '';

	onMount(async () => {
		const token = $page.url.searchParams.get('token');

		if (!token) {
			error = 'Invalid team invitation link';
			loading = false;
			return;
		}

		// Check if user is logged in
		if (!$isAuthenticated) {
			// Save token and redirect to signup
			if (typeof window !== 'undefined') {
				localStorage.setItem('pending_team_token', token);
			}
			goto(`/signup?team_token=${token}`);
			return;
		}

		// User is logged in, join team
		try {
			await teamsApi.joinTeam(token);
			goto('/dashboard');
		} catch (err: any) {
			error = err.message || 'Failed to join team. The invitation may have expired.';
		} finally {
			loading = false;
		}
	});
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
	<div class="max-w-md w-full">
		<div class="card text-center">
			{#if loading}
				<div class="text-5xl mb-4">⏳</div>
				<h2 class="text-2xl font-bold mb-4">Joining Team...</h2>
				<p class="text-gray-600">Please wait a moment</p>
			{:else if error}
				<div class="text-5xl mb-4">❌</div>
				<h2 class="text-2xl font-bold mb-4">Failed to Join Team</h2>
				<p class="text-red-600 mb-6">{error}</p>
				<button class="btn btn-primary w-full" on:click={() => goto('/dashboard')}>
					Go to Dashboard
				</button>
			{/if}
		</div>
	</div>
</div>
