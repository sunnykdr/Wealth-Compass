import { useState } from "react";
import { useFinance, BudgetCategory } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Plus, Receipt, AlertTriangle, Settings2, Trash2, Edit2 } from "lucide-react";
import { format } from "date-fns";

export default function Budgets() {
  const { budgetCategories, transactions, addTransaction, accounts, updateBudgetLimit, addBudgetCategory, removeBudgetCategory } = useFinance();
  
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", limit: "" });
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
        createdBy: "Husband"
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

  const handleAddCategory = () => {
    if (newCategory.name && newCategory.limit) {
      addBudgetCategory(newCategory.name, parseFloat(newCategory.limit));
      setNewCategory({ name: "", limit: "" });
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
        <div className="flex gap-2">
          <Dialog open={isManageOpen} onOpenChange={setIsManageOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings2 className="mr-2 h-4 w-4" /> Manage Categories
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Manage Budget Categories</DialogTitle>
                <DialogDescription>Add, remove or update your monthly budget limits.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex gap-2">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs">New Category Name</Label>
                    <Input placeholder="Category Name" value={newCategory.name} onChange={(e) => setNewCategory({...newCategory, name: e.target.value})} />
                  </div>
                  <div className="w-24 space-y-1">
                    <Label className="text-xs">Limit</Label>
                    <Input type="number" placeholder="AED" value={newCategory.limit} onChange={(e) => setNewCategory({...newCategory, limit: e.target.value})} />
                  </div>
                  <Button className="mt-6" size="icon" onClick={handleAddCategory} disabled={!newCategory.name || !newCategory.limit}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2 mt-4">
                  {budgetCategories.map(cat => (
                    <div key={cat.id} className="flex items-center gap-3 p-2 rounded-lg border bg-muted/30">
                      <div className="flex-1">
                        <div className="text-sm font-medium">{cat.name}</div>
                        <div className="text-xs text-muted-foreground">Limit: AED {cat.limit}</div>
                      </div>
                      <div className="flex items-center gap-2">
                         <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Edit2 className="h-4 w-4" /></Button>
                          </DialogTrigger>
                          <DialogContent>
                             <DialogHeader><DialogTitle>Edit Limit for {cat.name}</DialogTitle></DialogHeader>
                             <div className="py-4">
                               <Label>New Monthly Limit (AED)</Label>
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

          <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-lg shadow-primary/20">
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
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-l-4 border-l-emerald-500 shadow-sm relative group">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">
              Total Budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">AED {totalBudget.toLocaleString()}</div>
            <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Sum of all categories</p>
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
              {budgetCategories.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">No budget categories set up. Click "Manage Categories" to start.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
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
