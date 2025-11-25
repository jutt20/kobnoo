import React from "react";
import { Link, useLocation } from "wouter";
import { Shield, Globe, Settings, Menu, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MobileLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col max-w-md mx-auto relative border-x border-white/5 shadow-2xl overflow-hidden">
      {/* Header */}
      <header className="p-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <Shield className="text-primary w-6 h-6" fill="currentColor" fillOpacity={0.2} />
          <Link href="/">
            <span className="font-display font-bold text-xl tracking-wide cursor-pointer">KÒBNOO</span>
          </Link>
        </div>
        <div className="flex gap-2">
          <Link href="/admin">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/10">
              <Settings className="w-5 h-5" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/10">
            <User className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-10">
        {children}
      </main>

      {/* Bottom Nav */}
      <nav className="glass-panel m-4 mb-6 rounded-full p-2 flex justify-around items-center z-20">
        <Link href="/app">
          <Button 
            variant="ghost" 
            className={`rounded-full w-12 h-12 ${location === '/app' ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}
          >
            <Shield className="w-6 h-6" />
          </Button>
        </Link>
        <Link href="/servers">
          <Button 
            variant="ghost" 
            className={`rounded-full w-12 h-12 ${location === '/servers' ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}
          >
            <Globe className="w-6 h-6" />
          </Button>
        </Link>
        <Link href="/settings">
          <Button 
            variant="ghost" 
            className={`rounded-full w-12 h-12 ${location === '/settings' ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}
          >
            <Menu className="w-6 h-6" />
          </Button>
        </Link>
      </nav>
    </div>
  );
}
