// User types
export interface User {
	id: number;
	name: string;
	email: string;
	phone: string;
	current_status: UserStatus;
	status_message?: string;
	status_until?: string;
	email_verified: boolean;
	phone_verified: boolean;
}

export type UserStatus = 'available' | 'deep_work' | 'dnd' | 'remote' | 'custom' | 'unavailable';

// Team types
export interface Team {
	id: number;
	name: string;
	admin_user_id: number;
	created_at: string;
}

export interface TeamMember {
	user_id: number;
	team_id: number;
	user: User;
	is_admin: boolean;
	joined_at: string;
}

export interface TeamWithMembers extends Team {
	members: TeamMember[];
}

// Ping types
export type PingStatus = 'pending' | 'confirmed' | 'rejected' | 'expired';

export interface Ping {
	id: number;
	from_user_id: number;
	to_user_id: number;
	team_id: number;
	status: PingStatus;
	response_message?: string;
	reminded_at?: string;
	expires_at: string;
	created_at: string;
	from_user?: User;
	to_user?: User;
}

// WebSocket message types
export type WSMessageType =
	| 'initial_state'
	| 'ping_received'
	| 'ping_confirmed'
	| 'ping_rejected'
	| 'ping_cancelled'
	| 'status_updated'
	| 'link_up'
	| 'link_up_cleared'
	| 'pong';

export interface WSMessage {
	type: WSMessageType;
	[key: string]: any;
}

export interface InitialStateMessage extends WSMessage {
	type: 'initial_state';
	active_pings: PingInfo[];
	team_members: UserInfo[];
}

export interface PingReceivedMessage extends WSMessage {
	type: 'ping_received';
	ping_id: number;
	from_user: UserInfo;
	team_id: number;
	created_at: string;
}

export interface PingConfirmedMessage extends WSMessage {
	type: 'ping_confirmed';
	ping_id: number;
	by_user: UserInfo;
}

export interface PingRejectedMessage extends WSMessage {
	type: 'ping_rejected';
	ping_id: number;
	by_user: UserInfo;
	response_message?: string;
}

export interface PingCancelledMessage extends WSMessage {
	type: 'ping_cancelled';
	ping_id: number;
	reason: string;
}

export interface StatusUpdatedMessage extends WSMessage {
	type: 'status_updated';
	user_id: number;
	status: UserStatus;
	status_message?: string;
}

export interface LinkUpMessage extends WSMessage {
	type: 'link_up';
	with_user: UserInfo;
	clear_in_minutes: number;
}

export interface LinkUpClearedMessage extends WSMessage {
	type: 'link_up_cleared';
	with_user: UserInfo;
}

export interface UserInfo {
	id: number;
	name: string;
	status: UserStatus;
	status_message?: string;
}

export interface PingInfo {
	id: number;
	from_user: UserInfo;
	to_user: UserInfo;
	status: PingStatus;
	created_at: string;
}

// Notification settings types
export interface NotificationSettings {
	id: number;
	user_id: number;
	notify_on_ping_received: boolean;
	notify_on_ping_accepted: boolean;
	notify_on_ping_rejected: boolean;
	notify_on_ping_expired: boolean;
	notify_on_reping: boolean;
	notify_on_status_change: boolean;
}

// API response types
export interface ApiResponse<T = any> {
	data?: T;
	error?: string;
	message?: string;
}

export interface PaginatedResponse<T> {
	data: T[];
	pagination: {
		page: number;
		limit: number;
		total: number;
	};
}

// Auth types
export interface LoginRequest {
	email: string;
}

export interface RegisterRequest {
	name: string;
	email: string;
	phone: string;
	team_name?: string;
}

export interface VerifyPhoneRequest {
	code: string;
}

export interface AuthResponse {
	token: string;
	user: User;
}
