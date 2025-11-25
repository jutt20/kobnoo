import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Server, Users, Puzzle, Bell, Settings, LogOut, Shield, Plus, Key, DollarSign, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { adminStats, trafficData, mockServers } from "@/lib/mockData";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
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
          <Button variant="ghost" className="w-full justify-start gap-3 text-red-400 hover:text-red-300 hover:bg-red-500/10">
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
                  <div className="text-sm font-bold text-white">Admin User</div>
                  <div className="text-xs text-muted-foreground">Super Admin</div>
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
          {/* Placeholders for others */}
          {['analytics', 'settings'].includes(activeTab) && (
             <div className="flex items-center justify-center h-96 text-muted-foreground">
                Module under development
             </div>
          )}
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

/* --- VIEW COMPONENTS --- */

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
            <div className="space-y-6">
              {[
                { region: 'North America', val: 75, color: 'bg-blue-500' },
                { region: 'Europe', val: 60, color: 'bg-purple-500' },
                { region: 'Asia Pacific', val: 45, color: 'bg-cyan-500' },
                { region: 'South America', val: 20, color: 'bg-orange-500' },
              ].map((item) => (
                <div key={item.region}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">{item.region}</span>
                    <span className="text-white font-mono">{item.val}%</span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${item.color}`} 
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
    <div className="space-y-6">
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
              <Switch defaultChecked />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Publishable Key</Label>
              <Input type="password" value="pk_live_..." className="bg-zinc-900/50 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>Secret Key</Label>
              <Input type="password" value="sk_live_..." className="bg-zinc-900/50 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>Webhook Secret</Label>
              <Input type="password" value="whsec_..." className="bg-zinc-900/50 border-white/10" />
            </div>
            <Button className="w-full bg-[#635BFF] hover:bg-[#635BFF]/90 text-white">Save Stripe Config</Button>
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
                  <CardDescription>Monetization settings</CardDescription>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>App ID (Android)</Label>
              <Input value="ca-app-pub-..." className="bg-zinc-900/50 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>App ID (iOS)</Label>
              <Input value="ca-app-pub-..." className="bg-zinc-900/50 border-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <Label>Banner Unit ID</Label>
                 <Input value="ca-app-pub-..." className="bg-zinc-900/50 border-white/10" />
               </div>
               <div className="space-y-2">
                 <Label>Interstitial Unit ID</Label>
                 <Input value="ca-app-pub-..." className="bg-zinc-900/50 border-white/10" />
               </div>
            </div>
            <Button className="w-full bg-[#EA4335] hover:bg-[#EA4335]/90 text-white">Update Ad Settings</Button>
          </CardContent>
        </Card>
      </div>

      {/* Firebase Configuration */}
      <Card className="glass-panel border-white/5 bg-card/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#FFCA28]/10 rounded-lg">
                <Puzzle className="w-6 h-6 text-[#FFCA28]" />
              </div>
              <div>
                <CardTitle className="text-white">Firebase Configuration</CardTitle>
                <CardDescription>Authentication & Push Notifications</CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="text-[#FFCA28] border-[#FFCA28]/20 bg-[#FFCA28]/10">Connected</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>API Key</Label>
                <Input type="password" value="AIzaSy..." className="bg-zinc-900/50 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>Auth Domain</Label>
                <Input value="kobnoo-vpn.firebaseapp.com" className="bg-zinc-900/50 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>Project ID</Label>
                <Input value="kobnoo-vpn" className="bg-zinc-900/50 border-white/10" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Storage Bucket</Label>
                <Input value="kobnoo-vpn.appspot.com" className="bg-zinc-900/50 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>Messaging Sender ID</Label>
                <Input value="1234567890" className="bg-zinc-900/50 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>App ID</Label>
                <Input value="1:1234567890:web:..." className="bg-zinc-900/50 border-white/10" />
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-4">
            <Button variant="ghost" className="hover:bg-white/5">Test Connection</Button>
            <Button className="bg-[#FFCA28] hover:bg-[#FFCA28]/90 text-black font-medium">Save Firebase Config</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ServersView() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
         <div className="flex gap-2">
            <Input placeholder="Search servers..." className="w-64 bg-zinc-900/50 border-white/10" />
            <Button variant="outline" className="border-white/10">Filter</Button>
         </div>
         <Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-2" /> Deploy Node</Button>
      </div>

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
                  <div>
                     <div className="text-white font-medium">{server.city}, {server.country}</div>
                     <div className="text-xs text-muted-foreground capitalize">{server.category}</div>
                  </div>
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
    </div>
  );
}

function UsersView() {
  return (
    <div className="space-y-4">
       <div className="flex justify-between items-center">
         <h3 className="text-lg font-bold text-white">Registered Users</h3>
         <Button><Plus className="w-4 h-4 mr-2" /> Invite User</Button>
      </div>
      <Card className="glass-panel border-white/5 bg-card/50">
         <CardContent className="p-0">
            <div className="divide-y divide-white/5">
               {[1, 2, 3, 4, 5].map((u) => (
                  <div key={u} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-white font-bold">
                           U{u}
                        </div>
                        <div>
                           <div className="font-medium text-white">user{u}@example.com</div>
                           <div className="text-xs text-muted-foreground">Last active: 2m ago</div>
                        </div>
                     </div>
                     <div className="flex items-center gap-4">
                        <Badge variant="outline" className={u % 2 === 0 ? "text-yellow-500 border-yellow-500/30" : "text-zinc-400 border-zinc-700"}>
                           {u % 2 === 0 ? 'Premium' : 'Free Tier'}
                        </Badge>
                        <Button variant="ghost" size="sm">Edit</Button>
                     </div>
                  </div>
               ))}
            </div>
         </CardContent>
      </Card>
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
   return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
            { name: 'Free Tier', price: '$0', users: '8,400', color: 'zinc' },
            { name: 'Premium Monthly', price: '$9.99', users: '2,100', color: 'primary' },
            { name: 'Premium Yearly', price: '$89.99', users: '1,950', color: 'secondary' },
         ].map((plan, i) => (
            <Card key={i} className={`glass-panel border-white/5 bg-card/50 ${i===1 ? 'border-primary/50 ring-1 ring-primary/20' : ''}`}>
               <CardHeader>
                  <CardTitle className="text-white">{plan.name}</CardTitle>
                  <CardDescription>{plan.users} active subscribers</CardDescription>
               </CardHeader>
               <CardContent>
                  <div className="text-3xl font-bold text-white mb-6">{plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></div>
                  <div className="space-y-2">
                     <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Ads Enabled</span>
                        <Switch defaultChecked={i === 0} />
                     </div>
                     <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Speed Cap</span>
                        <span className="text-white">{i === 0 ? '10 Mbps' : 'Unlimited'}</span>
                     </div>
                  </div>
                  <Button className="w-full mt-6" variant="outline">Edit Plan</Button>
               </CardContent>
            </Card>
         ))}
      </div>
   )
}
