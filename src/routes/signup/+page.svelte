<script lang="ts">
	import { goto } from '$app/navigation';
	import { authApi } from '$lib/api/auth';
	import type { RegisterRequest } from '$lib/types';

	let form: RegisterRequest = {
		name: '',
		email: '',
		phone: '',
		team_name: ''
	};

	let loading = false;
	let error = '';
	let success = false;

	async function handleSubmit() {
		error = '';
		loading = true;

		try {
			await authApi.register(form);
			success = true;
		} catch (err: any) {
			error = err.message || 'Registration failed. Please try again.';
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
	<div class="max-w-md w-full">
		<div class="text-center mb-8">
			<h1 class="text-4xl font-bold text-gray-900 mb-2">Join Linkup</h1>
			<p class="text-gray-600">Create your account to get started</p>
		</div>

		{#if success}
			<div class="card">
				<div class="text-center">
					<div class="text-5xl mb-4">✅</div>
					<h2 class="text-2xl font-bold mb-4">Check Your Email and Phone</h2>
					<p class="text-gray-600 mb-6">
						We've sent a verification link to <strong>{form.email}</strong> and a verification
						code to <strong>{form.phone}</strong>.
					</p>
					<p class="text-gray-600 mb-6">Please check both to complete your registration.</p>
					<button class="btn btn-primary w-full" on:click={() => goto('/login')}>
						Back to Login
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
						<label for="name" class="label">Full Name</label>
						<input
							type="text"
							id="name"
							bind:value={form.name}
							class="input"
							placeholder="John Doe"
							required
						/>
					</div>

					<div>
						<label for="email" class="label">Email</label>
						<input
							type="email"
							id="email"
							bind:value={form.email}
							class="input"
							placeholder="john@example.com"
							required
						/>
					</div>

					<div>
						<label for="phone" class="label">Phone Number</label>
						<input
							type="tel"
							id="phone"
							bind:value={form.phone}
							class="input"
							placeholder="+1234567890"
							required
						/>
						<p class="text-sm text-gray-500 mt-1">Include country code (e.g., +1 for US)</p>
					</div>

					<div>
						<label for="team_name" class="label">Team Name (Optional)</label>
						<input
							type="text"
							id="team_name"
							bind:value={form.team_name}
							class="input"
							placeholder="Engineering Team"
						/>
						<p class="text-sm text-gray-500 mt-1">
							Create a new team or leave blank to join an existing one
						</p>
					</div>

					<button type="submit" class="btn btn-primary w-full" disabled={loading}>
						{loading ? 'Creating Account...' : 'Create Account'}
					</button>
				</form>

				<div class="mt-6 text-center">
					<p class="text-gray-600">
						Already have an account?
						<button class="text-blue-600 hover:text-blue-700 font-medium" on:click={() => goto('/login')}>
							Login
						</button>
					</p>
				</div>
			</div>
		{/if}
	</div>
</div>
