<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { authStore } from '$lib/stores/auth';
	import { authApi } from '$lib/api/auth';

	let loading = true;
	let error = '';
	let success = false;

	onMount(async () => {
		const token = $page.url.searchParams.get('token');

		if (!token) {
			error = 'Invalid verification link';
			loading = false;
			return;
		}

		try {
			const response = await authApi.verifyEmail(token);
			authStore.setUser(response.user, response.token);
			success = true;

			// Redirect after 2 seconds
			setTimeout(() => {
				if (response.user.phone_verified) {
					goto('/dashboard');
				} else {
					goto('/verify-phone');
				}
			}, 2000);
		} catch (err: any) {
			error = err.message || 'Verification failed. Please try again.';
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
				<h2 class="text-2xl font-bold mb-4">Verifying Your Email...</h2>
				<p class="text-gray-600">Please wait a moment</p>
			{:else if success}
				<div class="text-5xl mb-4">✅</div>
				<h2 class="text-2xl font-bold mb-4">Email Verified!</h2>
				<p class="text-gray-600 mb-4">Redirecting...</p>
			{:else}
				<div class="text-5xl mb-4">❌</div>
				<h2 class="text-2xl font-bold mb-4">Verification Failed</h2>
				<p class="text-red-600 mb-6">{error}</p>
				<button class="btn btn-primary w-full" on:click={() => goto('/login')}>
					Back to Login
				</button>
			{/if}
		</div>
	</div>
</div>
