import { useState } from "react";
import { useFinance, Account } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wallet, Plus, RefreshCw, TrendingUp, Edit2, Trash2, AlertCircle } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function Accounts() {
  const { accounts, addAccount, updateAccountBalance, setExchangeRate, exchangeRates, getAccountBalanceInAED, totalNetWorthAED, updateAccount, removeAccount } = useFinance();
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  const [newAccount, setNewAccount] = useState<Partial<Account>>({
    name: "",
    type: "Bank",
    currency: "AED",
    balance: 0
  });

  const handleCreateAccount = () => {
    if (newAccount.name && newAccount.balance !== undefined) {
      addAccount({
        id: Math.random().toString(36).substr(2, 9),
        name: newAccount.name,
        type: newAccount.type as any,
        currency: newAccount.currency as any,
        balance: Number(newAccount.balance),
        manualRate: newAccount.currency === 'AED' ? 1 : undefined
      });
      setIsAddOpen(false);
      setNewAccount({ name: "", type: "Bank", currency: "AED", balance: 0 });
    }
  };

  const [ratesOpen, setRatesOpen] = useState(false);
  const [tempRates, setTempRates] = useState(exchangeRates);

  const saveRates = () => {
    Object.entries(tempRates).forEach(([curr, rate]) => setExchangeRate(curr, rate));
    setRatesOpen(false);
  };

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Accounts</h1>
          <p className="text-muted-foreground">Manage your assets, bank accounts, and foreign currency.</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={ratesOpen} onOpenChange={setRatesOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <TrendingUp className="mr-2 h-4 w-4" /> Exchange Rates
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update Exchange Rates</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Label>INR to AED</Label>
                  <Input 
                    type="number" 
                    step="0.001" 
                    value={tempRates["INR"]} 
                    onChange={(e) => setTempRates({...tempRates, "INR": parseFloat(e.target.value)})} 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Label>Gold (AED/gram)</Label>
                  <Input 
                    type="number" 
                    step="0.1" 
                    value={tempRates["GOLD_GRAMS"]} 
                    onChange={(e) => setTempRates({...tempRates, "GOLD_GRAMS": parseFloat(e.target.value)})} 
                  />
                </div>
                 <div className="grid grid-cols-2 gap-4 items-center">
                  <Label>USD to AED</Label>
                  <Input 
                    type="number" 
                    step="0.01" 
                    value={tempRates["USD"]} 
                    onChange={(e) => setTempRates({...tempRates, "USD": parseFloat(e.target.value)})} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={saveRates}>Save Rates</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Add Account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Account</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Account Name</Label>
                  <Input 
                    placeholder="e.g. ADCB Savings" 
                    value={newAccount.name} 
                    onChange={(e) => setNewAccount({...newAccount, name: e.target.value})} 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={newAccount.type} onValueChange={(v: any) => setNewAccount({...newAccount, type: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Bank">Bank</SelectItem>
                        <SelectItem value="Wallet">Wallet/Cash</SelectItem>
                        <SelectItem value="Asset">Asset (Gold/Property)</SelectItem>
                        <SelectItem value="Investment">Investment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={newAccount.currency} onValueChange={(v: any) => setNewAccount({...newAccount, currency: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AED">AED</SelectItem>
                        <SelectItem value="INR">INR</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="GOLD_GRAMS">Gold (Grams)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Current Balance</Label>
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    value={newAccount.balance} 
                    onChange={(e) => setNewAccount({...newAccount, balance: parseFloat(e.target.value)})} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreateAccount}>Create Account</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-3 bg-gradient-to-r from-primary/90 to-primary text-primary-foreground border-none shadow-lg">
          <CardContent className="p-8 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <p className="text-primary-foreground/80 font-medium mb-1">Total Net Worth</p>
              <h2 className="text-5xl font-bold font-display tracking-tight">AED {totalNetWorthAED.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h2>
            </div>
            <div className="flex gap-4 text-sm bg-black/10 p-4 rounded-lg backdrop-blur-sm">
              <div>
                <span className="block text-primary-foreground/60">Liquid Cash</span>
                <span className="font-bold">AED {accounts.filter(a => a.type !== 'Asset').reduce((sum, a) => sum + getAccountBalanceInAED(a), 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="w-px bg-primary-foreground/20"></div>
              <div>
                <span className="block text-primary-foreground/60">Assets/Gold</span>
                <span className="font-bold">AED {accounts.filter(a => a.type === 'Asset').reduce((sum, a) => sum + getAccountBalanceInAED(a), 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {accounts.map((account) => (
          <AccountCard key={account.id} account={account} updateBalance={updateAccountBalance} getBalanceAED={getAccountBalanceInAED} updateAccount={updateAccount} removeAccount={removeAccount} allAccounts={accounts} />
        ))}
      </div>
    </div>
  );
}

function AccountCard({ account, updateBalance, getBalanceAED, updateAccount, removeAccount, allAccounts }: { account: Account, updateBalance: any, getBalanceAED: any, updateAccount: any, removeAccount: any, allAccounts: Account[] }) {
  const [isEditingBalance, setIsEditingBalance] = useState(false);
  const [tempBalance, setTempBalance] = useState(account.balance.toString());
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState(account.name);
  const [reassignTo, setReassignTo] = useState("");

  const handleSaveBalance = () => {
    updateBalance(account.id, parseFloat(tempBalance));
    setIsEditingBalance(false);
  };

  const handleUpdateInfo = () => {
    updateAccount(account.id, { name: editName });
    setIsEditOpen(false);
  };

  return (
    <Card className="group hover:shadow-md transition-all duration-300 overflow-hidden border-l-4" style={{ borderLeftColor: account.type === 'Asset' ? 'hsl(var(--chart-4))' : account.type === 'Wallet' ? 'hsl(var(--chart-2))' : 'hsl(var(--primary))' }}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            {account.name}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Edit2 className="h-3 w-3" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Account</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Account Name</Label>
                    <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleUpdateInfo}>Save Changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardTitle>
          <CardDescription>{account.type} • {account.currency}</CardDescription>
        </div>
        <div className="flex gap-1 items-center">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the account. Please select an account to reassign all linked transactions to:
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                <Select value={reassignTo} onValueChange={setReassignTo}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select replacement account" />
                  </SelectTrigger>
                  <SelectContent>
                    {allAccounts.filter(a => a.id !== account.id).map(a => (
                      <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => reassignTo && removeAccount(account.id, reassignTo)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <div className={`p-2 rounded-full ${account.type === 'Bank' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mt-2">
          {isEditingBalance ? (
            <div className="flex gap-2">
              <Input 
                type="number" 
                value={tempBalance} 
                onChange={(e) => setTempBalance(e.target.value)}
                className="h-9 text-lg font-bold"
                autoFocus
              />
              <Button size="sm" onClick={handleSaveBalance}>Save</Button>
            </div>
          ) : (
            <div className="flex justify-between items-end">
              <div>
                <div className="text-2xl font-bold font-display tracking-tight cursor-pointer hover:underline decoration-dashed decoration-muted-foreground/50" onClick={() => setIsEditingBalance(true)}>
                  {account.currency === 'AED' ? 'AED' : account.currency === 'INR' ? '₹' : account.currency === 'GOLD_GRAMS' ? '' : '$'} {account.balance.toLocaleString()} 
                  {account.currency === 'GOLD_GRAMS' && <span className="text-sm font-normal text-muted-foreground ml-1">grams</span>}
                </div>
                {account.currency !== 'AED' && (
                  <p className="text-xs text-muted-foreground mt-1">
                    ≈ AED {getBalanceAED(account).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                )}
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setIsEditingBalance(true)}>
                <RefreshCw className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
