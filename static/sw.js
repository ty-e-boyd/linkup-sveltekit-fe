self.addEventListener('push', (event) => {
	if (!event.data) return;

	const data = event.data.json();

	const options = {
		body: data.body,
		icon: data.icon || '/icon.png',
		badge: data.badge || '/badge.png',
		data: data.data,
		actions: [
			{ action: 'view', title: 'View' },
			{ action: 'dismiss', title: 'Dismiss' }
		],
		requireInteraction: false,
		tag: data.data?.ping_id ? `ping-${data.data.ping_id}` : undefined
	};

	event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', (event) => {
	event.notification.close();

	if (event.action === 'view' || !event.action) {
		const urlToOpen = event.notification.data?.url || '/dashboard';

		event.waitUntil(
			clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
				// Check if there's already a window open
				for (const client of clientList) {
					if (client.url.includes('/dashboard') && 'focus' in client) {
						return client.focus();
					}
				}
				// No window open, open a new one
				if (clients.openWindow) {
					return clients.openWindow(urlToOpen);
				}
			})
		);
	}
});

self.addEventListener('pushsubscriptionchange', (event) => {
	console.log('Push subscription changed');
	// Handle subscription refresh if needed
});
