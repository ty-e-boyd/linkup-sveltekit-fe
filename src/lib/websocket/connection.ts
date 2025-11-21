import { get } from 'svelte/store';
import { authStore, currentUser } from '$lib/stores/auth';
import { wsConnected } from '$lib/stores/websocket';
import { pings } from '$lib/stores/pings';
import { teamMembers } from '$lib/stores/team';
import { linkUpStatus } from '$lib/stores/linkup';
import { toasts } from '$lib/stores/toast';
import type {
	WSMessage,
	InitialStateMessage,
	PingReceivedMessage,
	PingConfirmedMessage,
	PingRejectedMessage,
	PingCancelledMessage,
	StatusUpdatedMessage,
	LinkUpMessage,
	LinkUpClearedMessage,
	Ping
} from '$lib/types';

class WebSocketManager {
	private ws: WebSocket | null = null;
	private reconnectAttempts = 0;
	private maxReconnectAttempts = 5;
	private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
	private heartbeatInterval: ReturnType<typeof setInterval> | null = null;

	connect() {
		const { token } = get(authStore);
		if (!token || this.ws?.readyState === WebSocket.OPEN) return;

		const WS_URL = import.meta.env.PUBLIC_WS_URL || 'ws://localhost:8080';
		const wsUrl = `${WS_URL}/ws?token=${token}`;

		try {
			this.ws = new WebSocket(wsUrl);
			this.setupListeners();
		} catch (error) {
			console.error('WebSocket connection failed:', error);
			this.scheduleReconnect();
		}
	}

	private setupListeners() {
		if (!this.ws) return;

		this.ws.onopen = () => {
			console.log('WebSocket connected');
			wsConnected.set(true);
			this.reconnectAttempts = 0;
			this.startHeartbeat();
		};

		this.ws.onclose = () => {
			console.log('WebSocket disconnected');
			wsConnected.set(false);
			this.stopHeartbeat();
			this.scheduleReconnect();
		};

		this.ws.onerror = (error) => {
			console.error('WebSocket error:', error);
		};

		this.ws.onmessage = (event) => {
			try {
				const message: WSMessage = JSON.parse(event.data);
				this.handleMessage(message);
			} catch (error) {
				console.error('Failed to parse WebSocket message:', error);
			}
		};
	}

	private handleMessage(message: WSMessage) {
		switch (message.type) {
			case 'initial_state':
				this.handleInitialState(message as InitialStateMessage);
				break;
			case 'ping_received':
				this.handlePingReceived(message as PingReceivedMessage);
				break;
			case 'ping_confirmed':
				this.handlePingConfirmed(message as PingConfirmedMessage);
				break;
			case 'ping_rejected':
				this.handlePingRejected(message as PingRejectedMessage);
				break;
			case 'ping_cancelled':
				this.handlePingCancelled(message as PingCancelledMessage);
				break;
			case 'status_updated':
				this.handleStatusUpdated(message as StatusUpdatedMessage);
				break;
			case 'link_up':
				this.handleLinkUp(message as LinkUpMessage);
				break;
			case 'link_up_cleared':
				this.handleLinkUpCleared(message as LinkUpClearedMessage);
				break;
			case 'pong':
				// Heartbeat response received
				break;
			default:
				console.log('Unknown message type:', message.type);
		}
	}

	private handleInitialState(message: InitialStateMessage) {
		console.log('Received initial state:', message);
		// Update team members with their current statuses
		if (message.team_members) {
			// Note: This would need to match the team members structure
			// For now, just log it
		}
	}

	private handlePingReceived(message: PingReceivedMessage) {
		const user = get(currentUser);
		if (!user) return;

		const ping: Ping = {
			id: message.ping_id,
			from_user_id: message.from_user.id,
			to_user_id: user.id,
			team_id: message.team_id,
			status: 'pending',
			created_at: message.created_at.toString(),
			expires_at: new Date(new Date(message.created_at).getTime() + 5 * 60000).toISOString()
		};
		pings.addPing(ping);

		// Show browser notification
		if ('Notification' in window && Notification.permission === 'granted') {
			new Notification(`Ping from ${message.from_user.name}`, {
				body: 'Wants to collaborate',
				icon: '/icon.png'
			});
		}

		toasts.add(`${message.from_user.name} is pinging you!`, 'info', 8000);
	}

	private handlePingConfirmed(message: PingConfirmedMessage) {
		pings.updatePing(message.ping_id, { status: 'confirmed' });

		// Show notification
		if ('Notification' in window && Notification.permission === 'granted') {
			new Notification('Link Up Confirmed!', {
				body: `${message.by_user.name} accepted your ping`,
				icon: '/icon.png'
			});
		}

		toasts.add(`${message.by_user.name} accepted your ping! 🤝`, 'success');
	}

	private handlePingRejected(message: PingRejectedMessage) {
		pings.updatePing(message.ping_id, {
			status: 'rejected',
			response_message: message.response_message
		});

		toasts.add(`Ping denied: ${message.response_message || 'No reason given'}`, 'info');
	}

	private handlePingCancelled(message: PingCancelledMessage) {
		pings.removePing(message.ping_id);
		toasts.add('Ping was cancelled', 'info');
	}

	private handleStatusUpdated(message: StatusUpdatedMessage) {
		teamMembers.updateMemberStatus(message.user_id, message.status, message.status_message);
	}

	private handleLinkUp(message: LinkUpMessage) {
		const expiresAt = new Date(Date.now() + 15 * 60000);
		linkUpStatus.setLinkUp(message.with_user.id, expiresAt);
		toasts.add(`Link Up with ${message.with_user.name}!`, 'success');
	}

	private handleLinkUpCleared(message: LinkUpClearedMessage) {
		linkUpStatus.clear();
		toasts.add(`Link Up with ${message.with_user.name} ended`, 'info');
	}

	private startHeartbeat() {
		this.heartbeatInterval = setInterval(() => {
			this.send('ping', {});
		}, 30000); // Send heartbeat every 30 seconds
	}

	private stopHeartbeat() {
		if (this.heartbeatInterval) {
			clearInterval(this.heartbeatInterval);
			this.heartbeatInterval = null;
		}
	}

	private scheduleReconnect() {
		if (this.reconnectAttempts >= this.maxReconnectAttempts) {
			console.error('Max reconnection attempts reached');
			toasts.add('Unable to connect to server', 'error');
			return;
		}

		this.reconnectAttempts++;

		const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
		console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

		this.reconnectTimeout = setTimeout(() => {
			this.connect();
		}, delay);
	}

	disconnect() {
		if (this.reconnectTimeout) {
			clearTimeout(this.reconnectTimeout);
			this.reconnectTimeout = null;
		}
		this.stopHeartbeat();

		if (this.ws) {
			this.ws.close();
			this.ws = null;
		}
		wsConnected.set(false);
		this.reconnectAttempts = 0;
	}

	send(type: string, data: any) {
		if (this.ws?.readyState === WebSocket.OPEN) {
			this.ws.send(JSON.stringify({ type, ...data }));
		} else {
			console.warn('WebSocket not connected, cannot send message');
		}
	}
}

export const ws = new WebSocketManager();
