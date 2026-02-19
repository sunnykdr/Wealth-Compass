import { useFinance } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";

export default function Forecast() {
  const { totalNetWorthAED, budgetCategories } = useFinance();

  // Mock Forecast Logic
  // Assumption: Monthly Income is fixed for now (e.g., 25,000 AED)
  // Assumption: Monthly Expenses = Total Budget Limit
  const monthlyIncome = 25000;
  const monthlyExpense = budgetCategories.reduce((sum, b) => sum + b.limit, 0);
  const monthlySavings = monthlyIncome - monthlyExpense;

  const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  
  let currentBalance = totalNetWorthAED;
  
  const forecastData = months.map((month, index) => {
    // Simulate some variance
    const variance = index === 5 || index === 11 ? -5000 : 0; // Vacation/Big Expense months
    const projectedSavings = monthlySavings + variance;
    
    currentBalance += projectedSavings;
    
    return {
      month,
      income: monthlyIncome,
      expense: monthlyExpense - variance, // if variance is neg, expense is higher
      net: projectedSavings,
      closingBalance: currentBalance,
      status: projectedSavings < 0 ? "Tight" : "Healthy"
    };
  });

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">12-Month Forecast</h1>
        <p className="text-muted-foreground">Projected financial health based on current budget and income.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Projected Annual Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-primary">
              AED {(monthlySavings * 12).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Based on current budget</p>
          </CardContent>
        </Card>
        <Card>
           <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Lowest Projected Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-emerald-600">
              AED {Math.min(...forecastData.map(d => d.closingBalance)).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Maintains positive cashflow</p>
          </CardContent>
        </Card>
        <Card>
           <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Tight Months</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-amber-600">
              {forecastData.filter(d => d.status === "Tight").length}
            </div>
            <p className="text-xs text-muted-foreground">Months with negative cashflow</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Projection</CardTitle>
          <CardDescription>Estimated closing balance for next 12 months</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>Income</TableHead>
                <TableHead>Expenses</TableHead>
                <TableHead>Net Flow</TableHead>
                <TableHead className="text-right">Projected Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {forecastData.map((row) => (
                <TableRow key={row.month} className={row.status === "Tight" ? "bg-red-50 dark:bg-red-900/10" : ""}>
                  <TableCell className="font-medium">{row.month}</TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Forecast Note</AlertTitle>
        <AlertDescription>
          This projection assumes a constant monthly income of AED {monthlyIncome.toLocaleString()}. Update your salary settings to refine this.
        </AlertDescription>
      </Alert>
    </div>
  );
}
