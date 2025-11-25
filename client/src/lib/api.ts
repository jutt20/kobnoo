import { mockServers, mockUser } from "./mockData";

// API Client simulating the backend endpoints defined in the specification

const API_BASE = "/api/v1";

// Generic helper for requests
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  // In a real app, this would fetch from the backend
  // await fetch(`${API_BASE}${endpoint}`, options);
  
  // For this mockup, we simulate network latency and return mock data
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`[API Mock] ${options?.method || 'GET'} ${endpoint}`);
      resolve({} as T);
    }, 500);
  });
}

export const api = {
  auth: {
    register: (email: string, password: string) => 
      request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
      
    login: (email: string, password: string) => 
      request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
      
    socialLogin: (provider: 'google' | 'apple') => 
      request('/auth/social', { method: 'POST', body: JSON.stringify({ provider }) }),
      
    getProfile: () => 
      Promise.resolve(mockUser) // Simulating GET /user/profile
  },

  subscription: {
    getPlans: () => 
      request('/subscription/plans'),
      
    validatePurchase: (receipt: string) => 
      request('/subscription/validate', { method: 'POST', body: JSON.stringify({ receipt }) }),
      
    getStatus: () => 
      Promise.resolve({ plan: 'Premium', expires: '2025-12-31' })
  },

  servers: {
    getAll: () => 
      Promise.resolve(mockServers), // Simulating GET /servers
      
    getRecommended: () => 
      Promise.resolve(mockServers[0]), // Simulating GET /servers/recommended
      
    getStatus: (serverId: string) => 
      Promise.resolve({ id: serverId, status: 'online', load: 45 })
  },

  connection: {
    connect: (serverId: string, protocol: string = 'wireguard') => 
      request('/connection/start', { method: 'POST', body: JSON.stringify({ serverId, protocol }) }),
      
    disconnect: () => 
      request('/connection/stop', { method: 'POST' }),
      
    getStatus: () => 
      Promise.resolve({ connected: true, ip: '104.22.14.2', duration: 120 })
  }
};
