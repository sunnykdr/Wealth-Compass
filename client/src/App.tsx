import { AppProvider } from "@/lib/context";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Accounts from "@/pages/Accounts";
import Budgets from "@/pages/Budgets";
import Debts from "@/pages/Debts";
import Forecast from "@/pages/Forecast";
import Settings from "@/pages/Settings";
import Navbar from "@/components/Navbar";

function Router() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 md:pl-64">
      <Navbar />
      <main className="p-4 md:p-8 max-w-7xl mx-auto">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/accounts" component={Accounts} />
          <Route path="/budgets" component={Budgets} />
          <Route path="/debts" component={Debts} />
          <Route path="/forecast" component={Forecast} />
          <Route path="/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
