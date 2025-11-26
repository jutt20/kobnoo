import React from "react";
import { MobileLayout } from "@/components/layout/MobileLayout";
import { ConnectButton } from "@/components/vpn/ConnectButton";
import mapBg from "@assets/generated_images/dark_schematic_world_map_background.png";
import { Globe, Signal, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function Home() {
  const [isConnected, setIsConnected] = React.useState(false);
  const [duration, setDuration] = React.useState(0);

  const { data: servers = [] } = useQuery({
    queryKey: ['servers'],
    queryFn: () => api.servers.getAll(),
  });

  const [selectedServer, setSelectedServer] = React.useState(servers[0]);

  React.useEffect(() => {
    if (servers.length > 0 && !selectedServer) {
      setSelectedServer(servers[0]);
    }
  }, [servers, selectedServer]);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isConnected) {
      interval = setInterval(() => setDuration(d => d + 1), 1000);
    } else {
      setDuration(0);
    }
    return () => clearInterval(interval);
  }, [isConnected]);

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!selectedServer) {
    return (
      <MobileLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      {/* Map Background */}
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
        <img 
          src={mapBg} 
          alt="World Map" 
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-between p-6 z-10 pb-24">
        
        {/* Status Card */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full glass-panel rounded-2xl p-4 flex items-center justify-between mb-8 relative z-10"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-xl border border-white/5">
              {selectedServer.flag}
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">Current Location</p>
              <h3 className="font-display font-semibold text-white">{selectedServer.city}, {selectedServer.country}</h3>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold border ${isConnected ? 'bg-primary/20 border-primary/50 text-primary' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}>
            {isConnected ? "SECURE" : "UNPROTECTED"}
          </div>
        </motion.div>

        {/* Main Button */}
        <div className="relative z-10">
          <ConnectButton isConnected={isConnected} onToggle={() => setIsConnected(!isConnected)} />
        </div>

        {/* Connection Stats */}
        <div className="w-full grid grid-cols-3 gap-4 mt-8 relative z-10">
          <div className="glass-panel rounded-xl p-3 flex flex-col items-center text-center">
            <span className="text-xs text-muted-foreground mb-1">Duration</span>
            <span className="font-mono font-bold text-white">{formatTime(duration)}</span>
          </div>
          <div className="glass-panel rounded-xl p-3 flex flex-col items-center text-center">
            <span className="text-xs text-muted-foreground mb-1">Protocol</span>
            <span className="font-mono font-bold text-primary">WireGuard</span>
          </div>
          <div className="glass-panel rounded-xl p-3 flex flex-col items-center text-center">
            <span className="text-xs text-muted-foreground mb-1">IP Address</span>
            <span className="font-mono font-bold text-white">{isConnected ? selectedServer.ipAddress : "Exposed"}</span>
          </div>
        </div>

        {/* Quick Select */}
        <div className="w-full mt-6 relative z-10">
          <p className="text-xs text-muted-foreground mb-3 font-mono uppercase tracking-widest ml-1">Recent Servers</p>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
            {servers.slice(0, 4).map(server => (
              <button 
                key={server.id}
                onClick={() => setSelectedServer(server)}
                className={`
                  flex-shrink-0 p-3 rounded-xl border transition-all
                  ${selectedServer.id === server.id 
                    ? 'bg-primary/10 border-primary/50' 
                    : 'bg-zinc-900/50 border-white/5 hover:bg-zinc-800'}
                `}
              >
                <div className="text-2xl mb-1">{server.flag}</div>
                <div className="text-xs font-medium text-white">{server.city}</div>
              </button>
            ))}
          </div>
        </div>

      </div>
    </MobileLayout>
  );
}
