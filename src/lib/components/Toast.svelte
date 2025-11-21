<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { createEventDispatcher } from 'svelte';

	export let message: string;
	export let type: 'success' | 'error' | 'info' | 'warning' = 'info';
	export let duration = 5000;
	export let visible = true;

	const dispatch = createEventDispatcher<{ close: void }>();

	let timeout: ReturnType<typeof setTimeout>;

	$: if (visible && duration > 0) {
		clearTimeout(timeout);
		timeout = setTimeout(() => {
			visible = false;
			dispatch('close');
		}, duration);
	}

	function close() {
		visible = false;
		clearTimeout(timeout);
		dispatch('close');
	}

	const icons: Record<typeof type, string> = {
		success: '✓',
		error: '✕',
		info: 'ⓘ',
		warning: '⚠'
	};

	const colors: Record<typeof type, string> = {
		success: 'bg-green-50 border-green-200 text-green-800',
		error: 'bg-red-50 border-red-200 text-red-800',
		info: 'bg-blue-50 border-blue-200 text-blue-800',
		warning: 'bg-yellow-50 border-yellow-200 text-yellow-800'
	};

	const iconColors: Record<typeof type, string> = {
		success: 'bg-green-500 text-white',
		error: 'bg-red-500 text-white',
		info: 'bg-blue-500 text-white',
		warning: 'bg-yellow-500 text-white'
	};
</script>

{#if visible}
	<div
		class={`flex items-start gap-3 px-4 py-3 rounded-lg border shadow-lg ${colors[type]}`}
		transition:fly={{ y: -20, duration: 200 }}
	>
		<div class={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${iconColors[type]}`}>
			{icons[type]}
		</div>
		<p class="flex-1 text-sm font-medium">{message}</p>
		<button
			class="text-gray-500 hover:text-gray-700 flex-shrink-0"
			on:click={close}
			aria-label="Close"
		>
			<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
			</svg>
		</button>
	</div>
{/if}
