<script lang="ts">
	import Toast from './Toast.svelte';
	import { toasts } from '$lib/stores/toast';
</script>

<div class="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-md w-full">
	{#each $toasts as toast (toast.id)}
		<Toast
			message={toast.message}
			type={toast.type}
			duration={toast.duration}
			on:close={() => toasts.remove(toast.id)}
		/>
	{/each}
</div>
