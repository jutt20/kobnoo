import { mockServers, mockUser } from "./mockData";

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
  created_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: "month" | "year";
}

export interface ConnectionStatus {
  connected: boolean;
  serverId?: string;
  startTime?: string;
  duration?: number;
  bytesReceived?: number;
  bytesSent?: number;
}

// --- API Client ---

const API_BASE = "/api/v1";

async function mockRequest<T>(endpoint: string, method: string, body?: any): Promise<ApiResponse<T>> {
  console.log(`[API Mock] ${method} ${API_BASE}${endpoint}`, body);
  
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 600));

  return {
    status: "success",
    data: {} as T, // In a real app, this would be the actual data
    timestamp: new Date().toISOString()
  };
}

export const api = {
  auth: {
    register: (data: any) => mockRequest<{ token: string; user: UserProfile }>('/auth/register', 'POST', data),
    login: (data: any) => mockRequest<{ token: string; user: UserProfile }>('/auth/login', 'POST', data),
    social: (provider: string) => mockRequest<{ token: string }>('/auth/social', 'POST', { provider }),
    getProfile: () => mockRequest<UserProfile>('/user/profile', 'GET'),
    updateProfile: (data: any) => mockRequest<UserProfile>('/user/profile', 'PUT', data),
  },

  subscription: {
    getPlans: () => mockRequest<SubscriptionPlan[]>('/subscription/plans', 'GET'),
    validate: (receipt: string) => mockRequest<{ valid: boolean }>('/subscription/validate', 'POST', { receipt }),
    getUserSubscription: () => mockRequest<{ plan: string; expires: string }>('/user/subscription', 'GET'),
    cancelSubscription: () => mockRequest<{ status: string }>('/user/subscription', 'DELETE'),
  },

  servers: {
    getAll: () => mockRequest<typeof mockServers>('/servers', 'GET'),
    getRecommended: () => mockRequest<typeof mockServers[0]>('/servers/recommended', 'GET'),
    getStatus: (id: string) => mockRequest<{ status: 'active' | 'maintenance'; load: number }>(`/servers/${id}/status`, 'GET'),
    getCategories: () => mockRequest<string[]>('/servers/categories', 'GET'),
  },

  connection: {
    start: (serverId: string) => mockRequest<{ config: string }>('/connection/start', 'POST', { serverId }),
    stop: () => mockRequest<{ duration: number }>('/connection/stop', 'POST'),
    getStatus: () => mockRequest<ConnectionStatus>('/connection/status', 'GET'),
    getConfig: () => mockRequest<{ protocol: string; keys: any }>('/connection/config', 'GET'),
  }
};
