<script lang="ts">
	import { goto } from '$app/navigation';
	import { authApi } from '$lib/api/auth';

	let email = '';
	let loading = false;
	let error = '';
	let success = false;

	async function handleSubmit() {
		error = '';
		loading = true;

		try {
			await authApi.login({ email });
			success = true;
		} catch (err: any) {
			error = err.message || 'Login failed. Please try again.';
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
	<div class="max-w-md w-full">
		<div class="text-center mb-8">
			<h1 class="text-4xl font-bold text-gray-900 mb-2">Welcome Back</h1>
			<p class="text-gray-600">Login to your Linkup account</p>
		</div>

		{#if success}
			<div class="card">
				<div class="text-center">
					<div class="text-5xl mb-4">📧</div>
					<h2 class="text-2xl font-bold mb-4">Check Your Email</h2>
					<p class="text-gray-600 mb-6">
						We've sent a magic link to <strong>{email}</strong>
					</p>
					<p class="text-gray-600 mb-6">Click the link in your email to login.</p>
					<button class="btn btn-secondary w-full" on:click={() => (success = false)}>
						Use Different Email
					</button>
				</div>
			</div>
		{:else}
			<div class="card">
				<form on:submit|preventDefault={handleSubmit} class="space-y-4">
					{#if error}
						<div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
							{error}
						</div>
					{/if}

					<div>
						<label for="email" class="label">Email</label>
						<input
							type="email"
							id="email"
							bind:value={email}
							class="input"
							placeholder="john@example.com"
							required
						/>
					</div>

					<button type="submit" class="btn btn-primary w-full" disabled={loading}>
						{loading ? 'Sending Magic Link...' : 'Send Magic Link'}
					</button>
				</form>

				<div class="mt-6 text-center">
					<p class="text-gray-600">
						Don't have an account?
						<button
							class="text-blue-600 hover:text-blue-700 font-medium"
							on:click={() => goto('/signup')}
						>
							Sign Up
						</button>
					</p>
				</div>
			</div>
		{/if}
	</div>
</div>
