<script lang="ts">
	import { goto } from '$app/navigation';
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
	<div class="container mx-auto px-4 py-16">
		<!-- Header -->
		<header class="text-center mb-16">
			<h1 class="text-5xl font-bold text-gray-900 mb-4">Linkup</h1>
			<p class="text-xl text-gray-600">Real-time collaboration for in-person teams</p>
		</header>

		<!-- Hero Section -->
		<div class="max-w-4xl mx-auto text-center mb-16">
			<div class="card mb-8">
				<h2 class="text-3xl font-bold text-gray-900 mb-4">
					Know when your teammates are available
				</h2>
				<p class="text-lg text-gray-600 mb-6">
					Linkup helps in-person teams coordinate spontaneous collaboration. See who's available,
					send pings, and get together without the back-and-forth.
				</p>

				<div class="flex flex-col sm:flex-row gap-4 justify-center">
					<button class="btn btn-primary text-lg px-8 py-3" on:click={() => goto('/signup')}>
						Get Started
					</button>
					<button class="btn btn-secondary text-lg px-8 py-3" on:click={() => goto('/login')}>
						Login
					</button>
				</div>
			</div>
		</div>

		<!-- Features -->
		<div class="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
			<div class="card text-center">
				<div class="text-4xl mb-4">👀</div>
				<h3 class="text-xl font-bold mb-2">See Availability</h3>
				<p class="text-gray-600">
					Real-time status updates from your team. Know who's available, deep working, or in a
					meeting.
				</p>
			</div>

			<div class="card text-center">
				<div class="text-4xl mb-4">📍</div>
				<h3 class="text-xl font-bold mb-2">Quick Pings</h3>
				<p class="text-gray-600">
					Send a ping to collaborate. Get instant confirmation or a helpful response about when
					they'll be free.
				</p>
			</div>

			<div class="card text-center">
				<div class="text-4xl mb-4">🔔</div>
				<h3 class="text-xl font-bold mb-2">Smart Notifications</h3>
				<p class="text-gray-600">
					WebSocket for instant updates, web push for browsers, and SMS fallback when offline.
				</p>
			</div>
		</div>

		<!-- How It Works -->
		<div class="max-w-2xl mx-auto mt-16 card">
			<h3 class="text-2xl font-bold mb-6 text-center">How It Works</h3>
			<ol class="space-y-4 text-gray-700">
				<li class="flex items-start">
					<span class="font-bold text-blue-600 mr-3">1.</span>
					<span>Create a team or join your existing team</span>
				</li>
				<li class="flex items-start">
					<span class="font-bold text-blue-600 mr-3">2.</span>
					<span>Set your status (available, deep work, DND, remote, or custom)</span>
				</li>
				<li class="flex items-start">
					<span class="font-bold text-blue-600 mr-3">3.</span>
					<span>See your teammates' availability in real-time</span>
				</li>
				<li class="flex items-start">
					<span class="font-bold text-blue-600 mr-3">4.</span>
					<span>Send a ping when you want to collaborate</span>
				</li>
				<li class="flex items-start">
					<span class="font-bold text-blue-600 mr-3">5.</span>
					<span>Get together and build something great</span>
				</li>
			</ol>
		</div>
	</div>
</div>
