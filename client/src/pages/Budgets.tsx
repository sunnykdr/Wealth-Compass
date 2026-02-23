import { useState } from "react";
import { useFinance, BudgetCategory } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Plus, Receipt, AlertTriangle, Settings2, Trash2, Edit2, ArrowDownLeft, ArrowUpRight, RefreshCw, FileSpreadsheet } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function Budgets() {
  const {
    budgetCategories, transactions, addTransaction, accounts, updateBudgetLimit,
    addBudgetCategory, removeBudgetCategory, updateTransaction, removeTransaction,
    fixedMonthlyIncome, setFixedMonthlyIncome, currentUser, exportToExcel
  } = useFinance();
  
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<any>(null);
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", limit: "0", type: "expense" as "income" | "expense" });
  const [expense, setExpense] = useState({
    amount: "", category: "", accountId: "", note: "",
    date: format(new Date(), "yyyy-MM-dd"), type: "expense" as "expense" | "income" | "transfer",
    toAccountId: ""
  });

  const handleAddExpense = () => {
    if (expense.amount && (expense.type === 'transfer' ? (expense.accountId && expense.toAccountId) : (expense.category && expense.accountId))) {
      const txData = {
        date: expense.date, amount: parseFloat(expense.amount), type: expense.type,
        category: expense.type === 'transfer' ? 'Transfer' : expense.category,
        accountId: expense.accountId, toAccountId: expense.type === 'transfer' ? expense.toAccountId : undefined,
        note: expense.note, createdBy: currentUser
      };
      if (editingTx) updateTransaction(editingTx.id, txData);
      else addTransaction(txData);
      setIsExpenseOpen(false);
      setEditingTx(null);
      setExpense({ amount: "", category: "", accountId: "", note: "", date: format(new Date(), "yyyy-MM-dd"), type: "expense", toAccountId: "" });
    }
  };

  const openEditTx = (tx: any) => {
    setEditingTx(tx);
    setExpense({ amount: tx.amount.toString(), category: tx.category, accountId: tx.accountId, note: tx.note || "", date: tx.date, type: tx.type, toAccountId: tx.toAccountId || "" });
    setIsExpenseOpen(true);
  };

  const handleAddCategory = () => {
    if (newCategory.name) {
      addBudgetCategory(newCategory.name, parseFloat(newCategory.limit || "0"), newCategory.type);
      setNewCategory({ name: "", limit: "0", type: "expense" });
    }
  };

  const totalBudget = budgetCategories.filter(c => c.type === 'expense').reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgetCategories.filter(c => c.type === 'expense').reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Nazm Budgets</h1>
          <p className="text-muted-foreground">Logged in as {currentUser}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToExcel}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Export Excel
          </Button>
          <Dialog open={isManageOpen} onOpenChange={setIsManageOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings2 className="mr-2 h-4 w-4" /> Categories
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Manage Categories</DialogTitle>
                <DialogDescription>Define your income and expense buckets.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-4 border-b pb-4">
                  <Label className="text-sm font-semibold">Fixed Monthly Income</Label>
                  <Input type="number" placeholder="AED 0.00" value={fixedMonthlyIncome || ""} onChange={(e) => setFixedMonthlyIncome(parseFloat(e.target.value) || 0)} />
                  <p className="text-[10px] text-muted-foreground italic">Base income for forecasting.</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-muted-foreground">Add New</Label>
                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-5"><Input placeholder="Name" value={newCategory.name} onChange={(e) => setNewCategory({...newCategory, name: e.target.value})} /></div>
                    <div className="col-span-3">
                      {newCategory.type === 'expense' && <Input type="number" placeholder="Limit" value={newCategory.limit} onChange={(e) => setNewCategory({...newCategory, limit: e.target.value})} />}
                    </div>
                    <div className="col-span-3">
                      <Select value={newCategory.type} onValueChange={(v: any) => setNewCategory({...newCategory, type: v, limit: v === 'income' ? '0' : newCategory.limit})}>
                        <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="expense">Expense</SelectItem><SelectItem value="income">Income</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-1"><Button size="icon" className="w-full" onClick={handleAddCategory} disabled={!newCategory.name}><Plus className="h-4 w-4" /></Button></div>
                  </div>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-2 mt-4">
                  {budgetCategories.map(cat => (
                    <div key={cat.id} className="flex items-center gap-3 p-2 rounded-lg border bg-muted/30">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium">{cat.name}</div>
                          <span className={`text-[9px] px-1 py-0.5 rounded uppercase font-bold ${cat.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{cat.type}</span>
                        </div>
                        {cat.type === 'expense' && <div className="text-[10px] text-muted-foreground">Limit: AED {cat.limit}</div>}
                      </div>
                      <div className="flex items-center gap-2">
                        {cat.type === 'expense' && (
                          <Dialog>
                            <DialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7"><Edit2 className="h-3.5 w-3.5" /></Button></DialogTrigger>
                            <DialogContent><DialogHeader><DialogTitle>Edit Limit</DialogTitle></DialogHeader><div className="py-4"><Input type="number" defaultValue={cat.limit} onBlur={(e) => updateBudgetLimit(cat.id, parseFloat(e.target.value))} /></div></DialogContent>
                          </Dialog>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeBudgetCategory(cat.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isExpenseOpen} onOpenChange={(o) => { if(!o) setEditingTx(null); setIsExpenseOpen(o); }}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Expense/Income</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{editingTx ? 'Edit' : 'Add'} Transaction</DialogTitle></DialogHeader>
              <div className="space-y-3 py-2">
                <Select value={expense.type} onValueChange={(v: any) => setExpense({...expense, type: v, category: ""})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="expense">Expense</SelectItem><SelectItem value="income">Income</SelectItem><SelectItem value="transfer">Transfer</SelectItem></SelectContent>
                </Select>
                <div className="grid grid-cols-2 gap-3">
                  <Input type="date" value={expense.date} onChange={(e) => setExpense({...expense, date: e.target.value})} />
                  <Input type="number" placeholder="Amount" value={expense.amount} onChange={(e) => setExpense({...expense, amount: e.target.value})} />
                </div>
                {expense.type !== 'transfer' && (
                  <Select value={expense.category} onValueChange={(v) => setExpense({...expense, category: v})}>
                    <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                    <SelectContent>
                      {budgetCategories.filter(c => c.type === expense.type).map(b => <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>)}
                      <SelectItem value="Other">Other</SelectItem><SelectItem value="Ledger">Ledger</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <Select value={expense.accountId} onValueChange={(v) => setExpense({...expense, accountId: v})}>
                    <SelectTrigger><SelectValue placeholder="Account" /></SelectTrigger>
                    <SelectContent>{accounts.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
                  </Select>
                  {expense.type === 'transfer' && (
                    <Select value={expense.toAccountId} onValueChange={(v) => setExpense({...expense, toAccountId: v})}>
                      <SelectTrigger><SelectValue placeholder="To Account" /></SelectTrigger>
                      <SelectContent>{accounts.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
                    </Select>
                  )}
                </div>
                <Input placeholder="Note" value={expense.note} onChange={(e) => setExpense({...expense, note: e.target.value})} />
              </div>
              <DialogFooter>
                {editingTx && <Button variant="destructive" size="sm" onClick={() => { removeTransaction(editingTx.id); setIsExpenseOpen(false); }}>Delete</Button>}
                <Button onClick={handleAddExpense}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-emerald-500 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">Total Budget</CardTitle></CardHeader><CardContent><div className="text-xl font-bold">AED {totalBudget.toLocaleString()}</div></CardContent></Card>
        <Card className="border-l-4 border-l-blue-500 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">Total Spent</CardTitle></CardHeader><CardContent><div className="text-xl font-bold">AED {totalSpent.toLocaleString()}</div></CardContent></Card>
        <Card className={`border-l-4 shadow-sm ${totalRemaining < 0 ? 'border-l-destructive' : 'border-l-primary'}`}><CardHeader className="pb-2"><CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">Remaining</CardTitle></CardHeader><CardContent><div className={`text-xl font-bold ${totalRemaining < 0 ? 'text-destructive' : 'text-primary'}`}>AED {totalRemaining.toLocaleString()}</div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Budget Usage</CardTitle></CardHeader><CardContent><div className="space-y-5">{budgetCategories.filter(c => c.type === 'expense').map(c => <BudgetRow key={c.id} category={c} updateLimit={updateBudgetLimit} />)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle>Activity Log</CardTitle></CardHeader><CardContent><div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
          {transactions.map(tx => (
            <div key={tx.id} className="flex items-center justify-between p-2 rounded-lg border bg-card/50 hover:bg-muted/30 transition-colors group">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === 'expense' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>{tx.type === 'expense' ? '-' : '+'}</div>
                <div><div className="font-medium text-xs">{tx.category}</div><div className="text-[10px] text-muted-foreground">{tx.date} • {tx.createdBy}</div></div>
              </div>
              <div className="flex items-center gap-2">
                <div className={`font-bold text-xs ${tx.type === 'expense' ? 'text-red-600' : 'text-emerald-600'}`}>{tx.amount.toLocaleString()}</div>
                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => openEditTx(tx)}><Edit2 className="h-3 w-3" /></Button>
              </div>
            </div>
          ))}
        </div></CardContent></Card>
      </div>
    </div>
  );
}

function BudgetRow({ category, updateLimit }: { category: BudgetCategory, updateLimit: any }) {
  const percent = category.limit > 0 ? Math.min((category.spent / category.limit) * 100, 100) : 0;
  return (<div className="space-y-1.5"><div className="flex justify-between text-xs"><span className="font-medium">{category.name}</span><span>{category.spent.toLocaleString()} / {category.limit.toLocaleString()}</span></div><Progress value={percent} className="h-1.5" /></div>);
}
