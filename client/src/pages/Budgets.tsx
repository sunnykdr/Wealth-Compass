import { useState } from "react";
import { useFinance, BudgetCategory } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Plus, Receipt, AlertTriangle, Settings2, Trash2, Edit2, ArrowDownLeft, ArrowUpRight, RefreshCw, Wallet } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function Budgets() {
  const {
    budgetCategories,
    transactions,
    addTransaction,
    accounts,
    updateBudgetLimit,
    addBudgetCategory,
    removeBudgetCategory,
    updateTransaction,
    removeTransaction,
    fixedMonthlyIncome,
    setFixedMonthlyIncome
  } = useFinance();
  
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<any>(null);
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", limit: "", type: "expense" as "income" | "expense" });
  const [expense, setExpense] = useState({
    amount: "",
    category: "",
    accountId: "",
    note: "",
    date: format(new Date(), "yyyy-MM-dd"),
    type: "expense" as "expense" | "income" | "transfer",
    toAccountId: ""
  });

  const handleAddExpense = () => {
    if (expense.amount && (expense.type === 'transfer' ? (expense.accountId && expense.toAccountId) : (expense.category && expense.accountId))) {
      const txData = {
        date: expense.date,
        amount: parseFloat(expense.amount),
        type: expense.type,
        category: expense.type === 'transfer' ? 'Transfer' : expense.category,
        accountId: expense.accountId,
        toAccountId: expense.type === 'transfer' ? expense.toAccountId : undefined,
        note: expense.note,
        createdBy: "Husband"
      };

      if (editingTx) {
        updateTransaction(editingTx.id, txData);
      } else {
        addTransaction(txData);
      }

      setIsExpenseOpen(false);
      setEditingTx(null);
      setExpense({
        amount: "",
        category: "",
        accountId: "",
        note: "",
        date: format(new Date(), "yyyy-MM-dd"),
        type: "expense",
        toAccountId: ""
      });
    }
  };

  const openEditTx = (tx: any) => {
    setEditingTx(tx);
    setExpense({
      amount: tx.amount.toString(),
      category: tx.category,
      accountId: tx.accountId,
      note: tx.note || "",
      date: tx.date,
      type: tx.type,
      toAccountId: tx.toAccountId || ""
    });
    setIsExpenseOpen(true);
  };

  const handleAddCategory = () => {
    if (newCategory.name && newCategory.limit) {
      addBudgetCategory(newCategory.name, parseFloat(newCategory.limit), newCategory.type);
      setNewCategory({ name: "", limit: "", type: "expense" });
    }
  };

  const totalBudget = budgetCategories.filter(c => c.type === 'expense').reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgetCategories.filter(c => c.type === 'expense').reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Finances</h1>
          <p className="text-muted-foreground">Manage your budgets, income, and track every dirham.</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isManageOpen} onOpenChange={setIsManageOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings2 className="mr-2 h-4 w-4" /> Manage Categories
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Manage Categories</DialogTitle>
                <DialogDescription>Define your monthly income and expense buckets.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-4 border-b pb-4">
                  <Label className="text-sm font-semibold">Default Monthly Salary</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      placeholder="AED 0.00" 
                      value={fixedMonthlyIncome || ""} 
                      onChange={(e) => setFixedMonthlyIncome(parseFloat(e.target.value) || 0)} 
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">This amount will be used as your base income in the 12-month forecast.</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Add New Category</Label>
                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-5 space-y-1">
                      <Input placeholder="Name" value={newCategory.name} onChange={(e) => setNewCategory({...newCategory, name: e.target.value})} />
                    </div>
                    <div className="col-span-3 space-y-1">
                      <Input type="number" placeholder="Limit" value={newCategory.limit} onChange={(e) => setNewCategory({...newCategory, limit: e.target.value})} />
                    </div>
                    <div className="col-span-3 space-y-1">
                      <Select value={newCategory.type} onValueChange={(v: any) => setNewCategory({...newCategory, type: v})}>
                        <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="expense">Expense</SelectItem>
                          <SelectItem value="income">Income</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-1">
                      <Button size="icon" className="w-full" onClick={handleAddCategory} disabled={!newCategory.name || !newCategory.limit}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-2 mt-4">
                  {budgetCategories.map(cat => (
                    <div key={cat.id} className="flex items-center gap-3 p-2 rounded-lg border bg-muted/30">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium">{cat.name}</div>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${cat.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {cat.type}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">Monthly: AED {cat.limit}</div>
                      </div>
                      <div className="flex items-center gap-2">
                         <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Edit2 className="h-4 w-4" /></Button>
                          </DialogTrigger>
                          <DialogContent>
                             <DialogHeader><DialogTitle>Edit {cat.name}</DialogTitle></DialogHeader>
                             <div className="py-4">
                               <Label>Monthly Target/Limit (AED)</Label>
                               <Input type="number" defaultValue={cat.limit} onBlur={(e) => updateBudgetLimit(cat.id, parseFloat(e.target.value))} />
                             </div>
                          </DialogContent>
                        </Dialog>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeBudgetCategory(cat.id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isExpenseOpen} onOpenChange={(o) => { if(!o) setEditingTx(null); setIsExpenseOpen(o); }}>
            <DialogTrigger asChild>
              <Button className="shadow-lg shadow-primary/20">
                <Plus className="mr-2 h-5 w-5" /> Add Transaction
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTx ? 'Edit Transaction' : 'Log Transaction'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Transaction Type</Label>
                  <Select value={expense.type} onValueChange={(v: any) => setExpense({...expense, type: v, category: ""})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input type="date" value={expense.date} onChange={(e) => setExpense({...expense, date: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Amount (AED)</Label>
                    <Input type="number" placeholder="0.00" value={expense.amount} onChange={(e) => setExpense({...expense, amount: e.target.value})} autoFocus />
                  </div>
                </div>
                
                {expense.type !== 'transfer' && (
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={expense.category} onValueChange={(v) => setExpense({...expense, category: v})}>
                      <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                      <SelectContent>
                        {budgetCategories.filter(c => c.type === expense.type).map(b => (
                          <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>
                        ))}
                        <SelectItem value="Other">Other</SelectItem>
                        <SelectItem value="Ledger">Ledger</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{expense.type === 'transfer' ? 'From' : 'Account'}</Label>
                    <Select value={expense.accountId} onValueChange={(v) => setExpense({...expense, accountId: v})}>
                      <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                      <SelectContent>
                        {accounts.map(a => (
                          <SelectItem key={a.id} value={a.id}>{a.name} ({a.balance})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {expense.type === 'transfer' && (
                    <div className="space-y-2">
                      <Label>To</Label>
                      <Select value={expense.toAccountId} onValueChange={(v) => setExpense({...expense, toAccountId: v})}>
                        <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                        <SelectContent>
                          {accounts.map(a => (
                            <SelectItem key={a.id} value={a.id}>{a.name} ({a.balance})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Note</Label>
                  <Input placeholder="What was this for?" value={expense.note} onChange={(e) => setExpense({...expense, note: e.target.value})} />
                </div>
              </div>
              <DialogFooter className="flex justify-between items-center sm:justify-between">
                {editingTx && (
                  <Button variant="destructive" size="sm" onClick={() => { removeTransaction(editingTx.id); setIsExpenseOpen(false); }}>
                    <Trash2 className="h-4 w-4 mr-2" /> Delete
                  </Button>
                )}
                <Button onClick={handleAddExpense}>{editingTx ? 'Update' : 'Save'} Transaction</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Budget Status</CardTitle>
            <CardDescription>Monthly allocation for expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {budgetCategories.filter(c => c.type === 'expense').map((category) => (
                <BudgetRow key={category.id} category={category} updateLimit={updateBudgetLimit} />
              ))}
              {budgetCategories.filter(c => c.type === 'expense').length === 0 && (
                <div className="text-center py-12 text-muted-foreground">No expense categories.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>All transactions across accounts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {transactions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground italic">No transactions yet.</div>
              ) : (
                transactions.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg border bg-card/50 hover:bg-muted/50 transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'expense' ? 'bg-red-100 text-red-600' : tx.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                        {tx.type === 'expense' ? <ArrowDownLeft className="w-5 h-5" /> : tx.type === 'income' ? <ArrowUpRight className="w-5 h-5" /> : <RefreshCw className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="font-medium text-sm truncate max-w-[150px]">{tx.category}</div>
                        <div className="text-[10px] text-muted-foreground">{format(parseISO(tx.date), "dd MMM yy")} • {tx.note || 'No note'}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`font-bold text-sm ${tx.type === 'expense' ? 'text-red-600' : tx.type === 'income' ? 'text-emerald-600' : 'text-blue-600'}`}>
                        {tx.type === 'expense' ? '-' : tx.type === 'income' ? '+' : ''} {tx.amount.toLocaleString()}
                      </div>
                      <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => openEditTx(tx)}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BudgetRow({ category, updateLimit }: { category: BudgetCategory, updateLimit: any }) {
  const percent = category.limit > 0 ? Math.min((category.spent / category.limit) * 100, 100) : 0;
  const isOver = category.spent > category.limit && category.limit > 0;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">{category.name}</span>
          {isOver && <AlertTriangle className="w-3.5 h-3.5 text-destructive" />}
        </div>
        <div className="text-xs">
          <span className={isOver ? "font-bold text-destructive" : "font-medium"}>{category.spent.toLocaleString()}</span>
          <span className="text-muted-foreground"> / {category.limit.toLocaleString()} AED</span>
        </div>
      </div>
      <Progress value={percent} className={`h-2 ${isOver ? "[&>div]:bg-destructive" : ""}`} />
    </div>
  );
}
