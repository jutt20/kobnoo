import React from "react";
import { Link } from "wouter";
import { ChevronLeft, Copy, Check, Server, Shield, Zap, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export function Docs() {
  const [activeSection, setActiveSection] = React.useState("introduction");

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-lg">Kòbnoo API</span>
              <Badge variant="secondary" className="text-xs font-mono">v1.0.0</Badge>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <Button variant="outline" className="border-white/10 text-sm">Download OpenAPI Spec</Button>
            <Button className="bg-primary text-primary-foreground">Get API Key</Button>
          </div>
        </div>
      </header>

      <div className="flex-1 container mx-auto flex overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="w-64 border-r border-white/10 hidden md:block h-[calc(100vh-64px)] sticky top-16 overflow-y-auto py-8 pr-4">
          <div className="space-y-6">
            <div>
              <h4 className="font-bold text-white mb-2 px-2">Getting Started</h4>
              <nav className="space-y-1">
                <NavItem id="introduction" label="Introduction" active={activeSection} onClick={scrollToSection} />
                <NavItem id="authentication" label="Authentication" active={activeSection} onClick={scrollToSection} />
                <NavItem id="errors" label="Errors" active={activeSection} onClick={scrollToSection} />
              </nav>
            </div>
            <div>
              <h4 className="font-bold text-white mb-2 px-2">Resources</h4>
              <nav className="space-y-1">
                <NavItem id="auth-endpoints" label="Auth" active={activeSection} onClick={scrollToSection} />
                <NavItem id="user-endpoints" label="User" active={activeSection} onClick={scrollToSection} />
                <NavItem id="servers-endpoints" label="Servers" active={activeSection} onClick={scrollToSection} />
                <NavItem id="connection-endpoints" label="Connection" active={activeSection} onClick={scrollToSection} />
                <NavItem id="subscription-endpoints" label="Subscription" active={activeSection} onClick={scrollToSection} />
              </nav>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto h-[calc(100vh-64px)] py-8 md:px-12">
          <div className="max-w-4xl mx-auto space-y-16 pb-24">
            
            {/* Introduction */}
            <section id="introduction" className="space-y-4">
              <h1 className="text-4xl font-display font-bold text-white">Introduction</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                The Kòbnoo API provides programmatic access to our global VPN network. 
                It allows developers to integrate secure connectivity features into their applications, 
                manage user subscriptions, and monitor server status in real-time.
              </p>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4">
                <div className="bg-primary/20 p-2 rounded-lg">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Base URL</h3>
                  <code className="text-sm text-primary font-mono">https://api.kobnoo.com/api/v1</code>
                </div>
              </div>
            </section>

            {/* Authentication */}
            <section id="authentication" className="space-y-4">
              <h2 className="text-3xl font-display font-bold text-white">Authentication</h2>
              <p className="text-muted-foreground">
                The API uses Bearer Token authentication. You must include your API key in the 
                <code className="text-primary bg-primary/10 px-1.5 py-0.5 rounded mx-1">Authorization</code> 
                header of every request.
              </p>
              <CodeBlock 
                language="bash" 
                code={`curl https://api.kobnoo.com/api/v1/user/profile \\
  -H "Authorization: Bearer YOUR_API_KEY"`} 
              />
            </section>

            {/* Endpoints Documentation */}
            <EndpointSection 
              id="auth-endpoints"
              title="Auth Endpoints"
              endpoints={[
                { method: 'POST', path: '/auth/register', desc: 'Register a new user account.' },
                { method: 'POST', path: '/auth/login', desc: 'Authenticate user and receive JWT.' },
                { method: 'POST', path: '/auth/social', desc: 'Login with social provider (Google/Apple).' },
              ]}
            />

            <EndpointSection 
              id="user-endpoints"
              title="User Endpoints"
              endpoints={[
                { method: 'GET', path: '/user/profile', desc: 'Retrieve current user profile information.' },
                { method: 'PUT', path: '/user/profile', desc: 'Update user profile settings.' },
              ]}
            />

            <EndpointSection 
              id="servers-endpoints"
              title="Server Endpoints"
              endpoints={[
                { method: 'GET', path: '/servers', desc: 'List all available VPN servers.' },
                { method: 'GET', path: '/servers/recommended', desc: 'Get the optimal server for the user.' },
                { method: 'GET', path: '/servers/{id}/status', desc: 'Get real-time status of a specific server.' },
                { method: 'GET', path: '/servers/categories', desc: 'List server categories (Streaming, Gaming).' },
              ]}
            />

            <EndpointSection 
              id="connection-endpoints"
              title="Connection Endpoints"
              endpoints={[
                { method: 'POST', path: '/connection/start', desc: 'Initiate a VPN connection session.' },
                { method: 'POST', path: '/connection/stop', desc: 'Terminate active connection.' },
                { method: 'GET', path: '/connection/status', desc: 'Get current connection metrics.' },
                { method: 'GET', path: '/connection/config', desc: 'Download WireGuard/OpenVPN configuration.' },
              ]}
            />

            <EndpointSection 
              id="subscription-endpoints"
              title="Subscription Endpoints"
              endpoints={[
                { method: 'GET', path: '/subscription/plans', desc: 'List available subscription tiers.' },
                { method: 'POST', path: '/subscription/validate', desc: 'Validate IAP receipt (iOS/Android).' },
                { method: 'GET', path: '/user/subscription', desc: 'Get current subscription details.' },
                { method: 'DELETE', path: '/user/subscription', desc: 'Cancel recurring subscription.' },
              ]}
            />

          </div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ id, label, active, onClick }: any) {
  return (
    <button
      onClick={() => onClick(id)}
      className={`w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors ${
        active === id 
          ? "bg-primary/10 text-primary font-medium" 
          : "text-muted-foreground hover:text-white hover:bg-white/5"
      }`}
    >
      {label}
    </button>
  );
}

function EndpointSection({ id, title, endpoints }: any) {
  return (
    <section id={id} className="space-y-6">
      <h2 className="text-3xl font-display font-bold text-white border-b border-white/10 pb-2">{title}</h2>
      <div className="grid gap-6">
        {endpoints.map((ep: any, i: number) => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="p-4 flex items-center gap-4 border-b border-white/10 bg-white/5">
              <Badge variant="outline" className={`
                ${ep.method === 'GET' ? 'text-blue-400 border-blue-400/30 bg-blue-400/10' : ''}
                ${ep.method === 'POST' ? 'text-green-400 border-green-400/30 bg-green-400/10' : ''}
                ${ep.method === 'PUT' ? 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10' : ''}
                ${ep.method === 'DELETE' ? 'text-red-400 border-red-400/30 bg-red-400/10' : ''}
              `}>
                {ep.method}
              </Badge>
              <code className="text-sm text-white font-mono">{ep.path}</code>
            </div>
            <div className="p-4">
              <p className="text-muted-foreground text-sm">{ep.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CodeBlock({ language, code }: any) {
  const [copied, setCopied] = React.useState(false);
  
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-xl overflow-hidden border border-white/10 bg-[#0d1117]">
      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="sm" onClick={copy} className="h-8 w-8 p-0 text-muted-foreground hover:text-white">
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </Button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm font-mono text-white/90">
        <code>{code}</code>
      </pre>
    </div>
  );
}
