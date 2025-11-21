<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { currentUser, authStore } from '$lib/stores/auth';
	import { teamMembers } from '$lib/stores/team';
	import { pings, activePings, sentPings, receivedPings } from '$lib/stores/pings';
	import { linkUpStatus } from '$lib/stores/linkup';
	import { toasts } from '$lib/stores/toast';
	import { ws } from '$lib/websocket/connection';
	import { wsConnected } from '$lib/stores/websocket';
	import { teamsApi } from '$lib/api/teams';
	import { pingsApi } from '$lib/api/pings';
	import { usersApi } from '$lib/api/users';
	import type { User, Ping } from '$lib/types';

	import StatusSelector from '$lib/components/StatusSelector.svelte';
	import TeamMemberCard from '$lib/components/TeamMemberCard.svelte';
	import ActivePingItem from '$lib/components/ActivePingItem.svelte';
	import PingRequestModal from '$lib/components/PingRequestModal.svelte';
	import ToastContainer from '$lib/components/ToastContainer.svelte';
	import UserSettingsModal from '$lib/components/UserSettingsModal.svelte';

	let loading = true;
	let sendingPingTo: number | null = null;
	let showDenyModal = false;
	let denyingPing: Ping | null = null;
	let denyingUser: User | null = null;
	let showSettingsModal = false;

	onMount(async () => {
		ws.connect();
		await loadDashboardData();
		loading = false;
	});

	onDestroy(() => {
		ws.disconnect();
	});

	async function loadDashboardData() {
		try {
			const [members, allPings] = await Promise.all([
				teamsApi.getTeamMembers(),
				pingsApi.getMyPings()
			]);

			teamMembers.set(members);
			pings.set(allPings);

			// Check if user is in Link Up
			const activeLinkUp = allPings.find(
				(p) =>
					p.status === 'confirmed' &&
					(p.from_user_id === $currentUser?.id || p.to_user_id === $currentUser?.id)
			);

			if (activeLinkUp) {
				const partnerId =
					activeLinkUp.from_user_id === $currentUser?.id
						? activeLinkUp.to_user_id
						: activeLinkUp.from_user_id;
				const expiresAt = new Date(new Date(activeLinkUp.created_at).getTime() + 15 * 60000);
				linkUpStatus.setLinkUp(partnerId, expiresAt);
			}
		} catch (err) {
			toasts.add('Failed to load dashboard data', 'error');
			console.error('Failed to load dashboard:', err);
		}
	}

	async function handlePing(userId: number) {
		if (sendingPingTo) return;

		sendingPingTo = userId;
		try {
			const ping = await pingsApi.sendPing(userId);
			pings.addPing(ping);
			toasts.add('Ping sent!', 'success');
		} catch (err: any) {
			toasts.add(err.message || 'Failed to send ping', 'error');
		} finally {
			sendingPingTo = null;
		}
	}

	async function handleAccept(pingId: number) {
		try {
			const updatedPing = await pingsApi.respondToPing(pingId, 'confirmed');
			pings.updatePing(pingId, updatedPing);

			// Set Link Up status
			const ping = $pings.find((p) => p.id === pingId);
			if (ping) {
				const partnerId = ping.from_user_id;
				const expiresAt = new Date(Date.now() + 15 * 60000);
				linkUpStatus.setLinkUp(partnerId, expiresAt);

				// Note: Other outgoing pings will be auto-cancelled by the backend

				toasts.add('Link Up! 🤝', 'success');
			}
		} catch (err: any) {
			toasts.add(err.message || 'Failed to accept ping', 'error');
		}
	}

	function handleDenyClick(pingId: number) {
		const ping = $pings.find((p) => p.id === pingId);
		if (!ping) return;

		const otherUserId = ping.from_user_id;
		const otherUser = $teamMembers.find((m) => m.id === otherUserId);

		if (!otherUser) return;

		denyingPing = ping;
		denyingUser = otherUser;
		showDenyModal = true;
	}

	async function handleDeny(event: CustomEvent<{ message: string }>) {
		if (!denyingPing) return;

		try {
			const updatedPing = await pingsApi.respondToPing(
				denyingPing.id,
				'rejected',
				event.detail.message
			);
			pings.updatePing(denyingPing.id, updatedPing);
			toasts.add('Ping denied', 'info');
		} catch (err: any) {
			toasts.add(err.message || 'Failed to deny ping', 'error');
		} finally {
			showDenyModal = false;
			denyingPing = null;
			denyingUser = null;
		}
	}

	async function handleLinkUpDone() {
		if (!$linkUpStatus) return;

		try {
			// Update status back to available
			await usersApi.updateStatus('available', '');
			linkUpStatus.clear();
			toasts.add('Link Up complete!', 'success');
		} catch (err: any) {
			toasts.add(err.message || 'Failed to end Link Up', 'error');
		}
	}

	function handleLogout() {
		authStore.logout();
		ws.disconnect();
		goto('/login');
	}

	function getTeamMemberPings(memberId: number): {
		outgoing: Ping | undefined;
		incoming: Ping | undefined;
	} {
		return {
			outgoing: $pings.find(
				(p) =>
					p.status === 'pending' &&
					p.from_user_id === $currentUser?.id &&
					p.to_user_id === memberId
			),
			incoming: $pings.find(
				(p) =>
					p.status === 'pending' &&
					p.from_user_id === memberId &&
					p.to_user_id === $currentUser?.id
			)
		};
	}

	function getUserById(userId: number): User | undefined {
		return $teamMembers.find((m) => m.id === userId);
	}

	$: otherTeamMembers = $teamMembers.filter((m) => m.id !== $currentUser?.id);
