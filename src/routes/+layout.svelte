<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { authStore, isAuthenticated, isEmailVerified, isPhoneVerified } from '$lib/stores/auth';
	import { authApi } from '$lib/api/auth';
	import '../app.css';

	let { children } = $props();
	let loading = $state(true);

	const publicRoutes = ['/', '/login', '/signup', '/join'];
	const isPublicRoute = (path: string) =>
		publicRoutes.some((route) => path === route || path.startsWith('/verify-email'));

	onMount(async () => {
		const { token } = $authStore;

		if (token) {
			try {
				const user = await authApi.getMe();
				authStore.setUser(user, token);
			} catch (error) {
				console.error('Failed to fetch user:', error);
				authStore.logout();
			}
		}

		loading = false;
	});

	$effect(() => {
		if (!loading && !isPublicRoute($page.url.pathname)) {
			if (!$isAuthenticated) {
				goto('/login');
			} else if (!$isEmailVerified) {
				if (!$page.url.pathname.startsWith('/verify-email')) {
					console.log('Email not verified');
				}
			} else if (!$isPhoneVerified && $page.url.pathname !== '/verify-phone') {
				goto('/verify-phone');
			}
		}
	});
</script>

{#if loading}
	<div class="flex items-center justify-center min-h-screen">
		<div class="text-center">
			<div
				class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"
			></div>
			<p class="mt-4 text-gray-600">Loading...</p>
		</div>
	</div>
{:else}
	{@render children()}
{/if}
