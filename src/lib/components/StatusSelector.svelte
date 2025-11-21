<script lang="ts">
	import { currentUser, authStore } from '$lib/stores/auth';
	import { usersApi } from '$lib/api/users';
	import type { UserStatus } from '$lib/types';

	let isOpen = false;
	let customMessage = $currentUser?.status_message || '';
	let showCustomInput = false;
	let loading = false;

	const statusOptions: { value: UserStatus; label: string; color: string }[] = [
		{ value: 'available', label: 'Available', color: 'bg-green-500' },
		{ value: 'deep_work', label: 'Deep Work', color: 'bg-yellow-500' },
		{ value: 'dnd', label: 'Do Not Disturb', color: 'bg-red-500' },
		{ value: 'remote', label: 'Remote/WFH', color: 'bg-blue-500' },
		{ value: 'custom', label: 'Custom', color: 'bg-gray-500' }
	];

	function getStatusColor(status: UserStatus): string {
		return statusOptions.find((opt) => opt.value === status)?.color || 'bg-gray-500';
	}

	function getStatusLabel(status: UserStatus): string {
		return statusOptions.find((opt) => opt.value === status)?.label || 'Unknown';
	}

	async function handleStatusChange(status: UserStatus) {
		if (status === 'custom') {
			showCustomInput = true;
			isOpen = false;
			return;
		}

		showCustomInput = false;
		isOpen = false;

		// Optimistic update
		const previousStatus = $currentUser?.current_status;
		const previousMessage = $currentUser?.status_message;

		authStore.updateUser({
			current_status: status,
			status_message: ''
		});

		try {
			await usersApi.updateStatus(status, '');
		} catch (err) {
			console.error('Failed to update status:', err);
			// Revert on failure
			authStore.updateUser({
				current_status: previousStatus || 'available',
				status_message: previousMessage || ''
			});
		}
	}

	async function handleCustomSubmit() {
		if (!customMessage.trim()) return;

		showCustomInput = false;

		// Optimistic update
		const previousStatus = $currentUser?.current_status;
		const previousMessage = $currentUser?.status_message;

		authStore.updateUser({
			current_status: 'custom',
			status_message: customMessage
		});

		try {
			await usersApi.updateStatus('custom', customMessage);
		} catch (err) {
			console.error('Failed to update custom status:', err);
			// Revert on failure
			authStore.updateUser({
				current_status: previousStatus || 'available',
				status_message: previousMessage || ''
			});
		}
	}

	function handleClickOutside(event: MouseEvent) {
		const target = event.target as HTMLElement;
		if (!target.closest('.status-selector')) {
			isOpen = false;
			showCustomInput = false;
		}
	}
</script>

<svelte:window on:click={handleClickOutside} />

<div class="status-selector relative">
	<button
		class="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
		on:click|stopPropagation={() => (isOpen = !isOpen)}
		disabled={loading}
	>
		<div class={`w-3 h-3 rounded-full ${getStatusColor($currentUser?.current_status || 'available')}`}></div>
		<span class="font-medium text-gray-700">
			{#if $currentUser?.current_status === 'custom' && $currentUser?.status_message}
				{$currentUser.status_message}
			{:else}
				{getStatusLabel($currentUser?.current_status || 'available')}
			{/if}
		</span>
		<svg
			class="w-4 h-4 text-gray-500 transition-transform"
			class:rotate-180={isOpen}
			fill="none"
			stroke="currentColor"
			viewBox="0 0 24 24"
		>
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
		</svg>
	</button>

	{#if isOpen}
		<div
			class="absolute top-full left-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
			on:click|stopPropagation
		>
			{#each statusOptions as option}
				<button
					class="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors"
					on:click={() => handleStatusChange(option.value)}
				>
					<div class={`w-3 h-3 rounded-full ${option.color}`}></div>
					<span class="text-gray-700">{option.label}</span>
				</button>
			{/each}
		</div>
	{/if}

	{#if showCustomInput}
		<div
			class="absolute top-full left-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-10"
			on:click|stopPropagation
		>
			<h3 class="font-semibold text-gray-900 mb-3">Custom Status</h3>
			<input
				type="text"
				bind:value={customMessage}
				placeholder="What are you working on?"
				class="input mb-3"
				maxlength="100"
				on:keydown={(e) => e.key === 'Enter' && handleCustomSubmit()}
				autofocus
			/>
			<div class="flex gap-2">
				<button class="btn btn-primary flex-1" on:click={handleCustomSubmit} disabled={loading || !customMessage.trim()}>
					{loading ? 'Updating...' : 'Set Status'}
				</button>
				<button class="btn btn-secondary" on:click={() => (showCustomInput = false)}>Cancel</button>
			</div>
		</div>
	{/if}
</div>

<style>
	.status-selector {
		user-select: none;
	}
</style>
