<script lang="ts">
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth';
	import { authApi } from '$lib/api/auth';

	let code = '';
	let loading = false;
	let error = '';
	let resendLoading = false;
	let resendSuccess = false;

	async function handleSubmit() {
		error = '';
		loading = true;

		try {
			const response = await authApi.verifyPhone(code);
			authStore.updateUser(response.user);
			goto('/dashboard');
		} catch (err: any) {
			error = err.message || 'Verification failed. Please check your code and try again.';
		} finally {
			loading = false;
		}
	}

	async function handleResend() {
		resendLoading = true;
		resendSuccess = false;

		try {
			await authApi.resendSMS();
			resendSuccess = true;
			setTimeout(() => (resendSuccess = false), 3000);
		} catch (err: any) {
			error = err.message || 'Failed to resend code';
		} finally {
			resendLoading = false;
		}
	}

	// Auto-submit when 6 digits entered
	$: if (code.length === 6) {
		handleSubmit();
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
	<div class="max-w-md w-full">
		<div class="text-center mb-8">
			<h1 class="text-4xl font-bold text-gray-900 mb-2">Verify Your Phone</h1>
			<p class="text-gray-600">Enter the 6-digit code sent to your phone</p>
		</div>

		<div class="card">
			<form on:submit|preventDefault={handleSubmit} class="space-y-6">
				{#if error}
					<div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
						{error}
					</div>
				{/if}

				{#if resendSuccess}
					<div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
						Code resent successfully!
					</div>
				{/if}

				<div>
					<label for="code" class="label text-center block">Verification Code</label>
					<input
						type="text"
						id="code"
						bind:value={code}
						class="input text-center text-2xl tracking-widest font-mono"
						placeholder="000000"
						maxlength="6"
						pattern="[0-9]{6}"
						inputmode="numeric"
						required
						autofocus
					/>
					<p class="text-sm text-gray-500 mt-2 text-center">Enter the 6-digit code</p>
				</div>

				<button type="submit" class="btn btn-primary w-full" disabled={loading || code.length !== 6}>
					{loading ? 'Verifying...' : 'Verify Phone'}
				</button>
			</form>

			<div class="mt-6 text-center">
				<p class="text-gray-600">
					Didn't receive a code?
					<button
						class="text-blue-600 hover:text-blue-700 font-medium"
						on:click={handleResend}
						disabled={resendLoading}
					>
						{resendLoading ? 'Sending...' : 'Resend Code'}
					</button>
				</p>
			</div>
		</div>
	</div>
</div>
