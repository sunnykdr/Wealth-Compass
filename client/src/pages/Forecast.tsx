import { useFinance, MonthlyPlan } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, TrendingUp, TrendingDown, Plus, Trash2, Edit2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Forecast() {
  const { totalNetWorthAED, budgetCategories, monthlyPlans, updateMonthlyPlan } = useFinance();
  const [selectedPlanMonth, setSelectedPlanMonth] = useState<string | null>(null);

  const calculateForecast = () => {
    let currentBalance = totalNetWorthAED;
    const rentBudget = budgetCategories.find(b => b.name === "Rent")?.limit || 0;
    
    return monthlyPlans.map((plan) => {
      // Use budget salary if forecast salary is 0
      const salaryLimit = budgetCategories.find(b => b.name === "Salary")?.limit || 0;
      const planSalary = plan.salary || salaryLimit; 
      
      const baseExpenses = budgetCategories.reduce((sum, b) => {
        if (b.name === "Salary") return sum; // Don't count salary as expense
        return sum + (plan.budgetOverrides[b.id] ?? b.limit);
      }, 0);
      const oneTimeExpenses = plan.oneTimeExpenses.reduce((sum, e) => sum + e.amount, 0);
      const totalExpense = baseExpenses + oneTimeExpenses;
      const net = planSalary - totalExpense;
      currentBalance += net;

      return {
        ...plan,
        income: planSalary,
        expense: totalExpense,
        net,
        closingBalance: currentBalance,
        status: currentBalance < 0 ? "Negative" : net < 0 ? "Tight" : "Healthy"
      };
    });
  };

  const forecastData = calculateForecast();

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">12-Month Forecast</h1>
          <p className="text-muted-foreground">Detailed planning and projected cashflow.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary text-primary-foreground border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80">Final Projected Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display">
              AED {forecastData[forecastData.length - 1].closingBalance.toLocaleString()}
            </div>
            <p className="text-xs opacity-60">After 12 months</p>
          </CardContent>
        </Card>
        <Card>
           <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Risk Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold font-display ${forecastData.some(d => d.status === 'Negative') ? 'text-destructive' : 'text-emerald-600'}`}>
              {forecastData.some(d => d.status === 'Negative') ? 'High Risk' : 'Healthy'}
            </div>
            <p className="text-xs text-muted-foreground">{forecastData.filter(d => d.status === 'Negative').length} months below zero</p>
          </CardContent>
        </Card>
        <Card>
           <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Tight Months</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-amber-600">
              {forecastData.filter(d => d.status === 'Tight').length}
            </div>
            <p className="text-xs text-muted-foreground">Expenses exceeding salary</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Planning & Projection</CardTitle>
          <CardDescription>Click a month to update plans</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>Planned Salary</TableHead>
                <TableHead>Total Outflow</TableHead>
                <TableHead>Net Flow</TableHead>
                <TableHead className="text-right">Closing Balance</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {forecastData.map((row) => (
                <TableRow key={row.month} className={`${row.status === "Negative" ? "bg-red-100 dark:bg-red-900/30" : row.status === "Tight" ? "bg-amber-50 dark:bg-amber-900/10" : ""} hover:bg-muted/50 cursor-pointer transition-colors`} onClick={() => setSelectedPlanMonth(row.month)}>
                  <TableCell className="font-bold">{format(parseISO(row.month), "MMM yyyy")}</TableCell>
                  <TableCell className="text-emerald-600">+ {row.income.toLocaleString()}</TableCell>
                  <TableCell className="text-destructive">- {row.expense.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className={`flex items-center gap-1 ${row.net >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
                       {row.net >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                       {row.net.toLocaleString()}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-bold font-display">
                    AED {row.closingBalance.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Edit2 className="h-3 w-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedPlanMonth} onOpenChange={(open) => !open && setSelectedPlanMonth(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Planning for {selectedPlanMonth ? format(parseISO(selectedPlanMonth), "MMMM yyyy") : ""}</DialogTitle>
          </DialogHeader>
          {selectedPlanMonth && (
            <PlanEditor 
              plan={monthlyPlans.find(p => p.month === selectedPlanMonth)!} 
              onSave={(updates) => {
                updateMonthlyPlan(selectedPlanMonth, updates);
                setSelectedPlanMonth(null);
              }}
              budgetCategories={budgetCategories}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PlanEditor({ plan, onSave, budgetCategories }: { plan: MonthlyPlan, onSave: (u: Partial<MonthlyPlan>) => void, budgetCategories: any[] }) {
  const [salary, setSalary] = useState(plan.salary);
  const [overrides, setOverrides] = useState(plan.budgetOverrides);
  const [expenses, setExpenses] = useState(plan.oneTimeExpenses);

  const addOneTimeExpense = () => {
    setExpenses([...expenses, { id: Math.random().toString(36).substr(2, 9), name: "", amount: 0 }]);
  };

  const removeOneTimeExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  return (
    <div className="space-y-6 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Monthly Salary</Label>
          <Input type="number" value={salary} onChange={(e) => setSalary(Number(e.target.value))} />
        </div>
      </div>

      <div className="space-y-3">
        <Label>Budget Overrides (per category)</Label>
        <div className="grid grid-cols-2 gap-4 max-h-48 overflow-y-auto pr-2">
          {budgetCategories.map(cat => (
            <div key={cat.id} className="flex items-center gap-2">
              <span className="text-xs truncate flex-1">{cat.name}</span>
              <Input 
                className="h-8 w-24 text-xs" 
                placeholder={cat.limit.toString()} 
                value={overrides[cat.id] ?? ""} 
                onChange={(e) => setOverrides({...overrides, [cat.id]: e.target.value ? Number(e.target.value) : undefined as any})} 
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <Label>One-Time Expenses</Label>
          <Button variant="outline" size="sm" onClick={addOneTimeExpense}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </div>
        <div className="space-y-2">
          {expenses.map(exp => (
            <div key={exp.id} className="flex gap-2">
              <Input placeholder="Expense name" value={exp.name} onChange={(e) => setExpenses(expenses.map(x => x.id === exp.id ? {...x, name: e.target.value} : x))} />
              <Input type="number" className="w-28" placeholder="Amount" value={exp.amount} onChange={(e) => setExpenses(expenses.map(x => x.id === exp.id ? {...x, amount: Number(e.target.value)} : x))} />
              <Button variant="ghost" size="icon" onClick={() => removeOneTimeExpense(exp.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button onClick={() => onSave({ salary, budgetOverrides: overrides, oneTimeExpenses: expenses })}>Update Monthly Plan</Button>
      </DialogFooter>
    </div>
  );
}