</script>

<ToastContainer />

<UserSettingsModal bind:isOpen={showSettingsModal} />

<PingRequestModal
	bind:isOpen={showDenyModal}
	fromUserName={denyingUser?.name || ''}
	on:deny={handleDeny}
	on:cancel={() => {
		showDenyModal = false;
		denyingPing = null;
		denyingUser = null;
	}}
/>

<div class="min-h-screen bg-gray-50">
	<!-- Header -->
	<header class="bg-white shadow-sm sticky top-0 z-40">
		<div class="container mx-auto px-4 py-4">
			<div class="flex items-center justify-between">
				<div class="flex items-center gap-6">
					<h1 class="text-2xl font-bold text-gray-900">Linkup</h1>
					<div class="flex items-center gap-2">
						<div class={`w-2 h-2 rounded-full ${$wsConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
						<span class="text-sm text-gray-600">
							{$wsConnected ? 'Connected' : 'Disconnected'}
						</span>
					</div>
				</div>

				<div class="flex items-center gap-4">
					<StatusSelector />
					<span class="text-gray-700">Welcome, {$currentUser?.name}</span>
					<button
						class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
						on:click={() => (showSettingsModal = true)}
						aria-label="Settings"
						title="Settings"
					>
						<svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
							/>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
							/>
						</svg>
					</button>
					<button class="btn btn-secondary" on:click={handleLogout}>Logout</button>
				</div>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="container mx-auto px-4 py-8">
		<div class="max-w-7xl mx-auto">
			{#if loading}
				<!-- Loading State -->
				<div class="flex items-center justify-center py-20">
					<div class="text-center">
						<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
						<p class="text-gray-600">Loading dashboard...</p>
					</div>
				</div>
			{:else}
				<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
					<!-- Main Section: Team Members -->
					<div class="lg:col-span-2 space-y-4">
						<div class="flex items-center justify-between mb-4">
							<h2 class="text-xl font-bold text-gray-900">Team Members</h2>
							<span class="text-sm text-gray-600">
								{otherTeamMembers.length} {otherTeamMembers.length === 1 ? 'member' : 'members'}
							</span>
						</div>

						{#if otherTeamMembers.length === 0}
							<div class="card text-center py-12">
								<p class="text-gray-600 mb-4">No team members yet</p>
								<p class="text-sm text-gray-500">Invite people to join your team!</p>
							</div>
						{:else}
							<div class="grid grid-cols-1 gap-4">
								{#each otherTeamMembers as member (member.id)}
									{@const memberPings = getTeamMemberPings(member.id)}
									<TeamMemberCard
										{member}
										outgoingPing={memberPings.outgoing}
										incomingPing={memberPings.incoming}
										linkUpStatus={$linkUpStatus}
										onPing={handlePing}
										onAccept={handleAccept}
										onDeny={handleDenyClick}
										onDone={handleLinkUpDone}
									/>
								{/each}
							</div>
						{/if}
					</div>

					<!-- Sidebar: Active Pings -->
					<div class="space-y-6">
						<!-- Pings to You -->
						<div>
							<h3 class="text-lg font-bold text-gray-900 mb-4">
								Pings to you
								{#if $receivedPings.length > 0}
									<span class="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-blue-600 rounded-full">
										{$receivedPings.length}
									</span>
								{/if}
							</h3>

							{#if $receivedPings.length === 0}
								<div class="card text-center py-8">
									<p class="text-gray-500 text-sm">No incoming pings</p>
								</div>
							{:else}
								<div class="space-y-3">
									{#each $receivedPings as ping (ping.id)}
										{@const otherUser = getUserById(ping.from_user_id)}
										{#if otherUser}
											<ActivePingItem
												{ping}
												{otherUser}
												onAccept={handleAccept}
												onDeny={handleDenyClick}
											/>
										{/if}
									{/each}
								</div>
							{/if}
						</div>

						<!-- Your Pings -->
						<div>
							<h3 class="text-lg font-bold text-gray-900 mb-4">
								Your pings
								{#if $sentPings.length > 0}
									<span class="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-gray-600 bg-gray-200 rounded-full">
										{$sentPings.length}
									</span>
								{/if}
							</h3>

							{#if $sentPings.length === 0}
								<div class="card text-center py-8">
									<p class="text-gray-500 text-sm">No outgoing pings</p>
								</div>
							{:else}
								<div class="space-y-3">
									{#each $sentPings as ping (ping.id)}
										{@const otherUser = getUserById(ping.to_user_id)}
										{#if otherUser}
											<ActivePingItem {ping} {otherUser} />
										{/if}
									{/each}
								</div>
							{/if}
						</div>
					</div>
				</div>
			{/if}
		</div>
	</main>
</div>
