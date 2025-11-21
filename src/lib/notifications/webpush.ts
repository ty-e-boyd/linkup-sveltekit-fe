import { usersApi } from '$lib/api/users';

class WebPushManager {
	private registration: ServiceWorkerRegistration | null = null;

	async init(): Promise<boolean> {
		if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
			console.warn('Push notifications not supported');
			return false;
		}

		try {
			this.registration = await navigator.serviceWorker.register('/sw.js');
			console.log('Service worker registered');
			return true;
		} catch (error) {
			console.error('Service worker registration failed:', error);
			return false;
		}
	}

	async requestPermission(): Promise<boolean> {
		if (!('Notification' in window)) {
			return false;
		}

		const permission = await Notification.requestPermission();
		return permission === 'granted';
	}

	async subscribe(): Promise<boolean> {
		if (!this.registration) {
			const initialized = await this.init();
			if (!initialized) return false;
		}

		try {
			// Get VAPID public key from server
			const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
			const response = await fetch(`${API_URL}/web-push/vapid-public-key`);
			const { vapid_public_key } = await response.json();

			if (!vapid_public_key) {
				console.warn('VAPID public key not configured on server');
				return false;
			}

			const subscription = await this.registration!.pushManager.subscribe({
				userVisibleOnly: true,
				applicationServerKey: this.urlBase64ToUint8Array(vapid_public_key)
			});

			// Send subscription to backend
			await usersApi.subscribeWebPush(subscription);
			console.log('Push subscription successful');
			return true;
		} catch (error) {
			console.error('Push subscription failed:', error);
			return false;
		}
	}

	async unsubscribe(): Promise<boolean> {
		if (!this.registration) return false;

		try {
			const subscription = await this.registration.pushManager.getSubscription();
			if (subscription) {
				await usersApi.unsubscribeWebPush(subscription.endpoint);
				await subscription.unsubscribe();
				console.log('Push unsubscription successful');
				return true;
			}
			return false;
		} catch (error) {
			console.error('Push unsubscription failed:', error);
			return false;
		}
	}

	async getSubscription(): Promise<PushSubscription | null> {
		if (!this.registration) return null;
		return this.registration.pushManager.getSubscription();
	}

	private urlBase64ToUint8Array(base64String: string): Uint8Array {
		const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
		const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
		const rawData = window.atob(base64);
		return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
	}
}

export const webPush = new WebPushManager();
