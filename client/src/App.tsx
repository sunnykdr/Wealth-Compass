import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { AppProvider, useFinance } from "./lib/context";
import Navbar from "@/components/Navbar";
import Dashboard from "@/pages/Dashboard";
import Accounts from "@/pages/Accounts";
import Budgets from "@/pages/Budgets";
import Debts from "@/pages/Debts";
import Forecast from "@/pages/Forecast";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/not-found";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Login() {
  const { login } = useFinance();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-2xl border-none">
        <CardHeader className="text-center space-y-1">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground mx-auto text-3xl font-bold shadow-lg mb-4">Z</div>
          <CardTitle className="text-3xl font-display font-bold">Welcome to Nazm</CardTitle>
          <CardDescription>Secure Household Finance Tracking</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="family@home.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="space-y-2"><Label>Password</Label><Input type="password" placeholder="••••••••" value={pass} onChange={(e) => setPass(e.target.value)} /></div>
          <Button className="w-full h-12 text-lg mt-4" onClick={() => login(email, pass)}>Get Started</Button>
          <p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest mt-4">Safe & Encrypted Session</p>
        </CardContent>
      </Card>
    </div>
  );
}

function Router() {
  const { isLoggedIn } = useFinance();

  if (!isLoggedIn) return <Login />;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background">
      <Navbar />
      <main className="flex-1 p-4 md:p-8 md:ml-64 overflow-x-hidden">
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
        <Router />
        <Toaster />
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
