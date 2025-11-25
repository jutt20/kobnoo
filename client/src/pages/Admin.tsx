import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Server, Users, Puzzle, Bell, Settings, LogOut, Shield, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminStats, trafficData, mockServers } from "@/lib/mockData";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import kobnooLogo from "@assets/generated_images/abstract_shield_logo_for_vpn_app_kòbnoo.png";

export function Admin() {
  const [activeTab, setActiveTab] = React.useState('dashboard');

  return (
    <div className="min-h-screen bg-background flex text-foreground font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-sidebar flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-white/5">
          <img src={kobnooLogo} alt="Logo" className="w-8 h-8" />
          <span className="font-display font-bold text-xl tracking-wide text-white">KÒBNOO</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'servers', icon: Server, label: 'Server Nodes' },
            { id: 'users', icon: Users, label: 'User Management' },
            { id: 'integrations', icon: Puzzle, label: 'Integrations & Ads' },
            { id: 'settings', icon: Settings, label: 'System Settings' },
          ].map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              className={`w-full justify-start gap-3 ${activeTab === item.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-white'}`}
              onClick={() => setActiveTab(item.id)}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="bg-gradient-to-br from-primary/20 to-secondary/20 p-4 rounded-xl border border-white/5 mb-4">
            <h4 className="text-xs font-bold text-white mb-1">System Status</h4>
            <div className="flex items-center gap-2 text-green-400 text-xs">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              All Systems Operational
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start gap-3 text-red-400 hover:text-red-300 hover:bg-red-500/10">
            <LogOut className="w-4 h-4" />
            Logout Admin
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-background/50 backdrop-blur sticky top-0 z-10">
          <h2 className="font-display font-bold text-lg capitalize">{activeTab.replace('-', ' ')}</h2>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-full relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
            </Button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary" />
          </div>
        </header>

        <div className="p-8">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'servers' && <ServersView />}
          {activeTab === 'integrations' && <IntegrationsView />}
          {activeTab === 'users' && <UsersView />}
        </div>
      </main>
    </div>
  );
}

function DashboardView() {
  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {adminStats.map((stat, idx) => (
          <Card key={idx} className="glass-panel border-white/5 bg-card/50">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{stat.name}</p>
                <h3 className="text-2xl font-display font-bold text-white">{stat.value}</h3>
                <span className={`text-xs ${stat.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                  {stat.change} from last month
                </span>
              </div>
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <stat.icon className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-2 glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Network Traffic Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficData}>
                  <defs>
                    <linearGradient id="colorBandwidth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(180, 100%, 50%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(180, 100%, 50%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111', border: '1px solid #333' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="bandwidth" 
                    stroke="hsl(180, 100%, 50%)" 
                    fillOpacity={1} 
                    fill="url(#colorBandwidth)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle className="text-white">Server Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { region: 'North America', val: 75 },
                { region: 'Europe', val: 60 },
                { region: 'Asia Pacific', val: 45 },
                { region: 'South America', val: 20 },
              ].map((item) => (
                <div key={item.region}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">{item.region}</span>
                    <span className="text-white">{item.val}% Load</span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-secondary" 
                      style={{ width: `${item.val}%` }} 
                    />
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
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Ad Networks
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {['AdMob', 'Facebook Audience Network', 'Unity Ads'].map((ad, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="font-medium text-white">{ad}</span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span className="text-xs text-green-500">Active</span>
                <Button variant="outline" size="sm" className="ml-2 h-7 text-xs">Config</Button>
              </div>
            </div>
          ))}
          <Button className="w-full mt-4 border-dashed border-white/20" variant="outline">
            <Plus className="w-4 h-4 mr-2" /> Add Ad Network
          </Button>
        </CardContent>
      </Card>

      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Puzzle className="w-5 h-5 text-secondary" />
            Third-Party APIs
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { name: 'Stripe Payments', status: 'Active' },
            { name: 'MaxMind GeoIP', status: 'Active' },
            { name: 'Firebase Auth', status: 'Active' },
            { name: 'Sentry Logging', status: 'Inactive' },
          ].map((api, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="font-medium text-white">{api.name}</span>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${api.status === 'Active' ? 'bg-green-500' : 'bg-zinc-500'}`}></span>
                <span className={`text-xs ${api.status === 'Active' ? 'text-green-500' : 'text-zinc-500'}`}>{api.status}</span>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><Settings className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function ServersView() {
  return (
    <div className="glass-panel border-white/5 bg-card/50 rounded-xl overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/5 text-muted-foreground uppercase text-xs tracking-wider font-medium">
          <tr>
            <th className="p-4">Region</th>
            <th className="p-4">IP Address</th>
            <th className="p-4">Load</th>
            <th className="p-4">Status</th>
            <th className="p-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {mockServers.map(server => (
            <tr key={server.id} className="hover:bg-white/5 transition-colors">
              <td className="p-4 flex items-center gap-2">
                <span className="text-lg">{server.flag}</span>
                <span className="text-white font-medium">{server.city}, {server.country}</span>
              </td>
              <td className="p-4 font-mono text-muted-foreground">104.22.1{server.id}.{Math.floor(Math.random()*255)}</td>
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${server.load < 50 ? 'bg-green-500' : 'bg-yellow-500'}`} 
                      style={{ width: `${server.load}%` }} 
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{server.load}%</span>
                </div>
              </td>
              <td className="p-4">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
                  Online
                </span>
              </td>
              <td className="p-4 text-right">
                <Button variant="ghost" size="sm">Manage</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UsersView() {
  return (
    <div className="text-center py-20 text-muted-foreground">
      <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
      <h3 className="text-lg font-medium text-white">User Management</h3>
      <p className="max-w-md mx-auto mt-2">
        User list, ban controls, and subscription management would go here.
        (Mockup placeholder)
      </p>
    </div>
  );
}
