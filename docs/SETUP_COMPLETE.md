# Linkup Frontend Setup Status

## ✅ Completed

1. **Project Initialization**
   - SvelteKit project created with TypeScript
   - Dependencies installed: socket.io-client, date-fns, tailwindcss
   - Tailwind CSS configured
   - Directory structure created

2. **TypeScript Types** (`src/lib/types/index.ts`)
   - User, Team, TeamMember types
   - Ping and PingStatus types
   - WebSocket message types
   - API response types
   - Notification settings types

3. **Svelte Stores**
   - `auth.ts` - User authentication state
   - `team.ts` - Current team and members
   - `pings.ts` - Active pings and history
   - `websocket.ts` - WebSocket connection state

4. **API Client** (`src/lib/api/client.ts`)
   - Base fetch wrapper with auth headers
   - Error handling (401 redirects to login)
   - Convenience methods (get, post, put, delete)

5. **Styling**
   - `app.css` with Tailwind directives
   - Custom button, card, input styles
   - Status badge styles for all status types

## 📋 Remaining Tasks

### API Functions (create these files)

**`src/lib/api/auth.ts`**
```typescript
import { api } from './client';
import type { User, LoginRequest, RegisterRequest, AuthResponse } from '$lib/types';

export const authApi = {
  register: (data: RegisterRequest) => api.post<AuthResponse>('/auth/register', data, { skipAuth: true }),
  login: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data, { skipAuth: true }),
  verifyEmail: (token: string) => api.get<AuthResponse>(`/auth/verify-email?token=${token}`, { skipAuth: true }),
  verifyPhone: (code: string) => api.post<AuthResponse>('/auth/verify-phone', { code }),
  resendEmail: (email: string) => api.post('/auth/resend-email', { email }, { skipAuth: true }),
  resendSMS: () => api.post('/auth/resend-sms'),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get<User>('/auth/me')
};
```

**`src/lib/api/teams.ts`**
```typescript
import { api } from './client';
import type { Team, TeamWithMembers } from '$lib/types';

export const teamsApi = {
  getTeams: () => api.get<Team[]>('/teams'),
  getTeamDetails: (teamId: number) => api.get<TeamWithMembers>(`/teams/${teamId}`),
  createTeam: (name: string) => api.post<Team>('/teams', { name }),
  inviteMember: (teamId: number, email: string) => api.post(`/teams/${teamId}/invite`, { email }),
  removeMember: (teamId: number, userId: number) => api.delete(`/teams/${teamId}/members/${userId}`),
  joinTeam: (token: string) => api.post('/teams/join', { token })
};
```

**`src/lib/api/pings.ts`**
```typescript
import { api } from './client';
import type { Ping, PaginatedResponse } from '$lib/types';

export const pingsApi = {
  createPings: (toUserIds: number[], teamId: number) =>
    api.post('/pings', { to_user_ids: toUserIds, team_id: teamId }),
  confirmPing: (pingId: number) => api.put(`/pings/${pingId}/confirm`),
  rejectPing: (pingId: number, message?: string) =>
    api.put(`/pings/${pingId}/reject`, { response_message: message }),
  clearLinkUp: (pingId: number) => api.post(`/pings/${pingId}/clear-linkup`),
  getActivePings: () => api.get<{ pings: Ping[] }>('/pings/active'),
  getPingHistory: (page = 1, limit = 20, status?: string, type?: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.append('status', status);
    if (type) params.append('type', type);
    return api.get<PaginatedResponse<Ping>>(`/pings?${params}`);
  }
};
```

**`src/lib/api/users.ts`**
```typescript
import { api } from './client';
import type { User, UserStatus, NotificationSettings } from '$lib/types';

export const usersApi = {
  getStatus: () => api.get('/users/me/status'),
  updateStatus: (status: UserStatus, message?: string, until?: string) =>
    api.put('/users/me/status', { status, status_message: message, status_until: until }),
  getNotificationSettings: () => api.get<NotificationSettings>('/users/me/notification-settings'),
  updateNotificationSettings: (settings: Partial<NotificationSettings>) =>
    api.put<NotificationSettings>('/users/me/notification-settings', settings),
  subscribeWebPush: (subscription: PushSubscription) =>
    api.post('/users/me/web-push/subscribe', { subscription }),
  unsubscribeWebPush: (endpoint: string) =>
    api.delete('/users/me/web-push/unsubscribe', { body: JSON.stringify({ endpoint }) })
};
```

