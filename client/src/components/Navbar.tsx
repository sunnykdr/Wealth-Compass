import { Link, useLocation } from "wouter";
import { LayoutDashboard, Wallet, PiggyBank, Users, TrendingUp, Settings, Menu, UserCircle, LogOut, ChevronDown } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useFinance } from "@/lib/context";
import { useState } from "react";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Accounts", icon: Wallet, href: "/accounts" },
  { label: "Budgets", icon: PiggyBank, href: "/budgets" },
  { label: "Ledger", icon: Users, href: "/debts" },
  { label: "Forecast", icon: TrendingUp, href: "/forecast" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

export default function Navbar() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { currentUser, setCurrentUser, logout } = useFinance();

  const NavContent = () => (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-2xl font-display font-bold text-sidebar-foreground flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-lg">Z</div>
          Nazm
        </h1>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all cursor-pointer group ${
                  isActive ? "bg-primary/10 text-primary font-medium" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}
                onClick={() => setOpen(false)}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-sidebar-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full flex items-center justify-between px-2 hover:bg-sidebar-accent">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs">
                  {currentUser[0]}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium leading-none">{currentUser}</p>
                  <p className="text-[10px] text-muted-foreground">Family Member</p>
                </div>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuLabel>Switch Profile</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setCurrentUser("Ashique")}>Ashique {currentUser === "Ashique" && "✓"}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setCurrentUser("Ridha")}>Ridha {currentUser === "Ridha" && "✓"}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 w-64 hidden md:block z-40"><NavContent /></aside>
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-md border-b flex items-center justify-between px-4 z-50">
        <span className="font-display font-bold text-lg flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-primary text-white flex items-center justify-center text-xs">Z</div> Nazm
        </span>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><Button variant="ghost" size="icon"><Menu className="w-5 h-5" /></Button></SheetTrigger>
          <SheetContent side="left" className="p-0 w-64"><NavContent /></SheetContent>
        </Sheet>
      </div>
    </>
  );
}
