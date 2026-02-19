import { useState } from "react";
import { useFinance, BudgetCategory } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Plus, Receipt, AlertTriangle, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function Budgets() {
  const { budgetCategories, transactions, addTransaction, accounts, updateBudgetLimit } = useFinance();
  
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [expense, setExpense] = useState({
    amount: "",
    category: "",
    accountId: "",
    note: "",
    date: format(new Date(), "yyyy-MM-dd")
  });

  const handleAddExpense = () => {
    if (expense.amount && expense.category && expense.accountId) {
      addTransaction({
        date: expense.date,
        amount: parseFloat(expense.amount),
        type: "expense",
        category: expense.category,
        accountId: expense.accountId,
        note: expense.note,
        createdBy: "Husband" // Mock
      });
      setIsExpenseOpen(false);
      setExpense({
        amount: "",
        category: "",
        accountId: "",
        note: "",
        date: format(new Date(), "yyyy-MM-dd")
      });
    }
  };

  const totalBudget = budgetCategories.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgetCategories.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Budgets & Expenses</h1>
          <p className="text-muted-foreground">Track monthly spending and stay within limits.</p>
        </div>
        <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="mr-2 h-5 w-5" /> Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log New Expense</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={expense.date} onChange={(e) => setExpense({...expense, date: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Amount (AED)</Label>
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    value={expense.amount} 
                    onChange={(e) => setExpense({...expense, amount: e.target.value})}
                    autoFocus 
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={expense.category} onValueChange={(v) => setExpense({...expense, category: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {budgetCategories.map(b => (
                      <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>
                    ))}
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Paid From</Label>
                 <Select value={expense.accountId} onValueChange={(v) => setExpense({...expense, accountId: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.filter(a => a.currency === 'AED' || a.type === 'Wallet').map(a => (
                      <SelectItem key={a.id} value={a.id}>{a.name} ({a.currency} {a.balance})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Note (Optional)</Label>
                <Input placeholder="What was this for?" value={expense.note} onChange={(e) => setExpense({...expense, note: e.target.value})} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddExpense}>Save Expense</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-l-4 border-l-emerald-500 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">AED {totalBudget.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">AED {totalSpent.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className={`bg-card border-l-4 shadow-sm ${totalRemaining < 0 ? 'border-l-destructive' : 'border-l-primary'}`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Remaining</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalRemaining < 0 ? 'text-destructive' : 'text-primary'}`}>
              AED {totalRemaining.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Budget Categories</CardTitle>
            <CardDescription>Monthly allocation status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {budgetCategories.map((category) => (
                <BudgetRow key={category.id} category={category} updateLimit={updateBudgetLimit} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transactions.filter(t => t.type === 'expense').slice(0, 5).map(t => (
              <div key={t.id} className="flex items-center justify-between border-b border-border last:border-0 pb-3 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-medium">{t.category}</div>
                    <div className="text-xs text-muted-foreground">{t.date} • {t.note || 'No note'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-foreground">- AED {t.amount}</div>
                  <div className="text-xs text-muted-foreground">
                    {accounts.find(a => a.id === t.accountId)?.name}
                  </div>
                </div>
              </div>
            ))}
            {transactions.filter(t => t.type === 'expense').length === 0 && (
              <div className="text-center py-8 text-muted-foreground">No expenses logged yet.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function BudgetRow({ category, updateLimit }: { category: BudgetCategory, updateLimit: any }) {
  const percent = Math.min((category.spent / category.limit) * 100, 100);
  const isOver = category.spent > category.limit;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-medium">{category.name}</span>
          {isOver && <AlertTriangle className="w-4 h-4 text-destructive" />}
        </div>
        <div className="text-sm">
          <span className={isOver ? "font-bold text-destructive" : "font-medium"}>
            {category.spent.toLocaleString()}
          </span>
          <span className="text-muted-foreground"> / {category.limit.toLocaleString()} AED</span>
        </div>
      </div>
      <Progress value={percent} className={`h-3 ${isOver ? "[&>div]:bg-destructive" : ""}`} />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{Math.round(percent)}% used</span>
        <span>{category.limit - category.spent} AED left</span>
      </div>
    </div>
  );
}
