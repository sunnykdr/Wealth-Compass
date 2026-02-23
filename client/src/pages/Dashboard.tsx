import { useFinance } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownLeft, Wallet, TrendingUp, AlertCircle, CreditCard, PieChart, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";

export default function Dashboard() {
  const { accounts, totalNetWorthAED, budgetCategories, debts, getAccountBalanceInAED } = useFinance();

  // Quick Stats
  const totalDebtYouOwe = debts.reduce((sum, d) => {
    const bal = d.transactions.reduce((acc: number, t: any) => {
      if (t.type === "borrowed") return acc - t.amount;
      if (t.type === "they_paid") return acc - t.amount;
      if (t.type === "lent") return acc + t.amount;
      if (t.type === "i_paid") return acc + t.amount;
      return acc;
    }, 0);
    return bal < 0 ? sum + Math.abs(bal) : sum;
  }, 0);
  
  const totalOwedToYou = debts.reduce((sum, d) => {
    const bal = d.transactions.reduce((acc: number, t: any) => {
      if (t.type === "borrowed") return acc - t.amount;
      if (t.type === "they_paid") return acc - t.amount;
      if (t.type === "lent") return acc + t.amount;
      if (t.type === "i_paid") return acc + t.amount;
      return acc;
    }, 0);
    return bal > 0 ? sum + bal : sum;
  }, 0);

  const expenseCategories = budgetCategories.filter(b => b.type === "expense");
  const totalBudgetLimit = expenseCategories.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = expenseCategories.reduce((sum, b) => sum + b.spent, 0);
  const budgetProgress = totalBudgetLimit > 0 ? (totalSpent / totalBudgetLimit) * 100 : 0;

  const topAccounts = [...accounts].sort((a, b) => getAccountBalanceInAED(b) - getAccountBalanceInAED(a)).slice(0, 3);

  return (
    <div className="space-y-6 pt-16 md:pt-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Overview</h1>
          <p className="text-muted-foreground">Welcome back, here's your financial summary.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/accounts">
            <Button>
              <Wallet className="mr-2 h-4 w-4" /> Manage Accounts
            </Button>
          </Link>
          <Link href="/budgets">
            <Button variant="outline">
              <PieChart className="mr-2 h-4 w-4" /> Add Expense/Income
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary text-primary-foreground shadow-lg shadow-primary/20 border-none relative overflow-hidden">
          <div className="absolute right-0 top-0 p-8 opacity-10">
            <Wallet className="w-32 h-32" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary-foreground/80">Net Worth (AED)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold font-display tracking-tight">
              AED {totalNetWorthAED.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
            <p className="text-xs mt-2 text-primary-foreground/60 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" /> across {accounts.length} accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium">Monthly Budget</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display">
              {Math.round(budgetProgress)}% <span className="text-muted-foreground text-sm font-normal">spent</span>
            </div>
            <Progress value={budgetProgress} className="h-2 mt-3 mb-1" />
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span>AED {totalSpent.toLocaleString()} spent</span>
              <span>AED {(totalBudgetLimit - totalSpent).toLocaleString()} remaining</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium">Debts Ledger</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm text-muted-foreground">You Owe</div>
              <div className="font-bold text-destructive">AED {totalDebtYouOwe.toLocaleString()}</div>
            </div>
            <div className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">Owed to You</div>
              <div className="font-bold text-emerald-600">AED {totalOwedToYou.toLocaleString()}</div>
            </div>
            <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
              <span className="text-xs font-medium">Net Position</span>
              <span className={`text-lg font-bold ${(totalOwedToYou - totalDebtYouOwe) >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
                {(totalOwedToYou - totalDebtYouOwe) >= 0 ? '+' : ''} AED {(totalOwedToYou - totalDebtYouOwe).toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Accounts & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Your Accounts</CardTitle>
            <CardDescription>Liquid assets and savings breakdown</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topAccounts.map(acc => (
              <div key={acc.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card/50 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${acc.type === 'Bank' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : acc.type === 'Asset' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
                    {acc.type === 'Bank' ? <CreditCard className="w-5 h-5" /> : acc.type === 'Asset' ? <Wallet className="w-5 h-5" /> : <Wallet className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="font-medium">{acc.name}</div>
                    <div className="text-xs text-muted-foreground">{acc.type} • {acc.currency}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold font-display">
                    {acc.currency} {acc.balance.toLocaleString()}
                  </div>
                  {acc.currency !== "AED" && (
                    <div className="text-xs text-muted-foreground">
                      ≈ AED {getAccountBalanceInAED(acc).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <Link href="/accounts">
              <Button variant="ghost" className="w-full text-xs text-muted-foreground mt-2">View all accounts</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader>
            <CardTitle>Budget Health</CardTitle>
            <CardDescription>Expense categories nearing limits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {expenseCategories
              .filter(b => b.limit > 0)
              .sort((a, b) => (b.spent / b.limit) - (a.spent / a.limit))
              .slice(0, 4)
              .map(budget => {
                const percent = (budget.spent / budget.limit) * 100;
                const isOver = percent > 100;
                return (
                  <div key={budget.id} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{budget.name}</span>
                      <span className={isOver ? "text-destructive font-bold" : "text-muted-foreground"}>
                        {Math.round(percent)}%
                      </span>
                    </div>
                    <Progress 
                      value={percent} 
                      className={`h-2 ${isOver ? "bg-red-100 dark:bg-red-900/20" : ""}`} 
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{budget.spent} / {budget.limit} AED</span>
                      {isOver && <span className="text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Over budget</span>}
                    </div>
                  </div>
                )
              })}
              {expenseCategories.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm italic">No expense budgets set.</div>
              )}
              <Link href="/budgets">
                <Button variant="ghost" className="w-full text-xs text-muted-foreground mt-2">View full budget</Button>
              </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
