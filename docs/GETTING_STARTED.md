# Getting Started with Linkup Frontend

## Prerequisites

- Node.js 18+
- Backend server running (default: http://localhost:8080)

## Environment Setup

Create a `.env` file in the frontend root:

```env
PUBLIC_API_URL=http://localhost:8080/api/v1
PUBLIC_WS_URL=ws://localhost:8080
```

## Installation

```bash
npm install
```

## Running the Development Server

```bash
npm run dev
```

Visit http://localhost:5173

## Building for Production

```bash
npm run build
npm run preview  # Preview production build locally
```

## Application Flow

### 1. Sign Up
- Visit http://localhost:5173/signup
- Enter name, email, phone, and optionally create a team
- Check email for verification link (backend logs in development)
- Click verification link

### 2. Phone Verification
- After email verification, you'll be redirected to phone verification
- Check SMS for 6-digit code (backend logs in development)
- Enter code (auto-submits when 6 digits entered)

### 3. Dashboard
- After verification, you'll see the main dashboard
- View team members and their current status
- Send pings to teammates
- Accept/deny incoming pings
- Update your own status

### 4. Inviting Team Members
- Generate an invite link (admin only)
- Share link with teammates
- They can sign up or log in to join

## Features

### Status System
- **Available** - Ready to collaborate
- **Deep Work** - Focused, prefer no interruptions
- **Do Not Disturb** - Absolutely no interruptions
- **Remote/WFH** - Working remotely
- **Custom** - Set your own status message

### Ping System
- Click "Ping" button to request immediate collaboration
- Recipient sees accept/deny options
- Upon acceptance, both users enter "Link Up" mode (15 min)
- Other pending pings auto-cancelled when accepting

### Real-Time Updates
- WebSocket connection maintains live status
- Instant notifications for pings
- Team member status updates in real-time
- Connection indicator in header

### Notifications
- Browser push notifications (requires permission)
- Toast notifications for all actions
- SMS fallback when offline (backend feature)

## Troubleshooting

### WebSocket Won't Connect
- Check `PUBLIC_WS_URL` in `.env`
- Ensure backend server is running
- Check browser console for errors
- Verify auth token is valid (check localStorage)

### Login Not Working
- Check `PUBLIC_API_URL` in `.env`
- Verify backend is accessible at that URL
- Check email for magic link (or backend logs)
- Ensure cookies/localStorage not blocked

### Team Members Not Showing
- Ensure you're part of a team
- Check that team has other members
- Verify API call in Network tab
- Check backend logs for errors

### Build Errors
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear SvelteKit cache: `rm -rf .svelte-kit`
- Check Node.js version: `node -v` (must be 18+)

## Development Tips

### Hot Module Replacement
SvelteKit supports HMR. Changes to components update instantly without full page reload.

### TypeScript
All files use TypeScript for type safety. Check `src/lib/types/index.ts` for type definitions.

### Stores
State management uses Svelte stores:
- `auth.ts` - Authentication state
- `team.ts` - Team members
- `pings.ts` - Ping state
- `websocket.ts` - Connection status
- `linkup.ts` - Link Up status
- `toast.ts` - Notifications

### Components
Reusable components in `src/lib/components/`:
- `StatusSelector.svelte` - Status dropdown
- `TeamMemberCard.svelte` - Member display with ping controls
- `ActivePingItem.svelte` - Ping display in sidebar
- `PingRequestModal.svelte` - Deny ping modal
- `Toast.svelte` - Notification toast
- `ToastContainer.svelte` - Toast manager

## Next Steps

1. Create an account
2. Create or join a team
3. Invite teammates
4. Start collaborating!

## Useful Commands

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Type check
npm run check

# Build for production
npm run build

# Preview production build
npm run preview

# Format code
npm run format

# Lint
npm run lint
```
