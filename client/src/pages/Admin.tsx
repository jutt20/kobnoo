import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Server, Users, Puzzle, Bell, Settings, LogOut, Shield, Plus, Key, DollarSign, BarChart3, Lock, Eye, EyeOff, Upload, X, Loader2, RefreshCw, ChevronRight, ChevronLeft, User, Trash2, Edit, Globe, Zap, Activity, CreditCard, Palette } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import kobnooLogo from "@assets/generated_images/abstract_shield_logo_for_vpn_app_kòbnoo.png";

interface AdminData {
  id: string;
  email: string;
  name: string;
  role: string;
}

export function Admin() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [adminData, setAdminData] = React.useState<AdminData | null>(null);
  const [activeTab, setActiveTab] = React.useState('dashboard');

  React.useEffect(() => {
    const storedAdmin = localStorage.getItem('kobnoo_admin');
    if (storedAdmin) {
      setAdminData(JSON.parse(storedAdmin));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (admin: AdminData) => {
    localStorage.setItem('kobnoo_admin', JSON.stringify(admin));
    setAdminData(admin);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('kobnoo_admin');
    setAdminData(null);
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-background flex text-foreground font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-sidebar flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-white/5">
          <img src={kobnooLogo} alt="Logo" className="w-8 h-8" />
          <span className="font-display font-bold text-xl tracking-wide text-white">KÒBNOO</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-4 mt-4">Overview</div>
          <NavButton id="dashboard" icon={LayoutDashboard} label="Dashboard" active={activeTab} set={setActiveTab} />
          <NavButton id="analytics" icon={BarChart3} label="Analytics" active={activeTab} set={setActiveTab} />

          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-4 mt-6">Management</div>
          <NavButton id="servers" icon={Server} label="Server Nodes" active={activeTab} set={setActiveTab} />
          <NavButton id="users" icon={Users} label="Users & Access" active={activeTab} set={setActiveTab} />
          <NavButton id="subscriptions" icon={DollarSign} label="Plans & Billing" active={activeTab} set={setActiveTab} />
          
          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-4 mt-6">System</div>
          <NavButton id="api" icon={Key} label="API Controls" active={activeTab} set={setActiveTab} />
          <NavButton id="integrations" icon={Puzzle} label="Integrations & Ads" active={activeTab} set={setActiveTab} />
          <NavButton id="settings" icon={Settings} label="Settings" active={activeTab} set={setActiveTab} />
        </nav>

        <div className="p-4 border-t border-white/5">
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-red-400 hover:text-red-300 hover:bg-red-500/10"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" />
            Logout Admin
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-black/20">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-background/50 backdrop-blur sticky top-0 z-10">
          <h2 className="font-display font-bold text-lg capitalize flex items-center gap-2">
             {activeTab.replace('-', ' ')}
             <Badge variant="outline" className="ml-2 text-xs font-normal bg-primary/10 text-primary border-primary/20">Admin Access</Badge>
          </h2>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-full relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
            </Button>
            <div className="flex items-center gap-3 pl-4 border-l border-white/5">
               <div className="text-right hidden md:block">
                  <div className="text-sm font-bold text-white" data-testid="text-admin-name">{adminData?.name || 'Admin User'}</div>
                  <div className="text-xs text-muted-foreground capitalize">{adminData?.role?.replace('_', ' ') || 'Admin'}</div>
               </div>
               <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary ring-2 ring-white/10" />
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'servers' && <ServersView />}
          {activeTab === 'integrations' && <IntegrationsView />}
          {activeTab === 'users' && <UsersView />}
          {activeTab === 'api' && <ApiView />}
          {activeTab === 'subscriptions' && <SubscriptionsView />}
          {activeTab === 'settings' && <SettingsView adminData={adminData} onAdminUpdate={setAdminData} />}
          {activeTab === 'analytics' && <AnalyticsView />}
        </div>
      </main>
    </div>
  );
}

function NavButton({ id, icon: Icon, label, active, set }: any) {
   return (
      <Button
        variant="ghost"
        className={`w-full justify-start gap-3 ${active === id ? 'bg-primary/10 text-primary border-r-2 border-primary rounded-r-none' : 'text-muted-foreground hover:text-white'}`}
        onClick={() => set(id)}
      >
        <Icon className="w-4 h-4" />
        {label}
      </Button>
   );
}

function AdminLogin({ onLogin }: { onLogin: (admin: AdminData) => void }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/v1/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const result = await response.json();

      if (result.status === 'success') {
        onLogin(result.data.admin);
      } else {
        setError(result.error?.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md glass-panel border-white/10 bg-card/80 backdrop-blur-xl relative z-10">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-primary to-secondary rounded-2xl flex items-center justify-center">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-display text-white">Admin Login</CardTitle>
            <CardDescription className="text-muted-foreground">
              Enter your credentials to access the control panel
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-white">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@kobnoo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-zinc-900/50 border-white/10 focus:border-primary"
                required
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-white">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-zinc-900/50 border-white/10 focus:border-primary pr-10"
                  required
                  data-testid="input-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
                </Button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-medium"
              disabled={isLoading}
              data-testid="button-login"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <p className="text-xs text-muted-foreground">
              Kòbnoo VPN Admin Panel v1.0
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* --- VIEW COMPONENTS --- */

function DashboardView() {
  const [overview, setOverview] = React.useState<any>(null);
  const [serverUsage, setServerUsage] = React.useState<any[]>([]);
  const [recentActivity, setRecentActivity] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [overviewRes, serverRes, activityRes] = await Promise.all([
          fetch('/api/v1/admin/analytics/overview'),
          fetch('/api/v1/admin/analytics/server-usage'),
          fetch('/api/v1/admin/analytics/activity?limit=5')
        ]);
        
        const [overviewData, serverData, activityData] = await Promise.all([
          overviewRes.json(),
          serverRes.json(),
          activityRes.json()
        ]);
        
        if (overviewData.status === 'success') setOverview(overviewData.data);
        if (serverData.status === 'success') setServerUsage(serverData.data);
        if (activityData.status === 'success') setRecentActivity(activityData.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      }
      setLoading(false);
    };
    fetchDashboardData();
  }, []);

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: string) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-US', { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = overview ? [
    { name: 'Total Users', value: overview.totalUsers.toLocaleString(), icon: Users, change: `+${overview.newUsersToday} today` },
    { name: 'Active Sessions', value: overview.activeSessions.toLocaleString(), icon: Activity, change: 'Active now' },
    { name: 'Total Servers', value: overview.totalServers.toLocaleString(), icon: Server, change: `${overview.onlineServers} online` },
    { name: 'Bandwidth Used', value: formatBytes(overview.totalBandwidth), icon: Zap, change: 'All time' },
  ] : [];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <Card key={idx} className="glass-panel border-white/5 bg-card/50">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{stat.name}</p>
                <h3 className="text-2xl font-display font-bold text-white">{stat.value}</h3>
                <span className="text-xs text-green-400">{stat.change}</span>
              </div>
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <stat.icon className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-2 glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Server Load Distribution</CardTitle>
            <CardDescription>Current load across VPN servers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[300px] overflow-y-auto">
              {serverUsage.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No server data available</p>
              ) : serverUsage.map((server) => (
                <div key={server.serverId} className="flex items-center gap-4">
                  <span className="text-lg">{server.flag}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white">{server.city}, {server.country}</span>
                      <span className="text-muted-foreground">{server.sessionCount} sessions</span>
                    </div>
                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${server.currentLoad < 50 ? 'bg-green-500' : server.currentLoad < 80 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                        style={{ width: `${server.currentLoad}%` }} 
                      />
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground w-12 text-right">{server.currentLoad}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Recent Activity</CardTitle>
            <CardDescription>Latest user actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No recent activity</p>
              ) : recentActivity.map((activity, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-3 border-b border-white/5 last:border-0">
                  <div className={`w-2 h-2 mt-2 rounded-full ${
                    activity.type === 'registration' ? 'bg-green-500' :
                    activity.type === 'login' ? 'bg-blue-500' :
                    activity.type === 'session_start' ? 'bg-cyan-500' :
                    activity.type === 'subscription' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{activity.userEmail || 'Unknown user'}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {activity.type.replace('_', ' ')} - {activity.details}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(activity.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function IntegrationsView() {
  const [stripeConfig, setStripeConfig] = React.useState({
    publishableKey: '',
    secretKey: '',
    webhookSecret: '',
    enabled: true
  });
  const [admobConfig, setAdmobConfig] = React.useState({
    appIdAndroid: '',
    appIdIos: '',
    bannerUnitId: '',
    interstitialUnitId: '',
    rewardedUnitId: '',
    enabled: true
  });
  const [firebaseConfig, setFirebaseConfig] = React.useState({
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
    measurementId: '',
    serverKey: '',
    enabled: true
  });
  const [revenuecatConfig, setRevenuecatConfig] = React.useState({
    apiKeyAndroid: '',
    apiKeyIos: '',
    sharedSecret: '',
    enabled: true
  });
  const [pushNotification, setPushNotification] = React.useState({
    title: '',
    body: '',
    topic: 'all'
  });
  const [loading, setLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState('');

  React.useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch('/api/v1/admin/settings');
        const data = await res.json();
        if (data.status === 'success' && data.data) {
          const settings = data.data;
          if (settings.stripe) {
            setStripeConfig({
              publishableKey: settings.stripe.publishableKey || '',
              secretKey: settings.stripe.secretKey || '',
              webhookSecret: settings.stripe.webhookSecret || '',
              enabled: settings.stripe.enabled !== false
            });
          }
          if (settings.admob) {
            setAdmobConfig({
              appIdAndroid: settings.admob.appIdAndroid || '',
              appIdIos: settings.admob.appIdIos || '',
              bannerUnitId: settings.admob.bannerUnitId || '',
              interstitialUnitId: settings.admob.interstitialUnitId || '',
              rewardedUnitId: settings.admob.rewardedUnitId || '',
              enabled: settings.admob.enabled !== false
            });
          }
          if (settings.firebase) {
            setFirebaseConfig({
              apiKey: settings.firebase.apiKey || '',
              authDomain: settings.firebase.authDomain || '',
              projectId: settings.firebase.projectId || '',
              storageBucket: settings.firebase.storageBucket || '',
              messagingSenderId: settings.firebase.messagingSenderId || '',
              appId: settings.firebase.appId || '',
              measurementId: settings.firebase.measurementId || '',
              serverKey: settings.firebase.serverKey || '',
              enabled: settings.firebase.enabled !== false
            });
          }
          if (settings.revenuecat) {
            setRevenuecatConfig({
              apiKeyAndroid: settings.revenuecat.apiKeyAndroid || '',
              apiKeyIos: settings.revenuecat.apiKeyIos || '',
              sharedSecret: settings.revenuecat.sharedSecret || '',
              enabled: settings.revenuecat.enabled !== false
            });
          }
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
      setLoading(false);
    };
    loadSettings();
  }, []);

  const saveConfig = async (category: string, config: any, enabled: boolean) => {
    setIsSaving(true);
    setSaveMessage('');
    try {
      const response = await fetch('/api/v1/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, config: { ...config, enabled } })
      });
      const result = await response.json();
      if (result.status === 'success') {
        setSaveMessage(`${category} settings saved successfully!`);
        setTimeout(() => setSaveMessage(''), 3000);
      } else {
        setSaveMessage(result.error?.message || 'Failed to save settings');
      }
    } catch (error) {
      setSaveMessage('Failed to save settings');
    }
    setIsSaving(false);
  };

  const sendPushNotification = async () => {
    try {
      const response = await fetch('/api/v1/admin/push-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pushNotification.title,
          body: pushNotification.body,
          topic: pushNotification.topic
        })
      });
      const result = await response.json();
      if (result.status === 'success') {
        setSaveMessage('Push notification sent successfully!');
        setPushNotification({ title: '', body: '', topic: 'all' });
        setTimeout(() => setSaveMessage(''), 3000);
      } else {
        setSaveMessage(result.error?.message || 'Failed to send notification');
      }
    } catch (error) {
      setSaveMessage('Failed to send push notification');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {saveMessage && (
        <div className={`p-4 rounded-lg ${saveMessage.includes('success') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
          {saveMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stripe Configuration */}
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#635BFF]/10 rounded-lg">
                  <DollarSign className="w-6 h-6 text-[#635BFF]" />
                </div>
                <div>
                  <CardTitle className="text-white">Stripe Payments</CardTitle>
                  <CardDescription>Payment gateway configuration</CardDescription>
                </div>
              </div>
              <Switch checked={stripeConfig.enabled} onCheckedChange={(v) => setStripeConfig({...stripeConfig, enabled: v})} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Publishable Key</Label>
              <Input 
                placeholder="pk_live_..." 
                value={stripeConfig.publishableKey}
                onChange={(e) => setStripeConfig({...stripeConfig, publishableKey: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label>Secret Key</Label>
              <Input 
                type="password" 
                placeholder="sk_live_..." 
                value={stripeConfig.secretKey}
                onChange={(e) => setStripeConfig({...stripeConfig, secretKey: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label>Webhook Secret</Label>
              <Input 
                type="password" 
                placeholder="whsec_..." 
                value={stripeConfig.webhookSecret}
                onChange={(e) => setStripeConfig({...stripeConfig, webhookSecret: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <Button 
              className="w-full bg-[#635BFF] hover:bg-[#635BFF]/90 text-white"
              onClick={() => saveConfig('stripe', stripeConfig, stripeConfig.enabled)}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Stripe Config'}
            </Button>
          </CardContent>
        </Card>

        {/* AdMob Configuration */}
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#EA4335]/10 rounded-lg">
                  <Shield className="w-6 h-6 text-[#EA4335]" />
                </div>
                <div>
                  <CardTitle className="text-white">Google AdMob</CardTitle>
                  <CardDescription>Mobile ads monetization</CardDescription>
                </div>
              </div>
              <Switch checked={admobConfig.enabled} onCheckedChange={(v) => setAdmobConfig({...admobConfig, enabled: v})} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>App ID (Android)</Label>
                <Input 
                  placeholder="ca-app-pub-..." 
                  value={admobConfig.appIdAndroid}
                  onChange={(e) => setAdmobConfig({...admobConfig, appIdAndroid: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>App ID (iOS)</Label>
                <Input 
                  placeholder="ca-app-pub-..." 
                  value={admobConfig.appIdIos}
                  onChange={(e) => setAdmobConfig({...admobConfig, appIdIos: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Banner Unit ID</Label>
              <Input 
                placeholder="ca-app-pub-.../banner" 
                value={admobConfig.bannerUnitId}
                onChange={(e) => setAdmobConfig({...admobConfig, bannerUnitId: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Interstitial Unit ID</Label>
                <Input 
                  placeholder="ca-app-pub-.../interstitial" 
                  value={admobConfig.interstitialUnitId}
                  onChange={(e) => setAdmobConfig({...admobConfig, interstitialUnitId: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Rewarded Unit ID</Label>
                <Input 
                  placeholder="ca-app-pub-.../rewarded" 
                  value={admobConfig.rewardedUnitId}
                  onChange={(e) => setAdmobConfig({...admobConfig, rewardedUnitId: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
            </div>
            <Button 
              className="w-full bg-[#EA4335] hover:bg-[#EA4335]/90 text-white"
              onClick={() => saveConfig('admob', admobConfig, admobConfig.enabled)}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save AdMob Config'}
            </Button>
          </CardContent>
        </Card>

        {/* RevenueCat Configuration */}
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#FF6347]/10 rounded-lg">
                  <Key className="w-6 h-6 text-[#FF6347]" />
                </div>
                <div>
                  <CardTitle className="text-white">RevenueCat</CardTitle>
                  <CardDescription>In-app purchases & subscriptions</CardDescription>
                </div>
              </div>
              <Switch checked={revenuecatConfig.enabled} onCheckedChange={(v) => setRevenuecatConfig({...revenuecatConfig, enabled: v})} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Public API Key (Android)</Label>
              <Input 
                placeholder="goog_..." 
                value={revenuecatConfig.apiKeyAndroid}
                onChange={(e) => setRevenuecatConfig({...revenuecatConfig, apiKeyAndroid: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label>Public API Key (iOS)</Label>
              <Input 
                placeholder="appl_..." 
                value={revenuecatConfig.apiKeyIos}
                onChange={(e) => setRevenuecatConfig({...revenuecatConfig, apiKeyIos: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label>Shared Secret (App Store Connect)</Label>
              <Input 
                type="password"
                placeholder="Your shared secret..." 
                value={revenuecatConfig.sharedSecret}
                onChange={(e) => setRevenuecatConfig({...revenuecatConfig, sharedSecret: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <Button 
              className="w-full bg-[#FF6347] hover:bg-[#FF6347]/90 text-white"
              onClick={() => saveConfig('revenuecat', revenuecatConfig, revenuecatConfig.enabled)}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save RevenueCat Config'}
            </Button>
          </CardContent>
        </Card>

        {/* Push Notification Sender */}
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#4CAF50]/10 rounded-lg">
                <Bell className="w-6 h-6 text-[#4CAF50]" />
              </div>
              <div>
                <CardTitle className="text-white">Send Push Notification</CardTitle>
                <CardDescription>Broadcast messages to app users</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Notification Title</Label>
              <Input 
                placeholder="Enter notification title..." 
                value={pushNotification.title}
                onChange={(e) => setPushNotification({...pushNotification, title: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label>Message Body</Label>
              <Input 
                placeholder="Enter notification message..." 
                value={pushNotification.body}
                onChange={(e) => setPushNotification({...pushNotification, body: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label>Topic / Target</Label>
              <Input 
                placeholder="all (or specific topic)" 
                value={pushNotification.topic}
                onChange={(e) => setPushNotification({...pushNotification, topic: e.target.value})}
                className="bg-zinc-900/50 border-white/10" 
              />
            </div>
            <Button 
              className="w-full bg-[#4CAF50] hover:bg-[#4CAF50]/90 text-white"
              onClick={sendPushNotification}
              disabled={!pushNotification.title || !pushNotification.body}
            >
              Send Push Notification
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Firebase Configuration - Full Width */}
      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#FFCA28]/10 rounded-lg">
                <Puzzle className="w-6 h-6 text-[#FFCA28]" />
              </div>
              <div>
                <CardTitle className="text-white">Firebase Configuration</CardTitle>
                <CardDescription>Authentication, Analytics & Push Notifications</CardDescription>
              </div>
            </div>
            <Switch checked={firebaseConfig.enabled} onCheckedChange={(v) => setFirebaseConfig({...firebaseConfig, enabled: v})} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>API Key</Label>
                <Input 
                  placeholder="AIzaSy..." 
                  value={firebaseConfig.apiKey}
                  onChange={(e) => setFirebaseConfig({...firebaseConfig, apiKey: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Auth Domain</Label>
                <Input 
                  placeholder="your-app.firebaseapp.com" 
                  value={firebaseConfig.authDomain}
                  onChange={(e) => setFirebaseConfig({...firebaseConfig, authDomain: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Project ID</Label>
                <Input 
                  placeholder="your-project-id" 
                  value={firebaseConfig.projectId}
                  onChange={(e) => setFirebaseConfig({...firebaseConfig, projectId: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Storage Bucket</Label>
                <Input 
                  placeholder="your-app.appspot.com" 
                  value={firebaseConfig.storageBucket}
                  onChange={(e) => setFirebaseConfig({...firebaseConfig, storageBucket: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Messaging Sender ID</Label>
                <Input 
                  placeholder="1234567890" 
                  value={firebaseConfig.messagingSenderId}
                  onChange={(e) => setFirebaseConfig({...firebaseConfig, messagingSenderId: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>App ID</Label>
                <Input 
                  placeholder="1:1234567890:web:abc123" 
                  value={firebaseConfig.appId}
                  onChange={(e) => setFirebaseConfig({...firebaseConfig, appId: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Measurement ID (Analytics)</Label>
                <Input 
                  placeholder="G-XXXXXXXXXX" 
                  value={firebaseConfig.measurementId}
                  onChange={(e) => setFirebaseConfig({...firebaseConfig, measurementId: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>FCM Server Key (for Push Notifications)</Label>
                <Input 
                  type="password"
                  placeholder="AAAA..." 
                  value={firebaseConfig.serverKey}
                  onChange={(e) => setFirebaseConfig({...firebaseConfig, serverKey: e.target.value})}
                  className="bg-zinc-900/50 border-white/10" 
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Server key is required to send push notifications from the admin panel. Find it in Firebase Console &gt; Project Settings &gt; Cloud Messaging.
              </p>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-4">
            <Button variant="ghost" className="hover:bg-white/5">Test Connection</Button>
            <Button 
              className="bg-[#FFCA28] hover:bg-[#FFCA28]/90 text-black font-medium"
              onClick={() => saveConfig('firebase', firebaseConfig, firebaseConfig.enabled)}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Firebase Config'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ServersView() {
  const [servers, setServers] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [editingServer, setEditingServer] = React.useState<any>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  
  const [formData, setFormData] = React.useState({
    id: '',
    country: '',
    city: '',
    flag: '',
    ipAddress: '',
    capacity: 1000,
    currentLoad: 0,
    tier: 'free',
    category: 'standard',
    status: 'active',
    ping: 50
  });

  const fetchServers = async () => {
    try {
      const res = await fetch('/api/v1/servers');
      const data = await res.json();
      if (data.status === 'success') {
        setServers(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch servers:', error);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchServers();
  }, []);

  const handleSubmit = async () => {
    try {
      const url = editingServer 
        ? `/api/v1/admin/servers/${editingServer.id}`
        : '/api/v1/admin/servers';
      const method = editingServer ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        fetchServers();
        setShowAddModal(false);
        setEditingServer(null);
        resetForm();
      }
    } catch (error) {
      console.error('Failed to save server:', error);
    }
  };

  const deleteServer = async (id: string) => {
    if (!confirm('Are you sure you want to delete this server?')) return;
    try {
      const res = await fetch(`/api/v1/admin/servers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchServers();
    } catch (error) {
      console.error('Failed to delete server:', error);
    }
  };

  const updateServerStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/v1/admin/servers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchServers();
    } catch (error) {
      console.error('Failed to update server:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      country: '',
      city: '',
      flag: '',
      ipAddress: '',
      capacity: 1000,
      currentLoad: 0,
      tier: 'free',
      category: 'standard',
      status: 'active',
      ping: 50
    });
  };

  const openEditModal = (server: any) => {
    setFormData(server);
    setEditingServer(server);
    setShowAddModal(true);
  };

  const filteredServers = servers.filter(s => 
    s.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Input 
            placeholder="Search servers..." 
            className="w-64 bg-zinc-900/50 border-white/10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Button variant="outline" className="border-white/10" onClick={fetchServers}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <Button 
          className="bg-primary text-primary-foreground"
          onClick={() => { resetForm(); setEditingServer(null); setShowAddModal(true); }}
        >
          <Plus className="w-4 h-4 mr-2" /> Add Server
        </Button>
      </div>

      <div className="glass-panel border-white/5 bg-card/50 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-muted-foreground uppercase text-xs tracking-wider font-medium">
            <tr>
              <th className="p-4">Region</th>
              <th className="p-4">IP Address</th>
              <th className="p-4">Load</th>
              <th className="p-4">Tier</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredServers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  <Server className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No servers found</p>
                </td>
              </tr>
            ) : filteredServers.map(server => (
              <tr key={server.id} className="hover:bg-white/5 transition-colors">
                <td className="p-4 flex items-center gap-2">
                  <span className="text-lg">{server.flag}</span>
                  <div>
                    <div className="text-white font-medium">{server.city}, {server.country}</div>
                    <div className="text-xs text-muted-foreground capitalize">{server.category}</div>
                  </div>
                </td>
                <td className="p-4 font-mono text-muted-foreground">{server.ipAddress}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${server.currentLoad < 50 ? 'bg-green-500' : server.currentLoad < 80 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                        style={{ width: `${server.currentLoad}%` }} 
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">{server.currentLoad}%</span>
                  </div>
                </td>
                <td className="p-4">
                  <Badge variant="outline" className={server.tier === 'premium' ? 'text-yellow-500 border-yellow-500/30' : 'text-zinc-400 border-zinc-700'}>
                    {server.tier}
                  </Badge>
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    server.status === 'active' 
                      ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                      : server.status === 'maintenance'
                      ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                      : 'bg-red-500/10 text-red-500 border border-red-500/20'
                  }`}>
                    {server.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => openEditModal(server)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    {server.status === 'active' ? (
                      <Button variant="ghost" size="sm" onClick={() => updateServerStatus(server.id, 'maintenance')} className="text-yellow-500">
                        Pause
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" onClick={() => updateServerStatus(server.id, 'active')} className="text-green-500">
                        Activate
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => deleteServer(server.id)} className="text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-lg glass-panel border-white/10 bg-card">
            <CardHeader>
              <CardTitle className="text-white">{editingServer ? 'Edit Server' : 'Add New Server'}</CardTitle>
              <CardDescription>Configure VPN server details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Server ID</Label>
                  <Input 
                    value={formData.id} 
                    onChange={(e) => setFormData({...formData, id: e.target.value})}
                    disabled={!!editingServer}
                    placeholder="e.g., us-east-1"
                    className="bg-zinc-900/50 border-white/10"
                  />
                </div>
                <div>
                  <Label>Flag Emoji</Label>
                  <Input 
                    value={formData.flag} 
                    onChange={(e) => setFormData({...formData, flag: e.target.value})}
                    placeholder="🇺🇸"
                    className="bg-zinc-900/50 border-white/10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Country</Label>
                  <Input 
                    value={formData.country} 
                    onChange={(e) => setFormData({...formData, country: e.target.value})}
                    placeholder="United States"
                    className="bg-zinc-900/50 border-white/10"
                  />
                </div>
                <div>
                  <Label>City</Label>
                  <Input 
                    value={formData.city} 
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    placeholder="New York"
                    className="bg-zinc-900/50 border-white/10"
                  />
                </div>
              </div>
              <div>
                <Label>IP Address</Label>
                <Input 
                  value={formData.ipAddress} 
                  onChange={(e) => setFormData({...formData, ipAddress: e.target.value})}
                  placeholder="104.22.11.1"
                  className="bg-zinc-900/50 border-white/10"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Tier</Label>
                  <select 
                    value={formData.tier}
                    onChange={(e) => setFormData({...formData, tier: e.target.value})}
                    className="w-full h-10 px-3 rounded-md bg-zinc-900/50 border border-white/10 text-white"
                  >
                    <option value="free">Free</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
                <div>
                  <Label>Category</Label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full h-10 px-3 rounded-md bg-zinc-900/50 border border-white/10 text-white"
                  >
                    <option value="standard">Standard</option>
                    <option value="streaming">Streaming</option>
                    <option value="gaming">Gaming</option>
                  </select>
                </div>
                <div>
                  <Label>Status</Label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full h-10 px-3 rounded-md bg-zinc-900/50 border border-white/10 text-white"
                  >
                    <option value="active">Active</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Capacity</Label>
                  <Input 
                    type="number"
                    value={formData.capacity} 
                    onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
                    className="bg-zinc-900/50 border-white/10"
                  />
                </div>
                <div>
                  <Label>Ping (ms)</Label>
                  <Input 
                    type="number"
                    value={formData.ping} 
                    onChange={(e) => setFormData({...formData, ping: parseInt(e.target.value)})}
                    className="bg-zinc-900/50 border-white/10"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => { setShowAddModal(false); setEditingServer(null); }}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleSubmit}>
                  {editingServer ? 'Update Server' : 'Add Server'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function UsersView() {
  const [users, setUsers] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedUser, setSelectedUser] = React.useState<any>(null);
  const [userDetails, setUserDetails] = React.useState<any>(null);
  const [detailsLoading, setDetailsLoading] = React.useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/v1/admin/users');
      const data = await res.json();
      if (data.status === 'success') {
        setUsers(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchUsers();
  }, []);

  const viewUserDetails = async (userId: string) => {
    setDetailsLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/users/${userId}`);
      const data = await res.json();
      if (data.status === 'success') {
        setUserDetails(data.data);
        setSelectedUser(userId);
      }
    } catch (error) {
      console.error('Failed to fetch user details:', error);
    }
    setDetailsLoading(false);
  };

  const updateUserTier = async (userId: string, tier: string) => {
    try {
      const res = await fetch(`/api/v1/admin/users/${userId}/tier`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier })
      });
      if (res.ok) {
        fetchUsers();
        if (selectedUser === userId) viewUserDetails(userId);
      }
    } catch (error) {
      console.error('Failed to update tier:', error);
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      const res = await fetch(`/api/v1/admin/users/${userId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchUsers();
        if (selectedUser === userId) {
          setSelectedUser(null);
          setUserDetails(null);
        }
      }
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-white">Registered Users ({users.length})</h3>
        <Button variant="outline" onClick={fetchUsers}><RefreshCw className="w-4 h-4 mr-2" /> Refresh</Button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="glass-panel border-white/5 bg-card/50">
            <CardContent className="p-0">
              <div className="divide-y divide-white/5 max-h-[600px] overflow-y-auto">
                {users.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No users registered yet</p>
                  </div>
                ) : users.map((user) => (
                  <div 
                    key={user.id} 
                    className={`p-4 flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer ${selectedUser === user.id ? 'bg-primary/10 border-l-2 border-primary' : ''}`}
                    onClick={() => viewUserDetails(user.id)}
                    data-testid={`user-row-${user.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/30 to-secondary/30 flex items-center justify-center text-white font-bold">
                        {user.email?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-white">{user.email}</div>
                        <div className="text-xs text-muted-foreground">
                          Joined: {formatDate(user.createdAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge 
                        variant="outline" 
                        className={user.tier === 'premium' ? "text-yellow-500 border-yellow-500/30 bg-yellow-500/10" : "text-zinc-400 border-zinc-700"}
                      >
                        {user.tier === 'premium' ? 'Premium' : 'Free'}
                      </Badge>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          {detailsLoading ? (
            <Card className="glass-panel border-white/5 bg-card/50">
              <CardContent className="flex items-center justify-center h-64">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </CardContent>
            </Card>
          ) : userDetails ? (
            <Card className="glass-panel border-white/5 bg-card/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <User className="w-5 h-5" />
                  User Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-muted-foreground text-xs">Email</Label>
                  <p className="text-white font-medium">{userDetails.user.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Account Tier</Label>
                  <div className="flex gap-2 mt-1">
                    <Button 
                      size="sm" 
                      variant={userDetails.user.tier === 'free' ? 'default' : 'outline'}
                      onClick={() => updateUserTier(userDetails.user.id, 'free')}
                    >
                      Free
                    </Button>
                    <Button 
                      size="sm" 
                      variant={userDetails.user.tier === 'premium' ? 'default' : 'outline'}
                      onClick={() => updateUserTier(userDetails.user.id, 'premium')}
                    >
                      Premium
                    </Button>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Member Since</Label>
                  <p className="text-white">{formatDate(userDetails.user.createdAt)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Last Login</Label>
                  <p className="text-white">{formatDate(userDetails.user.lastLogin)}</p>
                </div>
                
                <Separator className="bg-white/10" />
                
                <div>
                  <Label className="text-muted-foreground text-xs">Subscription</Label>
                  {userDetails.subscription ? (
                    <div className="mt-1 p-3 bg-zinc-900/50 rounded-lg border border-white/5">
                      <div className="flex justify-between">
                        <span className="text-white capitalize">{userDetails.subscription.plan.replace('_', ' ')}</span>
                        <Badge variant={userDetails.subscription.status === 'active' ? 'default' : 'secondary'}>
                          {userDetails.subscription.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Expires: {formatDate(userDetails.subscription.expiresAt)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No active subscription</p>
                  )}
                </div>

                <div>
                  <Label className="text-muted-foreground text-xs">Total Bandwidth Used</Label>
                  <div className="flex gap-4 mt-1">
                    <span className="text-green-400">↓ {formatBytes(userDetails.totalBandwidth.received)}</span>
                    <span className="text-blue-400">↑ {formatBytes(userDetails.totalBandwidth.sent)}</span>
                  </div>
                </div>

                <div>
                  <Label className="text-muted-foreground text-xs">VPN Sessions ({userDetails.sessions.length})</Label>
                  <div className="mt-1 max-h-32 overflow-y-auto space-y-1">
                    {userDetails.sessions.slice(0, 5).map((session: any) => (
                      <div key={session.id} className="text-xs p-2 bg-zinc-900/50 rounded border border-white/5">
                        <span className="text-white">Server {session.serverId}</span>
                        <span className="text-muted-foreground ml-2">{formatDate(session.startTime)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={() => deleteUser(userDetails.user.id)}
                  data-testid="btn-delete-user"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete User
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="glass-panel border-white/5 bg-card/50">
              <CardContent className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <User className="w-12 h-12 mb-2 opacity-50" />
                <p>Select a user to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function ApiView() {
   return (
      <div className="space-y-6">
         <Card className="glass-panel border-white/5 bg-card/50">
            <CardHeader>
               <CardTitle className="text-white">API Keys</CardTitle>
               <CardDescription>Manage access keys for client applications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center gap-2">
                  <div className="flex-1 bg-zinc-900 p-3 rounded-md font-mono text-sm text-muted-foreground truncate border border-white/10">
                     pk_live_51Mz9J2K3L4M5N6O7P8Q9R0S1T2U3V4W5X6Y7Z8
                  </div>
                  <Button variant="outline" size="icon"><Settings className="w-4 h-4" /></Button>
               </div>
               <Button className="w-full" variant="secondary">Generate New Key</Button>
            </CardContent>
         </Card>

         <Card className="glass-panel border-white/5 bg-card/50">
            <CardHeader>
               <CardTitle className="text-white">Endpoint Health</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="space-y-3">
                  {[
                     { path: '/api/v1/auth/login', status: 200, lat: '45ms' },
                     { path: '/api/v1/servers/list', status: 200, lat: '120ms' },
                     { path: '/api/v1/connect/handshake', status: 200, lat: '85ms' },
                     { path: '/api/v1/user/profile', status: 200, lat: '55ms' },
                  ].map((ep, i) => (
                     <div key={i} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-green-500"></span>
                           <span className="font-mono text-muted-foreground">{ep.path}</span>
                        </div>
                        <div className="flex items-center gap-4">
                           <span className="text-green-500 font-bold">{ep.status}</span>
                           <span className="text-muted-foreground w-12 text-right">{ep.lat}</span>
                        </div>
                     </div>
                  ))}
               </div>
            </CardContent>
         </Card>
      </div>
   )
}

function SubscriptionsView() {
  const [subscriptions, setSubscriptions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [stats, setStats] = React.useState<{plan: string; count: number; revenue: number}[]>([]);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const [subsRes, statsRes] = await Promise.all([
        fetch('/api/v1/admin/subscriptions'),
        fetch('/api/v1/admin/analytics/subscriptions')
      ]);
      const [subsData, statsData] = await Promise.all([subsRes.json(), statsRes.json()]);
      if (subsData.status === 'success') setSubscriptions(subsData.data);
      if (statsData.status === 'success') setStats(statsData.data);
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchSubscriptions();
  }, []);

  const updateSubscription = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/v1/admin/subscriptions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchSubscriptions();
    } catch (error) {
      console.error('Failed to update subscription:', error);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const planPrices: Record<string, string> = {
    'free': '$0',
    'premium_monthly': '$9.99',
    'premium_yearly': '$89.99'
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-white">Subscription Management</h3>
        <Button variant="outline" onClick={fetchSubscriptions}>
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { name: 'Free Tier', plan: 'free', price: '$0', icon: Users },
          { name: 'Premium Monthly', plan: 'premium_monthly', price: '$9.99', icon: CreditCard },
          { name: 'Premium Yearly', plan: 'premium_yearly', price: '$89.99', icon: DollarSign },
        ].map((tier, i) => {
          const tierStats = stats.find(s => s.plan === tier.plan);
          return (
            <Card key={i} className={`glass-panel border-white/5 bg-card/50 ${i === 1 ? 'border-primary/50 ring-1 ring-primary/20' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <tier.icon className="w-5 h-5 text-primary" />
                  <CardTitle className="text-white">{tier.name}</CardTitle>
                </div>
                <CardDescription>{tierStats?.count || 0} subscribers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white mb-2">
                  {tier.price}<span className="text-sm font-normal text-muted-foreground">/mo</span>
                </div>
                {tierStats && tierStats.revenue > 0 && (
                  <p className="text-sm text-green-400">
                    ${tierStats.revenue.toFixed(2)} MRR
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <CardTitle className="text-white">Active Subscriptions</CardTitle>
          <CardDescription>Manage user subscriptions and billing</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
            {subscriptions.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <CreditCard className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No subscriptions yet</p>
              </div>
            ) : subscriptions.map((sub) => (
              <div key={sub.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/30 to-secondary/30 flex items-center justify-center text-white">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-medium text-white">{sub.userEmail}</div>
                    <div className="text-xs text-muted-foreground">
                      {sub.plan.replace('_', ' ')} - Started {formatDate(sub.startDate)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <Badge 
                      variant={sub.status === 'active' ? 'default' : sub.status === 'cancelled' ? 'destructive' : 'secondary'}
                      className={sub.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' : ''}
                    >
                      {sub.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      Expires: {formatDate(sub.expiresAt)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {sub.status === 'active' && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => updateSubscription(sub.id, 'cancelled')}
                        className="text-red-400 hover:text-red-300"
                      >
                        Cancel
                      </Button>
                    )}
                    {sub.status === 'cancelled' && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => updateSubscription(sub.id, 'active')}
                        className="text-green-400 hover:text-green-300"
                      >
                        Reactivate
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsView({ adminData, onAdminUpdate }: { adminData: any; onAdminUpdate: (data: any) => void }) {
  const [settingsTab, setSettingsTab] = React.useState<'account' | 'branding'>('account');
  const [profileData, setProfileData] = React.useState({
    name: adminData?.name || '',
    email: adminData?.email || ''
  });
  const [passwordData, setPasswordData] = React.useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);
  const [isSavingPassword, setIsSavingPassword] = React.useState(false);
  const [message, setMessage] = React.useState<{type: 'success' | 'error'; text: string} | null>(null);

  React.useEffect(() => {
    if (adminData) {
      setProfileData({
        name: adminData.name || '',
        email: adminData.email || ''
      });
    }
  }, [adminData]);

  const saveProfile = async () => {
    if (!adminData?.id) return;
    
    if (!profileData.email || !profileData.email.includes('@')) {
      setMessage({ type: 'error', text: 'Please enter a valid email address' });
      return;
    }
    
    setIsSavingProfile(true);
    setMessage(null);
    try {
      const payload: any = { adminId: adminData.id };
      if (profileData.name && profileData.name.trim()) payload.name = profileData.name.trim();
      if (profileData.email && profileData.email.trim()) payload.email = profileData.email.trim();
      
      const res = await fetch('/api/v1/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setIsSavingProfile(false);
      if (data.status === 'success') {
        const updatedAdmin = { ...adminData, name: data.data.admin.name, email: data.data.admin.email };
        localStorage.setItem('kobnoo_admin', JSON.stringify(updatedAdmin));
        onAdminUpdate(updatedAdmin);
        setProfileData({ name: data.data.admin.name || '', email: data.data.admin.email || '' });
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error?.message || 'Failed to update profile' });
      }
    } catch (error: any) {
      setIsSavingProfile(false);
      setMessage({ type: 'error', text: error?.message || 'Failed to update profile. Please try again.' });
    }
  };

  const changePassword = async () => {
    if (!adminData?.id) return;
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }
    
    setIsSavingPassword(true);
    setMessage(null);
    try {
      const res = await fetch('/api/v1/admin/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminId: adminData.id,
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });
      const data = await res.json();
      setIsSavingPassword(false);
      if (data.status === 'success') {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setMessage({ type: 'error', text: data.error?.message || 'Failed to change password' });
      }
    } catch (error: any) {
      setIsSavingPassword(false);
      setMessage({ type: 'error', text: error?.message || 'Failed to change password. Please try again.' });
    }
  };

  if (settingsTab === 'branding') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => setSettingsTab('account')}
            className="text-muted-foreground hover:text-white"
            data-testid="button-back-to-account"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Account
          </Button>
        </div>
        <BrandingSettingsView />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold text-white">Account Settings</h2>
      
      {message && (
        <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
          {message.text}
        </div>
      )}

      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <User className="w-5 h-5" />
            Profile Information
          </CardTitle>
          <CardDescription>Update your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input
              value={profileData.name}
              onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
              placeholder="Your name"
              className="bg-zinc-900/50 border-white/10"
              data-testid="input-admin-name"
            />
          </div>
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              value={profileData.email}
              onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
              placeholder="admin@example.com"
              className="bg-zinc-900/50 border-white/10"
              data-testid="input-admin-email"
            />
          </div>
          <div>
            <Label>Role</Label>
            <Input
              value={adminData?.role || 'admin'}
              disabled
              className="bg-zinc-900/50 border-white/10 opacity-50"
            />
            <p className="text-xs text-muted-foreground mt-1">Role cannot be changed</p>
          </div>
          <Button 
            onClick={saveProfile} 
            disabled={isSavingProfile}
            className="w-full"
            data-testid="button-save-profile"
          >
            {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Profile
          </Button>
        </CardContent>
      </Card>

      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Change Password
          </CardTitle>
          <CardDescription>Update your password for security</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Current Password</Label>
            <div className="relative">
              <Input
                type={showCurrentPassword ? 'text' : 'password'}
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                placeholder="Enter current password"
                className="bg-zinc-900/50 border-white/10 pr-10"
                data-testid="input-current-password"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <div>
            <Label>New Password</Label>
            <div className="relative">
              <Input
                type={showNewPassword ? 'text' : 'password'}
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                placeholder="Enter new password (min 6 characters)"
                className="bg-zinc-900/50 border-white/10 pr-10"
                data-testid="input-new-password"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <div>
            <Label>Confirm New Password</Label>
            <Input
              type="password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
              placeholder="Confirm new password"
              className="bg-zinc-900/50 border-white/10"
              data-testid="input-confirm-password"
            />
          </div>
          <Button 
            onClick={changePassword} 
            disabled={isSavingPassword || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
            variant="secondary"
            className="w-full"
            data-testid="button-change-password"
          >
            {isSavingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Change Password
          </Button>
        </CardContent>
      </Card>

      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Account Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Account ID</span>
            <span className="text-white font-mono">{adminData?.id?.slice(0, 8)}...</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Account Type</span>
            <Badge variant="outline" className="text-primary border-primary/30">{adminData?.role || 'Admin'}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Palette className="w-5 h-5" />
            App Branding
          </CardTitle>
          <CardDescription>Customize your app's look and feel</CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => setSettingsTab('branding')}
            variant="outline"
            className="w-full"
            data-testid="button-open-branding"
          >
            <Palette className="w-4 h-4 mr-2" />
            Manage App Branding
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function AnalyticsView() {
  const [overview, setOverview] = React.useState<any>(null);
  const [userGrowth, setUserGrowth] = React.useState<any[]>([]);
  const [sessionStats, setSessionStats] = React.useState<any[]>([]);
  const [serverUsage, setServerUsage] = React.useState<any[]>([]);
  const [subscriptionStats, setSubscriptionStats] = React.useState<any[]>([]);
  const [geoData, setGeoData] = React.useState<any[]>([]);
  const [recentActivity, setRecentActivity] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [timeRange, setTimeRange] = React.useState(30);

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [overviewRes, userGrowthRes, sessionsRes, serverRes, subRes, geoRes, activityRes] = await Promise.all([
          fetch('/api/v1/admin/analytics/overview'),
          fetch(`/api/v1/admin/analytics/user-growth?days=${timeRange}`),
          fetch(`/api/v1/admin/analytics/sessions?days=${timeRange}`),
          fetch('/api/v1/admin/analytics/server-usage'),
          fetch('/api/v1/admin/analytics/subscriptions'),
          fetch('/api/v1/admin/analytics/geographic'),
          fetch('/api/v1/admin/analytics/activity?limit=10')
        ]);

        const [overviewData, userGrowthData, sessionsData, serverData, subData, geoDataResult, activityData] = await Promise.all([
          overviewRes.json(),
          userGrowthRes.json(),
          sessionsRes.json(),
          serverRes.json(),
          subRes.json(),
          geoRes.json(),
          activityRes.json()
        ]);

        if (overviewData.status === 'success') setOverview(overviewData.data);
        if (userGrowthData.status === 'success') setUserGrowth(userGrowthData.data);
        if (sessionsData.status === 'success') setSessionStats(sessionsData.data);
        if (serverData.status === 'success') setServerUsage(serverData.data);
        if (subData.status === 'success') setSubscriptionStats(subData.data);
        if (geoDataResult.status === 'success') setGeoData(geoDataResult.data);
        if (activityData.status === 'success') setRecentActivity(activityData.data);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      }
      setLoading(false);
    };

    fetchData();
  }, [timeRange]);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Analytics Dashboard</h2>
          <p className="text-muted-foreground">Comprehensive insights into your VPN service</p>
        </div>
        <div className="flex gap-2">
          {[7, 14, 30, 90].map(days => (
            <Button
              key={days}
              variant={timeRange === days ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(days)}
              data-testid={`btn-range-${days}`}
            >
              {days}D
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-3xl font-bold text-white" data-testid="stat-total-users">{overview?.totalUsers || 0}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
            <div className="mt-2 flex gap-4 text-xs">
              <span className="text-green-400">Premium: {overview?.premiumUsers || 0}</span>
              <span className="text-muted-foreground">Free: {overview?.freeUsers || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Sessions</p>
                <p className="text-3xl font-bold text-white" data-testid="stat-active-sessions">{overview?.activeSessions || 0}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Total: {overview?.totalSessions || 0} sessions</p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Servers</p>
                <p className="text-3xl font-bold text-white" data-testid="stat-active-servers">{overview?.activeServers || 0}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Server className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">of {overview?.totalServers || 0} total servers</p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Bandwidth</p>
                <p className="text-3xl font-bold text-white" data-testid="stat-bandwidth">
                  {formatBytes((overview?.totalBandwidth?.received || 0) + (overview?.totalBandwidth?.sent || 0))}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <div className="mt-2 flex gap-4 text-xs">
              <span className="text-green-400">↓ {formatBytes(overview?.totalBandwidth?.received || 0)}</span>
              <span className="text-blue-400">↑ {formatBytes(overview?.totalBandwidth?.sent || 0)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">User Growth</CardTitle>
            <CardDescription>New user registrations over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userGrowth}>
                  <defs>
                    <linearGradient id="userGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00D9FF" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00D9FF" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="premiumGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A855F7" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#A855F7" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="date" tickFormatter={formatDate} stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="users" stroke="#00D9FF" fillOpacity={1} fill="url(#userGradient)" name="Total Users" />
                  <Area type="monotone" dataKey="premium" stroke="#A855F7" fillOpacity={1} fill="url(#premiumGradient)" name="Premium" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">VPN Sessions</CardTitle>
            <CardDescription>Daily connection activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sessionStats}>
                  <defs>
                    <linearGradient id="sessionGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="date" tickFormatter={formatDate} stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="sessions" stroke="#10B981" fillOpacity={1} fill="url(#sessionGradient)" name="Sessions" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Server Usage</CardTitle>
            <CardDescription>Current load by server</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {serverUsage.map((server, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white">{server.city}, {server.country}</span>
                      <span className="text-muted-foreground">{server.load}%</span>
                    </div>
                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all ${
                          server.load > 80 ? 'bg-red-500' : server.load > 50 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${server.load}%` }}
                      />
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">{server.sessions} sessions</Badge>
                </div>
              ))}
              {serverUsage.length === 0 && (
                <p className="text-muted-foreground text-center py-4">No server data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Geographic Distribution</CardTitle>
            <CardDescription>Usage by country</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {geoData.slice(0, 8).map((geo, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 flex items-center justify-center text-lg">
                      {geo.country === 'United States' ? '🇺🇸' : 
                       geo.country === 'United Kingdom' ? '🇬🇧' :
                       geo.country === 'Germany' ? '🇩🇪' :
                       geo.country === 'Japan' ? '🇯🇵' :
                       geo.country === 'Singapore' ? '🇸🇬' :
                       geo.country === 'Netherlands' ? '🇳🇱' :
                       geo.country === 'Australia' ? '🇦🇺' : '🌍'}
                    </div>
                    <span className="text-white">{geo.country}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{geo.users} users</span>
                    <Badge variant="secondary">{geo.percentage}%</Badge>
                  </div>
                </div>
              ))}
              {geoData.length === 0 && (
                <p className="text-muted-foreground text-center py-4">No geographic data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Recent Activity</CardTitle>
            <CardDescription>Latest system events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {recentActivity.map((activity, i) => (
                <div key={i} className="flex items-start gap-3 pb-3 border-b border-white/5 last:border-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    activity.type === 'user_registered' ? 'bg-green-500/10' : 'bg-blue-500/10'
                  }`}>
                    {activity.type === 'user_registered' ? (
                      <Users className={`w-4 h-4 text-green-500`} />
                    ) : (
                      <Shield className={`w-4 h-4 text-blue-500`} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">{formatTimestamp(activity.timestamp)}</p>
                  </div>
                </div>
              ))}
              {recentActivity.length === 0 && (
                <p className="text-muted-foreground text-center py-4">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Subscription Breakdown</CardTitle>
            <CardDescription>Active subscriptions by plan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {subscriptionStats.length > 0 ? subscriptionStats.map((stat, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-zinc-900/50 rounded-lg border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      stat.plan === 'premium_yearly' ? 'bg-purple-500' :
                      stat.plan === 'premium_monthly' ? 'bg-primary' : 'bg-zinc-500'
                    }`} />
                    <div>
                      <p className="text-white font-medium capitalize">{stat.plan.replace('_', ' ')}</p>
                      <p className="text-xs text-muted-foreground">{stat.count} subscribers</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">${stat.revenue.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">Monthly Revenue</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8">
                  <DollarSign className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No subscription data yet</p>
                </div>
              )}
              {subscriptionStats.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total MRR</span>
                    <span className="text-2xl font-bold text-white">
                      ${subscriptionStats.reduce((acc, s) => acc + s.revenue, 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Key Metrics</CardTitle>
            <CardDescription>Performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-zinc-900/50 rounded-lg border border-white/5">
                <p className="text-sm text-muted-foreground">Conversion Rate</p>
                <p className="text-2xl font-bold text-white">
                  {overview?.totalUsers > 0 
                    ? ((overview?.premiumUsers / overview?.totalUsers) * 100).toFixed(1) 
                    : 0}%
                </p>
                <p className="text-xs text-green-400 mt-1">Free to Premium</p>
              </div>
              <div className="p-4 bg-zinc-900/50 rounded-lg border border-white/5">
                <p className="text-sm text-muted-foreground">Avg Server Load</p>
                <p className="text-2xl font-bold text-white">
                  {serverUsage.length > 0 
                    ? Math.round(serverUsage.reduce((acc, s) => acc + s.load, 0) / serverUsage.length)
                    : 0}%
                </p>
                <p className="text-xs text-muted-foreground mt-1">Across all servers</p>
              </div>
              <div className="p-4 bg-zinc-900/50 rounded-lg border border-white/5">
                <p className="text-sm text-muted-foreground">Sessions/User</p>
                <p className="text-2xl font-bold text-white">
                  {overview?.totalUsers > 0 
                    ? (overview?.totalSessions / overview?.totalUsers).toFixed(1) 
                    : 0}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Average connections</p>
              </div>
              <div className="p-4 bg-zinc-900/50 rounded-lg border border-white/5">
                <p className="text-sm text-muted-foreground">Server Uptime</p>
                <p className="text-2xl font-bold text-white">
                  {overview?.totalServers > 0 
                    ? ((overview?.activeServers / overview?.totalServers) * 100).toFixed(1) 
                    : 0}%
                </p>
                <p className="text-xs text-green-400 mt-1">Currently active</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function LogoUploader({ currentLogo, onUploadSuccess, onDelete }: { 
  currentLogo: string | null; 
  onUploadSuccess: (url: string) => void;
  onDelete: () => void;
}) {
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      setError('Only JPEG, PNG, GIF, WebP, and SVG files are allowed');
      return;
    }

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('logo', file);

    try {
      const res = await fetch('/api/v1/admin/upload-logo', {
        method: 'POST',
        body: formData
      });
      const result = await res.json();
      if (result.status === 'success') {
        onUploadSuccess(result.data.logoUrl);
      } else {
        setError(result.error?.message || 'Upload failed');
      }
    } catch {
      setError('Failed to upload file');
    }
    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    try {
      await fetch('/api/v1/admin/logo', { method: 'DELETE' });
      onDelete();
    } catch {
      setError('Failed to delete logo');
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
        onChange={handleFileSelect}
        className="hidden"
        data-testid="input-logo-file"
      />
      
      {currentLogo ? (
        <div className="flex items-center gap-4 p-3 bg-zinc-900/50 rounded-lg border border-white/10">
          <img src={currentLogo} alt="Current logo" className="h-12 w-12 object-contain rounded" />
          <div className="flex-1 text-sm text-white truncate">{currentLogo.split('/').pop()}</div>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              data-testid="button-change-logo"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Change'}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={handleDelete}
              data-testid="button-delete-logo"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
          data-testid="dropzone-logo"
        >
          {uploading ? (
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          ) : (
            <>
              <Upload className="w-8 h-8 text-muted-foreground mb-2" />
              <span className="text-sm text-muted-foreground">Click to upload logo</span>
              <span className="text-xs text-muted-foreground mt-1">JPEG, PNG, GIF, WebP, SVG (max 5MB)</span>
            </>
          )}
        </div>
      )}
      
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}

function BrandingSettingsView() {
  const [branding, setBranding] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState('branding');
  const [message, setMessage] = React.useState({ type: '', text: '' });

  React.useEffect(() => {
    fetch('/api/v1/settings/branding')
      .then(res => res.json())
      .then(result => {
        if (result.status === 'success') {
          setBranding(result.data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const saveBranding = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await fetch('/api/v1/admin/branding', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(branding)
      });
      const result = await res.json();
      if (result.status === 'success') {
        setMessage({ type: 'success', text: 'Branding settings saved successfully!' });
        setBranding(result.data);
      } else {
        setMessage({ type: 'error', text: 'Failed to save settings' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Connection error' });
    }
    setSaving(false);
  };

  const updateField = (field: string, value: any) => {
    setBranding((prev: any) => ({ ...prev, [field]: value }));
  };

  const updateFeature = (index: number, field: string, value: string) => {
    const features = [...(branding?.features || [])];
    features[index] = { ...features[index], [field]: value };
    updateField('features', features);
  };

  const addFeature = () => {
    const features = [...(branding?.features || []), { title: '', description: '', icon: 'Shield' }];
    updateField('features', features);
  };

  const removeFeature = (index: number) => {
    const features = [...(branding?.features || [])];
    features.splice(index, 1);
    updateField('features', features);
  };

  const updateStat = (index: number, field: string, value: string) => {
    const stats = [...(branding?.stats || [])];
    stats[index] = { ...stats[index], [field]: value };
    updateField('stats', stats);
  };

  const addStat = () => {
    const stats = [...(branding?.stats || []), { value: '', label: '' }];
    updateField('stats', stats);
  };

  const removeStat = (index: number) => {
    const stats = [...(branding?.stats || [])];
    stats.splice(index, 1);
    updateField('stats', stats);
  };

  const updatePlan = (index: number, field: string, value: any) => {
    const plans = [...(branding?.pricingPlans || [])];
    plans[index] = { ...plans[index], [field]: value };
    updateField('pricingPlans', plans);
  };

  const addPlan = () => {
    const plans = [...(branding?.pricingPlans || []), { name: 'New Plan', price: '$0', period: '/month', features: [], popular: false }];
    updateField('pricingPlans', plans);
  };

  const removePlan = (index: number) => {
    const plans = [...(branding?.pricingPlans || [])];
    plans.splice(index, 1);
    updateField('pricingPlans', plans);
  };

  const updateTestimonial = (index: number, field: string, value: any) => {
    const testimonials = [...(branding?.testimonials || [])];
    testimonials[index] = { ...testimonials[index], [field]: value };
    updateField('testimonials', testimonials);
  };

  const addTestimonial = () => {
    const testimonials = [...(branding?.testimonials || []), { name: '', role: '', content: '', rating: 5 }];
    updateField('testimonials', testimonials);
  };

  const removeTestimonial = (index: number) => {
    const testimonials = [...(branding?.testimonials || [])];
    testimonials.splice(index, 1);
    updateField('testimonials', testimonials);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  const sections = [
    { id: 'branding', label: 'App Branding' },
    { id: 'hero', label: 'Hero Section' },
    { id: 'features', label: 'Features' },
    { id: 'stats', label: 'Statistics' },
    { id: 'pricing', label: 'Pricing Plans' },
    { id: 'testimonials', label: 'Testimonials' },
  ];

  return (
    <div className="space-y-6">
      {message.text && (
        <div className={`p-4 rounded-lg border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {sections.map(s => (
          <Button
            key={s.id}
            variant={activeSection === s.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveSection(s.id)}
            data-testid={`tab-${s.id}`}
          >
            {s.label}
          </Button>
        ))}
      </div>

      {activeSection === 'branding' && (
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">App Branding</CardTitle>
            <CardDescription>Customize your app name, logo, and tagline</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-white">App Name</Label>
                <Input
                  value={branding?.appName || ''}
                  onChange={e => updateField('appName', e.target.value)}
                  className="bg-zinc-900/50 border-white/10"
                  data-testid="input-app-name"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-white">App Logo</Label>
                <LogoUploader 
                  currentLogo={branding?.logoUrl || null}
                  onUploadSuccess={(url) => updateField('logoUrl', url)}
                  onDelete={() => updateField('logoUrl', null)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-white">Tagline</Label>
              <Input
                value={branding?.tagline || ''}
                onChange={e => updateField('tagline', e.target.value)}
                className="bg-zinc-900/50 border-white/10"
                data-testid="input-tagline"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white">Footer Text</Label>
              <Input
                value={branding?.footerText || ''}
                onChange={e => updateField('footerText', e.target.value)}
                className="bg-zinc-900/50 border-white/10"
                data-testid="input-footer-text"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {activeSection === 'hero' && (
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Hero Section</CardTitle>
            <CardDescription>Customize the landing page hero content</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white">Hero Badge</Label>
              <Input
                value={branding?.heroBadge || ''}
                onChange={e => updateField('heroBadge', e.target.value)}
                className="bg-zinc-900/50 border-white/10"
                data-testid="input-hero-badge"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white">Hero Title</Label>
              <Input
                value={branding?.heroTitle || ''}
                onChange={e => updateField('heroTitle', e.target.value)}
                className="bg-zinc-900/50 border-white/10"
                data-testid="input-hero-title"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white">Hero Subtitle</Label>
              <textarea
                value={branding?.heroSubtitle || ''}
                onChange={e => updateField('heroSubtitle', e.target.value)}
                className="w-full min-h-[80px] p-3 rounded-md bg-zinc-900/50 border border-white/10 text-white resize-none"
                data-testid="input-hero-subtitle"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-white">Primary CTA Button</Label>
                <Input
                  value={branding?.heroCtaPrimary || ''}
                  onChange={e => updateField('heroCtaPrimary', e.target.value)}
                  className="bg-zinc-900/50 border-white/10"
                  data-testid="input-cta-primary"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-white">Secondary CTA Button</Label>
                <Input
                  value={branding?.heroCtaSecondary || ''}
                  onChange={e => updateField('heroCtaSecondary', e.target.value)}
                  className="bg-zinc-900/50 border-white/10"
                  data-testid="input-cta-secondary"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeSection === 'features' && (
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Features</CardTitle>
              <CardDescription>Manage the features displayed on the landing page</CardDescription>
            </div>
            <Button onClick={addFeature} size="sm" data-testid="button-add-feature">
              <Plus className="w-4 h-4 mr-2" /> Add Feature
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {(branding?.features || []).map((feature: any, index: number) => (
              <div key={index} className="p-4 bg-zinc-900/50 rounded-lg border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Feature {index + 1}</span>
                  <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300" onClick={() => removeFeature(index)}>
                    Remove
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input
                    placeholder="Title"
                    value={feature.title}
                    onChange={e => updateFeature(index, 'title', e.target.value)}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-feature-title-${index}`}
                  />
                  <Input
                    placeholder="Icon (e.g., Shield, Zap, Globe)"
                    value={feature.icon}
                    onChange={e => updateFeature(index, 'icon', e.target.value)}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-feature-icon-${index}`}
                  />
                  <Input
                    placeholder="Description"
                    value={feature.description}
                    onChange={e => updateFeature(index, 'description', e.target.value)}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-feature-desc-${index}`}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {activeSection === 'stats' && (
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Statistics</CardTitle>
              <CardDescription>Manage the statistics displayed on the landing page</CardDescription>
            </div>
            <Button onClick={addStat} size="sm" data-testid="button-add-stat">
              <Plus className="w-4 h-4 mr-2" /> Add Stat
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {(branding?.stats || []).map((stat: any, index: number) => (
              <div key={index} className="p-4 bg-zinc-900/50 rounded-lg border border-white/10">
                <div className="flex items-center gap-4">
                  <Input
                    placeholder="Value (e.g., 2M+)"
                    value={stat.value}
                    onChange={e => updateStat(index, 'value', e.target.value)}
                    className="bg-zinc-800/50 border-white/10 flex-1"
                    data-testid={`input-stat-value-${index}`}
                  />
                  <Input
                    placeholder="Label"
                    value={stat.label}
                    onChange={e => updateStat(index, 'label', e.target.value)}
                    className="bg-zinc-800/50 border-white/10 flex-1"
                    data-testid={`input-stat-label-${index}`}
                  />
                  <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300" onClick={() => removeStat(index)}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {activeSection === 'pricing' && (
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Pricing Plans</CardTitle>
              <CardDescription>Manage the pricing plans shown on the landing page</CardDescription>
            </div>
            <Button onClick={addPlan} size="sm" data-testid="button-add-plan">
              <Plus className="w-4 h-4 mr-2" /> Add Plan
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {(branding?.pricingPlans || []).map((plan: any, index: number) => (
              <div key={index} className="p-4 bg-zinc-900/50 rounded-lg border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Plan {index + 1}</span>
                  <div className="flex items-center gap-2">
                    <Label className="text-sm text-muted-foreground">Popular</Label>
                    <Switch checked={plan.popular} onCheckedChange={v => updatePlan(index, 'popular', v)} />
                    <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300" onClick={() => removePlan(index)}>
                      Remove
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input
                    placeholder="Plan Name"
                    value={plan.name}
                    onChange={e => updatePlan(index, 'name', e.target.value)}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-plan-name-${index}`}
                  />
                  <Input
                    placeholder="Price (e.g., $9.99)"
                    value={plan.price}
                    onChange={e => updatePlan(index, 'price', e.target.value)}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-plan-price-${index}`}
                  />
                  <Input
                    placeholder="Period (e.g., /month)"
                    value={plan.period}
                    onChange={e => updatePlan(index, 'period', e.target.value)}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-plan-period-${index}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Features (comma separated)</Label>
                  <Input
                    placeholder="Feature 1, Feature 2, Feature 3"
                    value={(plan.features || []).join(', ')}
                    onChange={e => updatePlan(index, 'features', e.target.value.split(',').map((f: string) => f.trim()))}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-plan-features-${index}`}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {activeSection === 'testimonials' && (
        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Testimonials</CardTitle>
              <CardDescription>Manage customer testimonials</CardDescription>
            </div>
            <Button onClick={addTestimonial} size="sm" data-testid="button-add-testimonial">
              <Plus className="w-4 h-4 mr-2" /> Add Testimonial
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {(branding?.testimonials || []).map((testimonial: any, index: number) => (
              <div key={index} className="p-4 bg-zinc-900/50 rounded-lg border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Testimonial {index + 1}</span>
                  <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300" onClick={() => removeTestimonial(index)}>
                    Remove
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input
                    placeholder="Name"
                    value={testimonial.name}
                    onChange={e => updateTestimonial(index, 'name', e.target.value)}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-testimonial-name-${index}`}
                  />
                  <Input
                    placeholder="Role/Title"
                    value={testimonial.role}
                    onChange={e => updateTestimonial(index, 'role', e.target.value)}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-testimonial-role-${index}`}
                  />
                  <Input
                    type="number"
                    placeholder="Rating (1-5)"
                    value={testimonial.rating}
                    onChange={e => updateTestimonial(index, 'rating', parseInt(e.target.value))}
                    min={1}
                    max={5}
                    className="bg-zinc-800/50 border-white/10"
                    data-testid={`input-testimonial-rating-${index}`}
                  />
                </div>
                <textarea
                  placeholder="Testimonial content"
                  value={testimonial.content}
                  onChange={e => updateTestimonial(index, 'content', e.target.value)}
                  className="w-full min-h-[60px] p-3 rounded-md bg-zinc-800/50 border border-white/10 text-white resize-none"
                  data-testid={`input-testimonial-content-${index}`}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button
          onClick={saveBranding}
          disabled={saving}
          className="bg-gradient-to-r from-primary to-secondary"
          data-testid="button-save-branding"
        >
          {saving ? 'Saving...' : 'Save All Changes'}
        </Button>
      </div>
    </div>
  );
}
