import { Flag, Signal, Globe, Shield, Zap, Wifi } from "lucide-react";

export interface Server {
  id: string;
  country: string;
  city: string;
  flag: string; // Emoji for now
  ping: number;
  load: number;
  premium: boolean;
  category: 'streaming' | 'gaming' | 'standard';
}

export const mockServers: Server[] = [
  { id: '1', country: 'United States', city: 'New York', flag: '🇺🇸', ping: 24, load: 45, premium: false, category: 'standard' },
  { id: '2', country: 'United States', city: 'Los Angeles', flag: '🇺🇸', ping: 65, load: 30, premium: true, category: 'streaming' },
  { id: '3', country: 'United Kingdom', city: 'London', flag: '🇬🇧', ping: 110, load: 60, premium: true, category: 'streaming' },
  { id: '4', country: 'Germany', city: 'Frankfurt', flag: '🇩🇪', ping: 120, load: 25, premium: false, category: 'gaming' },
  { id: '5', country: 'Japan', city: 'Tokyo', flag: '🇯🇵', ping: 180, load: 15, premium: true, category: 'gaming' },
  { id: '6', country: 'Singapore', city: 'Singapore', flag: '🇸🇬', ping: 210, load: 40, premium: false, category: 'standard' },
  { id: '7', country: 'Canada', city: 'Toronto', flag: '🇨🇦', ping: 45, load: 20, premium: false, category: 'standard' },
  { id: '8', country: 'Australia', city: 'Sydney', flag: '🇦🇺', ping: 250, load: 10, premium: true, category: 'streaming' },
];

export const mockUser = {
  email: 'user@kobnoo.com',
  plan: 'Premium',
  expires: '2025-12-31',
  status: 'active'
};

export const mockStats = {
  dataUsed: '124.5 GB',
  timeConnected: '48h 12m',
  protectedThreats: 142
};

export const adminStats = [
  { name: 'Total Users', value: '12,450', change: '+12%', icon: Globe },
  { name: 'Active Now', value: '3,240', change: '+5%', icon: Wifi },
  { name: 'Revenue', value: '$45,200', change: '+18%', icon: Shield },
  { name: 'Server Load', value: '42%', change: '-2%', icon: Zap },
];

export const trafficData = [
  { time: '00:00', users: 1200, bandwidth: 450 },
  { time: '04:00', users: 800, bandwidth: 300 },
  { time: '08:00', users: 2400, bandwidth: 1200 },
  { time: '12:00', users: 3800, bandwidth: 2100 },
  { time: '16:00', users: 4200, bandwidth: 2400 },
  { time: '20:00', users: 3600, bandwidth: 1800 },
  { time: '24:00', users: 1800, bandwidth: 900 },
];
