import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Home } from "@/pages/Home";
import { Servers } from "@/pages/Servers";
import { Admin } from "@/pages/Admin";
import { Landing } from "@/pages/Landing";
import { Docs } from "@/pages/Docs";

function Router() {
  return (
    <Switch>
      {/* Public Landing Page */}
      <Route path="/" component={Landing} />
      
      {/* Documentation */}
      <Route path="/docs" component={Docs} />
      
      {/* Mobile App Routes */}
      <Route path="/app" component={Home} />
      <Route path="/servers" component={Servers} />
      <Route path="/settings" component={() => <div className="p-8 text-center text-white">Settings Placeholder</div>} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={Admin} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
