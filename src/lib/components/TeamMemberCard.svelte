<script lang="ts">
	import type { User, Ping } from '$lib/types';
	import { currentUser } from '$lib/stores/auth';
	import { formatDistanceToNow } from 'date-fns';

	export let member: User;
	export let outgoingPing: Ping | undefined = undefined;
	export let incomingPing: Ping | undefined = undefined;
	export let linkUpStatus: { partnerId: number; expiresAt: Date } | null = null;
	export let onPing: (userId: number) => void;
	export let onAccept: (pingId: number) => void;
	export let onDeny: (pingId: number) => void;
	export let onDone: () => void;

	$: isLinkUpPartner = linkUpStatus?.partnerId === member.id;
	$: canPing =
		!outgoingPing &&
		!incomingPing &&
		!linkUpStatus &&
		member.current_status !== 'unavailable' &&
		member.id !== $currentUser?.id;

	function getInitials(name: string): string {
		return name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}

	function getStatusColor(status: string): string {
		const colors: Record<string, string> = {
			available: 'bg-green-500',
			deep_work: 'bg-yellow-500',
			dnd: 'bg-red-500',
			remote: 'bg-blue-500',
			custom: 'bg-purple-500',
			unavailable: 'bg-gray-400'
		};
		return colors[status] || 'bg-gray-400';
	}

	function getStatusLabel(status: string, message?: string): string {
		if (status === 'custom' && message) return message;
		const labels: Record<string, string> = {
			available: 'Available',
			deep_work: 'Deep Work',
			dnd: 'Do Not Disturb',
			remote: 'Working remotely',
			unavailable: 'Unavailable'
		};
		return labels[status] || status;
	}

	function getTimeRemaining(expiresAt: string): string {
		const diff = new Date(expiresAt).getTime() - Date.now();
		const minutes = Math.floor(diff / 60000);
		if (minutes < 1) return 'less than 1 min';
		return `${minutes} min`;
	}

	function getLinkUpTimeRemaining(): string {
		if (!linkUpStatus) return '';
		const diff = linkUpStatus.expiresAt.getTime() - Date.now();
		const minutes = Math.floor(diff / 60000);
		if (minutes < 1) return 'less than 1 min';
		return `${minutes} min`;
	}
</script>

<div class="card hover:shadow-md transition-shadow">
	<div class="flex items-start gap-4">
		<!-- Avatar -->
		<div class="relative flex-shrink-0">
			<div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-lg">
				{getInitials(member.name)}
			</div>
			<div class={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white ${getStatusColor(member.current_status)}`}></div>
		</div>

		<!-- Info -->
		<div class="flex-1 min-w-0">
			<h3 class="font-semibold text-gray-900 truncate">{member.name}</h3>
			<p class="text-sm text-gray-600 truncate">
				{getStatusLabel(member.current_status, member.status_message)}
			</p>

			<!-- Ping Actions -->
			<div class="mt-3">
				{#if isLinkUpPartner && linkUpStatus}
					<div class="flex items-center gap-2">
						<div class="flex-1 bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-green-700 font-medium text-sm">
							Link Up! 🤝 ({getLinkUpTimeRemaining()} remaining)
						</div>
						<button class="btn btn-secondary text-sm" on:click={onDone}>Done</button>
					</div>
				{:else if incomingPing}
					<div class="space-y-2">
						<p class="text-sm text-blue-600 font-medium">Pinging you!</p>
						<div class="flex gap-2">
							<button class="btn btn-primary flex-1 text-sm" on:click={() => onAccept(incomingPing.id)}>
								Accept
							</button>
							<button class="btn btn-secondary flex-1 text-sm" on:click={() => onDeny(incomingPing.id)}>
								Deny
							</button>
						</div>
						<p class="text-xs text-gray-500">
							Expires in {getTimeRemaining(incomingPing.expires_at)}
						</p>
					</div>
				{:else if outgoingPing}
					<div class="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
						<p class="text-sm text-blue-700 font-medium">Ping sent, waiting...</p>
						<p class="text-xs text-blue-600 mt-1">
							Expires in {getTimeRemaining(outgoingPing.expires_at)}
						</p>
					</div>
				{:else if linkUpStatus}
					<div class="bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 text-gray-500 text-sm">
						Currently in Link Up
					</div>
				{:else if member.current_status === 'unavailable'}
					<div class="bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 text-gray-500 text-sm">
						Unavailable
					</div>
				{:else if member.current_status === 'dnd'}
					<button class="bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 text-gray-500 text-sm w-full cursor-not-allowed" disabled>
						Do Not Disturb
					</button>
				{:else if member.current_status === 'remote'}
					<div class="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-blue-600 text-sm">
						Working remotely
					</div>
				{:else if canPing}
					<button class="btn btn-primary w-full text-sm" on:click={() => onPing(member.id)}>
						Ping
					</button>
				{/if}
			</div>
		</div>
	</div>
</div>