### WebSocket Manager

**`src/lib/websocket/connection.ts`**
```typescript
import { io, Socket } from 'socket.io-client';
import { get } from 'svelte/store';
import { authStore } from '$lib/stores/auth';
import { websocketStore } from '$lib/stores/websocket';
import { pingStore } from '$lib/stores/pings';
import { teamStore } from '$lib/stores/team';
import type { WSMessage, PingReceivedMessage, StatusUpdatedMessage } from '$lib/types';

class WebSocketManager {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect() {
    const { token } = get(authStore);
    if (!token || this.socket?.connected) return;

    const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080';

    this.socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000
    });

    this.setupListeners();
  }

  private setupListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      websocketStore.setConnected(true);
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', () => {
      websocketStore.setConnected(false);
    });

    this.socket.on('reconnecting', () => {
      websocketStore.setReconnecting(true);
      this.reconnectAttempts++;
    });

    this.socket.on('error', (error: Error) => {
      websocketStore.setError(error.message);
    });

    // Handle all message types
    this.socket.on('message', (message: WSMessage) => {
      this.handleMessage(message);
    });
  }

  private handleMessage(message: WSMessage) {
    switch (message.type) {
      case 'initial_state':
        // Set initial state from server
        break;
      case 'ping_received':
        const pingMsg = message as PingReceivedMessage;
        // Add to active pings
        // Show notification
        break;
      case 'status_updated':
        const statusMsg = message as StatusUpdatedMessage;
        teamStore.updateMemberStatus(statusMsg.user_id, statusMsg.status, statusMsg.status_message);
        break;
      // Handle other message types...
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    websocketStore.reset();
  }

  send(type: string, data: any) {
    if (this.socket?.connected) {
      this.socket.emit(type, data);
    }
  }
}

export const ws = new WebSocketManager();
```

### Web Push Notifications

**`src/lib/notifications/webpush.ts`**
```typescript
import { usersApi } from '$lib/api/users';

class WebPushManager {
  private registration: ServiceWorkerRegistration | null = null;

  async init() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('Push notifications not supported');
      return false;
    }

    try {
      // Register service worker
      this.registration = await navigator.serviceWorker.register('/sw.js');
      return true;
    } catch (error) {
      console.error('Service worker registration failed:', error);
      return false;
    }
  }

  async requestPermission(): Promise<boolean> {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  async subscribe(): Promise<boolean> {
    if (!this.registration) {
      await this.init();
    }

    try {
      // Get VAPID public key from server
      const response = await fetch('http://localhost:8080/api/v1/web-push/vapid-public-key');
      const { vapid_public_key } = await response.json();

      const subscription = await this.registration!.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(vapid_public_key)
      });

      // Send subscription to backend
      await usersApi.subscribeWebPush(subscription);
      return true;
    } catch (error) {
      console.error('Push subscription failed:', error);
      return false;
    }
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
  }
}

export const webPush = new WebPushManager();
```

### Service Worker

**`static/sw.js`**
```javascript
self.addEventListener('push', (event) => {
  const data = event.data.json();

  const options = {
    body: data.body,
    icon: data.icon || '/icon.png',
    badge: data.badge || '/badge.png',
    data: data.data,
    actions: [
      { action: 'view', title: 'View' },
      { action: 'dismiss', title: 'Dismiss' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow(event.notification.data.url || '/dashboard')
    );
  }
});
```

### Environment Configuration

**`.env`**
```
VITE_API_URL=http://localhost:8080/api/v1
VITE_WS_URL=http://localhost:8080
```

## Next Steps

1. Create all API function files listed above
2. Complete WebSocket connection manager
3. Implement Web Push notification handler
4. Create service worker for push notifications
5. Build all page components (landing, auth pages, dashboard)
6. Create layout with auth guard
7. Add utility functions (date formatting, validation)

## Running the Project

```bash
cd frontend
npm run dev
```

The app will be available at http://localhost:5173

## Building for Production

```bash
npm run build
npm run preview
```
