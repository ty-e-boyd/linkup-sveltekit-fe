# Linkup Frontend

Real-time collaboration ping app frontend built with SvelteKit, TypeScript, and Tailwind CSS.

## Project Structure

```
src/
├── lib/
│   ├── api/           # API client functions
│   │   ├── auth.ts    # Authentication endpoints
│   │   ├── client.ts  # Base fetch wrapper
│   │   ├── pings.ts   # Ping operations
│   │   ├── teams.ts   # Team management
│   │   └── users.ts   # User operations
│   ├── stores/        # Svelte stores for state
│   │   ├── auth.ts    # Authentication state
│   │   ├── pings.ts   # Ping state
│   │   ├── team.ts    # Team members state
│   │   └── websocket.ts # WebSocket connection state
│   ├── websocket/     # WebSocket management
│   │   └── connection.ts # WebSocket client with auto-reconnect
│   ├── notifications/ # Push notification handling
│   │   └── webpush.ts # Web Push subscription
│   └── types/         # TypeScript definitions
│       └── index.ts   # All app types
├── routes/            # SvelteKit pages
│   ├── +layout.svelte # Root layout with auth guard
│   ├── +page.svelte   # Landing page
│   ├── signup/        # Registration page
│   ├── login/         # Login page
│   ├── verify-email/  # Email verification
│   ├── verify-phone/  # Phone verification
│   ├── join/          # Team invitation handler
│   └── dashboard/     # Main app dashboard
├── app.css            # Global styles
└── app.html           # HTML template

static/
└── sw.js              # Service worker for push notifications
```

## Getting Started

### Prerequisites

