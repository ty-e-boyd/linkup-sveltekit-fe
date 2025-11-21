<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let isOpen = false;
	export let fromUserName: string;

	const dispatch = createEventDispatcher<{
		deny: { message: string };
		cancel: void;
	}>();

	let customMessage = '';
	let selectedTime: string | null = null;
	let customTime = '';

	const quickResponses = [
		{ label: 'Busy - 15 min', value: 'Busy for 15 minutes' },
		{ label: 'Busy - 30 min', value: 'Busy for 30 minutes' },
		{ label: 'Busy - 1 hour', value: 'Busy for 1 hour' }
	];

	function handleQuickResponse(message: string) {
		dispatch('deny', { message });
		close();
	}

	function handleCustomSubmit() {
		if (!customMessage.trim()) return;
		dispatch('deny', { message: customMessage });
		close();
	}

	function handleTimeSubmit() {
		if (!customTime) return;
		const message = `In meeting until ${customTime}`;
		dispatch('deny', { message });
		close();
	}

	function close() {
		isOpen = false;
		customMessage = '';
		selectedTime = null;
		customTime = '';
	}

	function handleBackdropClick(event: MouseEvent) {
		if (event.target === event.currentTarget) {
			dispatch('cancel');
			close();
		}
	}
</script>

{#if isOpen}
	<div
		class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
		on:click={handleBackdropClick}
	>
		<div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6" on:click|stopPropagation>
			<h2 class="text-xl font-bold text-gray-900 mb-2">Deny Ping from {fromUserName}</h2>
			<p class="text-gray-600 mb-6">Let them know when you'll be available</p>

			<!-- Quick Responses -->
			<div class="space-y-2 mb-6">
				<h3 class="text-sm font-semibold text-gray-700 mb-2">Quick responses</h3>
				{#each quickResponses as response}
					<button
						class="w-full px-4 py-3 text-left rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
						on:click={() => handleQuickResponse(response.value)}
					>
						{response.label}
					</button>
				{/each}
			</div>

			<!-- In Meeting Until -->
			<div class="mb-6">
				<h3 class="text-sm font-semibold text-gray-700 mb-2">In meeting until</h3>
				<div class="flex gap-2">
					<input
						type="time"
						bind:value={customTime}
						class="input flex-1"
						on:keydown={(e) => e.key === 'Enter' && handleTimeSubmit()}
					/>
					<button
						class="btn btn-primary"
						on:click={handleTimeSubmit}
						disabled={!customTime}
					>
						Send
					</button>
				</div>
			</div>

			<!-- Custom Message -->
			<div class="mb-6">
				<h3 class="text-sm font-semibold text-gray-700 mb-2">Custom message</h3>
				<textarea
					bind:value={customMessage}
					placeholder="Write your own message..."
					class="input min-h-[80px] resize-none"
					maxlength="200"
					on:keydown={(e) => {
						if (e.key === 'Enter' && !e.shiftKey) {
							e.preventDefault();
							handleCustomSubmit();
						}
					}}
				></textarea>
				<p class="text-xs text-gray-500 mt-1">{customMessage.length}/200</p>
			</div>

			<!-- Actions -->
			<div class="flex gap-3">
				<button
					class="btn btn-primary flex-1"
					on:click={handleCustomSubmit}
					disabled={!customMessage.trim()}
				>
					Send Custom Message
				</button>
				<button class="btn btn-secondary" on:click={() => { dispatch('cancel'); close(); }}>
					Cancel
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	textarea {
		font-family: inherit;
	}
</style>
