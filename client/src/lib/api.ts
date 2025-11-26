// --- Types ---

export interface ApiResponse<T> {
  status: "success" | "error";
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
}

export interface UserProfile {
  id: string;
  email: string;
  tier: "free" | "premium";
  createdAt: string;
}

export interface Server {
  id: string;
  country: string;
  city: string;
  flag: string;
  ipAddress: string;
  ping: number;
  currentLoad: number;
  tier: string;
  category: string;
  status: string;
}

export interface ConnectionStatus {
  connected: boolean;
  sessionId?: string;
}

export interface ClientSettings {
  stripe?: {
    publishableKey: string | null;
  };
  admob?: {
    appIdAndroid: string | null;
    appIdIos: string | null;
    bannerUnitId: string | null;
    interstitialUnitId: string | null;
    rewardedUnitId: string | null;
  };
  firebase?: {
    apiKey: string | null;
    authDomain: string | null;
    projectId: string | null;
    storageBucket: string | null;
    messagingSenderId: string | null;
    appId: string | null;
    measurementId: string | null;
  };
  revenuecat?: {
    apiKeyAndroid: string | null;
    apiKeyIos: string | null;
  };
}

// --- API Client ---

const API_BASE = "/api/v1";

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const data = await response.json();

  if (data.status === "error") {
    throw new Error(data.error.message || "API request failed");
  }

  return data.data as T;
}

export const api = {
  auth: {
    register: (email: string, passwordHash: string) => 
      request<{ user: UserProfile }>('/auth/register', { 
        method: 'POST', 
        body: JSON.stringify({ email, passwordHash }) 
      }),
      
    login: (email: string, passwordHash: string) => 
      request<{ user: UserProfile }>('/auth/login', { 
        method: 'POST', 
        body: JSON.stringify({ email, passwordHash }) 
      }),
  },

  servers: {
    getAll: () => 
      request<Server[]>('/servers', { method: 'GET' }),
      
    getRecommended: (tier: string = 'free') => 
      request<Server>(`/servers/recommended?tier=${tier}`, { method: 'GET' }),
      
    getStatus: (serverId: string) => 
      request<{ status: string; load: number }>(`/servers/${serverId}/status`, { method: 'GET' }),
  },

  connection: {
    start: (userId: string, serverId: string) => 
      request<{ sessionId: string; config: string }>('/connection/start', { 
        method: 'POST', 
        body: JSON.stringify({ userId, serverId }) 
      }),
      
    stop: (sessionId: string, bytesReceived: number, bytesSent: number) => 
      request<{ message: string }>('/connection/stop', { 
        method: 'POST', 
        body: JSON.stringify({ sessionId, bytesReceived, bytesSent }) 
      }),
      
    getStatus: (userId: string) => 
      request<ConnectionStatus>(`/connection/status?userId=${userId}`, { method: 'GET' }),
  },

  subscription: {
    getUserSubscription: (userId: string) => 
      request<any>(`/user/subscription?userId=${userId}`, { method: 'GET' }),
  },

  user: {
    updateFcmToken: (userId: string, fcmToken: string) =>
      request<{ message: string }>('/user/fcm-token', {
        method: 'POST',
        body: JSON.stringify({ userId, fcmToken })
      }),
  },

  settings: {
    getClientSettings: () =>
      request<ClientSettings>('/settings/client', { method: 'GET' }),
  },

  admin: {
    getSettings: (category: string) => 
      request<any>(`/admin/settings/${category}`, { method: 'GET' }),
      
    updateSettings: (category: string, config: any, enabled: boolean = true) => 
      request<any>('/admin/settings', { 
        method: 'POST', 
        body: JSON.stringify({ category, config, enabled }) 
      }),
  }
};