- Node.js 18+
- Backend server running (default: http://localhost:8080)

### Installation

```sh
npm install
```

### Environment Configuration

Create `.env` file:

```env
PUBLIC_API_URL=http://localhost:8080/api
PUBLIC_WS_URL=ws://localhost:8080
```

### Development Server

```sh
npm run dev
```

Visit http://localhost:5173

## Authentication Flow

The app uses a passwordless magic link authentication system:

1. **Signup** (`/signup`):
   - User provides name, email, phone, optional team name
   - Backend sends verification email and SMS code
   - Redirects to verify-phone page

2. **Email Verification** (`/verify-email?token=xxx`):
   - Auto-processes email verification token from magic link
   - Updates auth state with user and token
   - Redirects to verify-phone if needed, otherwise dashboard

3. **Phone Verification** (`/verify-phone`):
   - User enters 6-digit SMS code
   - Auto-submits when 6 digits entered
   - Can resend code if needed

4. **Login** (`/login`):
   - User enters email only
   - Backend sends magic link to email
   - Click link to auto-login

5. **Team Join** (`/join?token=xxx`):
   - Handles team invitation links
   - If not logged in, saves token and redirects to signup
   - If logged in, joins team immediately

### Auth Guard

The root layout (`+layout.svelte`) implements route protection:

- Public routes: `/`, `/login`, `/signup`, `/verify-email`, `/join`
- Protected routes: Everything else
- Auto-redirects unauthenticated users to `/login`
- Auto-redirects unverified users to `/verify-phone`

## WebSocket Connection

The app maintains a persistent WebSocket connection when authenticated.

### Connection Management

```typescript
import { ws } from '$lib/websocket/connection';

// Connect (usually in onMount)
ws.connect();

// Disconnect (usually in onDestroy)
ws.disconnect();

// Check connection state
import { wsConnected } from '$lib/stores/websocket';
$wsConnected // true/false
```

### Auto-Reconnect

The WebSocket manager automatically:
- Reconnects on connection loss with exponential backoff
- Sends heartbeat ping every 30 seconds
- Handles reconnection on auth token change
- Maximum 5 reconnect attempts

### Message Types

Messages from server are automatically routed to appropriate stores:

- `ping_received` - New ping received
- `ping_confirmed` - Ping accepted by recipient
- `ping_rejected` - Ping rejected by recipient
- `ping_cancelled` - Ping cancelled by sender
- `status_updated` - Team member changed status
- `link_up` - Ping accepted and ready to meet
- `initial_state` - Full state sent on connection

## Push Notifications

### Web Push Setup

The app supports browser push notifications:

```typescript
import { webPush } from '$lib/notifications/webpush';

// Request permission and subscribe
const success = await webPush.subscribe();

// Unsubscribe
await webPush.unsubscribe();
```

### Service Worker

Push notifications are handled by `static/sw.js`. The service worker:
- Listens for push events from backend
- Displays notifications with title, body, icon
- Handles notification clicks to focus/open app window

### Notification Flow

1. User grants notification permission
2. App subscribes to push service (gets subscription object)
3. App sends subscription to backend via `/users/web-push-subscribe`
4. Backend sends push notifications through web push service
5. Service worker receives and displays notification

## State Management

### Auth Store (`$lib/stores/auth.ts`)

```typescript
import { authStore, currentUser, isAuthenticated } from '$lib/stores/auth';

// Current user object
$currentUser // User | null

// Authentication status
$isAuthenticated // boolean

// Actions
authStore.setUser(user, token);
authStore.updateUser(user);
authStore.logout();
```

### Team Store (`$lib/stores/team.ts`)

```typescript
import { teamMembers } from '$lib/stores/team';

// List of team members with their current status
$teamMembers // User[]

// Actions
teamMembers.set(members);
teamMembers.updateMemberStatus(userId, status, message);
```

### Pings Store (`$lib/stores/pings.ts`)

```typescript
import { pings, activePings, sentPings, receivedPings } from '$lib/stores/pings';

// All pings
$pings // Ping[]

// Derived stores
$activePings // Pings with status 'pending'
$sentPings // Pings sent by current user
$receivedPings // Pings received by current user

// Actions
pings.addPing(ping);
pings.updatePing(pingId, updates);
pings.removePing(pingId);
```

## Styling

The app uses Tailwind CSS with custom utility classes defined in `src/app.css`:

### Custom Button Classes

```css
.btn - Base button styles
.btn-primary - Blue primary action button
.btn-secondary - Gray secondary button
```

### Status Badge Classes

```css
.status-available - Green for available
.status-deep-work - Blue for deep work
.status-dnd - Red for do not disturb
.status-remote - Purple for remote
.status-custom - Gray for custom status
.status-unavailable - Slate for unavailable
```

### Layout Classes

```css
.card - White card with shadow and rounded corners
.input - Styled text input
.label - Form label styling
```

## API Client Usage

All API functions automatically inject auth token from store:

```typescript
import { authApi } from '$lib/api/auth';
import { pingsApi } from '$lib/api/pings';
import { teamsApi } from '$lib/api/teams';
import { usersApi } from '$lib/api/users';

// Auth
await authApi.register({ name, email, phone, team_name });
await authApi.login({ email });
await authApi.verifyEmail(token);
await authApi.verifyPhone(code);
const user = await authApi.getMe();

// Pings
const pings = await pingsApi.getMyPings();
await pingsApi.sendPing(toUserId);
await pingsApi.respondToPing(pingId, 'confirmed', message);
await pingsApi.cancelPing(pingId);

// Teams
const members = await teamsApi.getTeamMembers();
await teamsApi.joinTeam(token);
const token = await teamsApi.generateInviteLink();

// Users
await usersApi.updateStatus('deep_work', 'Focusing on feature X');
await usersApi.updateNotificationSettings(settings);
await usersApi.subscribeWebPush(subscription);
```

## Testing Locally

1. Start backend server:
```sh
cd ../backend
go run cmd/server/main.go
```

2. Start frontend dev server:
```sh
npm run dev
```

3. Create account at http://localhost:5173/signup

4. Check email for verification link (or check backend logs for link)

5. Check phone for SMS code (or check backend logs for code)

## Building for Production

```sh
npm run build
```

Preview production build:
```sh
npm run preview
```

The build creates a production-ready SvelteKit app in `build/` directory.

## Next Steps

The dashboard placeholder needs full implementation with:

- Team member list with real-time status updates
- Quick ping buttons for each team member
- Active pings section (sent and received)
- Status selector with custom message
- Ping history with filters
- Notification preferences UI
- Web Push subscription toggle
- Google Calendar integration UI

## Common Issues

### WebSocket Connection Failed

Check that:
- Backend server is running
- `PUBLIC_WS_URL` in `.env` matches backend WebSocket endpoint
- Authentication token is valid (check browser dev tools)

### Push Notifications Not Working

Check that:
- Browser supports Web Push (Chrome, Firefox, Edge)
- User granted notification permission
- Service worker is registered (check dev tools > Application > Service Workers)
- Backend has VAPID keys configured

### Auth Redirects Not Working

Check that:
- Routes are correctly listed in `isPublicRoute()` function in `+layout.svelte`
- Auth store has valid token in localStorage
- Backend `/users/me` endpoint returns user successfully
