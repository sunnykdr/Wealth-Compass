import { useFinance, MonthlyPlan } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, TrendingDown, Edit2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export default function Forecast() {
  const { totalNetWorthAED, budgetCategories, monthlyPlans, updateMonthlyPlan, fixedMonthlyIncome, transactions } = useFinance();
  const [selectedPlanMonth, setSelectedPlanMonth] = useState<string | null>(null);

  const calculateForecast = () => {
    let currentBalance = totalNetWorthAED;
    
    return monthlyPlans.map((plan) => {
      const monthStr = format(parseISO(plan.month), "yyyy-MM");
      
      // Calculate actuals for current month if applicable
      const isCurrentMonth = format(new Date(), "yyyy-MM") === monthStr;
      
      // Default income: fixed salary + any income categories target
      const incomeTarget = budgetCategories.filter(c => c.type === 'income').reduce((sum, c) => sum + c.limit, 0);
      const planSalary = plan.salary || (fixedMonthlyIncome + incomeTarget); 
      
      const baseExpenses = budgetCategories.filter(c => c.type === 'expense').reduce((sum, b) => {
        return sum + (plan.budgetOverrides[b.id] ?? b.limit);
      }, 0);
      
      const oneTimeExpenses = plan.oneTimeExpenses.reduce((sum, e) => sum + e.amount, 0);
      const totalExpense = baseExpenses + oneTimeExpenses;
      const net = planSalary - totalExpense;
      currentBalance += net;

      return {
        ...plan, income: planSalary, expense: totalExpense, net, closingBalance: currentBalance,
        status: currentBalance < 0 ? "Negative" : net < 0 ? "Tight" : "Healthy"
      };
    });
  };

  const forecastData = calculateForecast();

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div><h1 className="text-3xl font-display font-bold text-foreground">Financial Forecast</h1><p className="text-muted-foreground italic">Nazm Projection Engine</p></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary text-primary-foreground border-none"><CardHeader className="pb-1"><CardTitle className="text-xs opacity-80 uppercase">12-Month Projection</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold font-display">AED {forecastData[forecastData.length - 1].closingBalance.toLocaleString()}</div></CardContent></Card>
        <Card><CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground uppercase">Base Monthly Income</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-emerald-600">AED {fixedMonthlyIncome.toLocaleString()}</div></CardContent></Card>
        <Card><CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground uppercase">Net Trend</CardTitle></CardHeader><CardContent><div className={`text-2xl font-bold ${forecastData[0].net >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>{forecastData[0].net >= 0 ? '+' : ''} {forecastData[0].net.toLocaleString()}</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Projected Cashflow</CardTitle><CardDescription>Includes all budget expense categories & one-time plans</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Month</TableHead><TableHead>Expected Income</TableHead><TableHead>Planned Outflow</TableHead><TableHead>Net</TableHead><TableHead className="text-right">Balance</TableHead><TableHead className="w-10"></TableHead></TableRow></TableHeader>
            <TableBody>
              {forecastData.map((row) => (
                <TableRow key={row.month} className="hover:bg-muted/50 cursor-pointer transition-colors" onClick={() => setSelectedPlanMonth(row.month)}>
                  <TableCell className="font-bold">{format(parseISO(row.month), "MMM yyyy")}</TableCell>
                  <TableCell className="text-emerald-600">+{row.income.toLocaleString()}</TableCell>
                  <TableCell className="text-destructive">-{row.expense.toLocaleString()}</TableCell>
                  <TableCell><div className={`flex items-center gap-1 ${row.net >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>{row.net >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{row.net.toLocaleString()}</div></TableCell>
                  <TableCell className="text-right font-bold font-display">AED {row.closingBalance.toLocaleString()}</TableCell>
                  <TableCell><Edit2 className="h-3.5 w-3.5 text-muted-foreground" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedPlanMonth} onOpenChange={(open) => !open && setSelectedPlanMonth(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader><DialogTitle>Adjust Plan: {selectedPlanMonth ? format(parseISO(selectedPlanMonth), "MMMM yyyy") : ""}</DialogTitle></DialogHeader>
          {selectedPlanMonth && (
            <div className="space-y-4 py-2">
              <div className="space-y-2"><Label>Override Monthly Income</Label><Input type="number" defaultValue={monthlyPlans.find(p => p.month === selectedPlanMonth)?.salary || fixedMonthlyIncome} onBlur={(e) => updateMonthlyPlan(selectedPlanMonth, { salary: Number(e.target.value) })} /></div>
              <DialogFooter><Button onClick={() => setSelectedPlanMonth(null)}>Done</Button></DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
