import { MobileLayout } from "@/components/layout/MobileLayout";
import { Search, Signal, Star, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function Servers() {
  const [search, setSearch] = useState("");

  const { data: servers = [], isLoading } = useQuery({
    queryKey: ['servers'],
    queryFn: () => api.servers.getAll(),
  });

  const filteredServers = servers.filter(s => 
    s.country.toLowerCase().includes(search.toLowerCase()) ||
    s.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MobileLayout>
      <div className="p-6 pb-24 flex flex-col h-full">
        <h2 className="font-display font-bold text-2xl mb-6 neon-text text-white">Select Location</h2>
        
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search servers..." 
            className="pl-10 bg-zinc-900/50 border-white/10 focus:border-primary/50 rounded-xl h-12"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-muted-foreground">Loading servers...</div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {filteredServers.map((server, index) => (
              <motion.div
                key={server.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-panel p-4 rounded-xl flex items-center justify-between group cursor-pointer hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{server.flag}</span>
                  <div>
                    <h4 className="font-medium text-white group-hover:text-primary transition-colors">{server.country}</h4>
                    <p className="text-xs text-muted-foreground">{server.city}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {server.tier === 'premium' && (
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star className="w-3 h-3 fill-current" />
                      <span className="text-[10px] font-bold uppercase">Prem</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${server.currentLoad < 50 ? 'bg-green-500' : server.currentLoad < 80 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                    <span className="text-xs text-muted-foreground font-mono">{server.ping}ms</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
