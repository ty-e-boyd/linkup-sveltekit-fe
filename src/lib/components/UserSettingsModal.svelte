<script lang="ts">
	import { currentUser } from '$lib/stores/auth';
	import { teamsApi } from '$lib/api/teams';
	import { toasts } from '$lib/stores/toast';

	export let isOpen = false;

	let inviteLink = '';
	let generatingLink = false;

	async function generateInviteLink() {
		generatingLink = true;
		try {
			const token = await teamsApi.generateInviteLink();
			const frontendUrl = window.location.origin;
			inviteLink = `${frontendUrl}/join?token=${token}`;
			toasts.add('Invite link generated!', 'success');
		} catch (err: any) {
			toasts.add(err.message || 'Failed to generate invite link', 'error');
		} finally {
			generatingLink = false;
		}
	}

	function copyToClipboard() {
		navigator.clipboard.writeText(inviteLink);
		toasts.add('Link copied to clipboard!', 'success');
	}

	function close() {
		isOpen = false;
		inviteLink = '';
	}
</script>

{#if isOpen}
	<div
		class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
		on:click={close}
		role="dialog"
		aria-modal="true"
	>
		<div
			class="bg-white rounded-lg shadow-xl max-w-lg w-full p-6"
			on:click|stopPropagation
			role="document"
		>
			<div class="flex items-center justify-between mb-6">
				<h2 class="text-2xl font-bold text-gray-900">Account Settings</h2>
				<button
					class="text-gray-400 hover:text-gray-600"
					on:click={close}
					aria-label="Close"
				>
					<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
				</button>
			</div>

			<!-- User Info -->
			<div class="mb-6 p-4 bg-gray-50 rounded-lg">
				<h3 class="font-semibold text-gray-900 mb-2">Your Account</h3>
				<div class="space-y-1 text-sm">
					<p><span class="text-gray-600">Name:</span> {$currentUser?.name}</p>
					<p><span class="text-gray-600">Email:</span> {$currentUser?.email}</p>
					<p><span class="text-gray-600">Phone:</span> {$currentUser?.phone}</p>
				</div>

				<div class="mt-3 space-y-2">
					<div class="flex items-center justify-between">
						<div class="flex items-center gap-2">
							<div
								class={`w-2 h-2 rounded-full ${$currentUser?.email_verified ? 'bg-green-500' : 'bg-red-500'}`}
							></div>
							<span class="text-sm text-gray-600">
								Email {$currentUser?.email_verified ? 'verified' : 'not verified'}
							</span>
						</div>
						{#if !$currentUser?.email_verified}
							<button
								class="text-xs text-blue-600 hover:text-blue-700"
								on:click={() => window.location.href = '/verify-email'}
							>
								Verify now
							</button>
						{/if}
					</div>
					<div class="flex items-center justify-between">
						<div class="flex items-center gap-2">
							<div
								class={`w-2 h-2 rounded-full ${$currentUser?.phone_verified ? 'bg-green-500' : 'bg-red-500'}`}
							></div>
							<span class="text-sm text-gray-600">
								Phone {$currentUser?.phone_verified ? 'verified' : 'not verified'}
							</span>
						</div>
						{#if !$currentUser?.phone_verified}
							<button
								class="text-xs text-blue-600 hover:text-blue-700"
								on:click={() => window.location.href = '/verify-phone'}
							>
								Verify now
							</button>
						{/if}
					</div>
				</div>
			</div>

			<!-- Invite Team Members -->
			<div class="mb-6">
				<h3 class="font-semibold text-gray-900 mb-3">Invite Team Members</h3>
				<p class="text-sm text-gray-600 mb-3">
					Generate a shareable link to invite people to your team
				</p>

				{#if !inviteLink}
					<button
						class="btn btn-primary w-full"
						on:click={generateInviteLink}
						disabled={generatingLink}
					>
						{generatingLink ? 'Generating...' : 'Generate Invite Link'}
					</button>
				{:else}
					<div class="space-y-2">
						<div class="flex gap-2">
							<input
								type="text"
								value={inviteLink}
								readonly
								class="input flex-1 text-sm"
							/>
							<button class="btn btn-secondary" on:click={copyToClipboard}>Copy</button>
						</div>
						<p class="text-xs text-gray-500">Link expires in 7 days</p>
						<button
							class="text-sm text-blue-600 hover:text-blue-700"
							on:click={() => (inviteLink = '')}
						>
							Generate new link
						</button>
					</div>
				{/if}
			</div>

			<!-- Close Button -->
			<button class="btn btn-secondary w-full" on:click={close}>Close</button>
		</div>
	</div>
{/if}
