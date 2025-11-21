<script lang="ts">
	import type { Ping, User } from '$lib/types';
	import { formatDistanceToNow } from 'date-fns';
	import { currentUser } from '$lib/stores/auth';

	export let ping: Ping;
	export let otherUser: User;
	export let onAccept: ((pingId: number) => void) | undefined = undefined;
	export let onDeny: ((pingId: number) => void) | undefined = undefined;

	$: isReceived = ping.to_user_id === $currentUser?.id;
	$: timeRemaining = getTimeRemaining(ping.expires_at);

	function getTimeRemaining(expiresAt: string): string {
		const diff = new Date(expiresAt).getTime() - Date.now();
		const minutes = Math.floor(diff / 60000);
		const seconds = Math.floor((diff % 60000) / 1000);

		if (minutes < 1) {
			return `${seconds}s`;
		}
		return `${minutes}m`;
	}

	function getStatusColor(status: string): string {
		const colors: Record<string, string> = {
			pending: 'bg-blue-100 text-blue-700 border-blue-200',
			confirmed: 'bg-green-100 text-green-700 border-green-200',
			rejected: 'bg-red-100 text-red-700 border-red-200',
			cancelled: 'bg-gray-100 text-gray-700 border-gray-200',
			expired: 'bg-gray-100 text-gray-700 border-gray-200'
		};
		return colors[ping.status] || 'bg-gray-100 text-gray-700 border-gray-200';
	}

	function getStatusLabel(status: string): string {
		const labels: Record<string, string> = {
			pending: 'Waiting',
			confirmed: 'Accepted',
			rejected: 'Denied',
			cancelled: 'Cancelled',
			expired: 'Expired'
		};
		return labels[status] || status;
	}

	function getInitials(name: string): string {
		return name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}
</script>

<div class="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
	<div class="flex items-start gap-3">
		<!-- Avatar -->
		<div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
			{getInitials(otherUser.name)}
		</div>

		<div class="flex-1 min-w-0">
			<!-- Header -->
			<div class="flex items-start justify-between gap-2 mb-2">
				<div class="flex-1 min-w-0">
					<p class="font-medium text-gray-900 truncate">
						{isReceived ? 'From' : 'To'} {otherUser.name}
					</p>
					<p class="text-xs text-gray-500">
						{formatDistanceToNow(new Date(ping.created_at), { addSuffix: true })}
					</p>
				</div>
				<div class={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(ping.status)}`}>
					{getStatusLabel(ping.status)}
				</div>
			</div>

			<!-- Time Remaining -->
			{#if ping.status === 'pending'}
				<div class="text-xs text-gray-600 mb-2">
					Expires in {timeRemaining}
				</div>
			{/if}

			<!-- Response Message -->
			{#if ping.response_message}
				<div class="text-sm text-gray-600 bg-gray-50 rounded px-2 py-1 mb-2">
					"{ping.response_message}"
				</div>
			{/if}

			<!-- Actions -->
			{#if ping.status === 'pending' && isReceived && onAccept && onDeny}
				<div class="flex gap-2 mt-2">
					<button class="btn btn-primary flex-1 text-xs py-1" on:click={() => onAccept(ping.id)}>
						Accept
					</button>
					<button class="btn btn-secondary flex-1 text-xs py-1" on:click={() => onDeny(ping.id)}>
						Deny
					</button>
				</div>
			{/if}
		</div>
	</div>
</div>
