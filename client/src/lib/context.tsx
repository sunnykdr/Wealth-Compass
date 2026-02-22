import React, { createContext, useContext, useState, useEffect } from "react";
import { format, addMonths, startOfMonth } from "date-fns";

// Types
export type Account = {
  id: string;
  name: string;
  type: "Bank" | "Wallet" | "Investment" | "Asset";
  currency: "AED" | "INR" | "USD" | "GOLD_GRAMS";
  balance: number;
  manualRate?: number; // For non-AED currencies, rate to AED
};

export type Transaction = {
  id: string;
  date: string;
  amount: number;
  type: "income" | "expense" | "transfer";
  category: string;
  accountId: string;
  toAccountId?: string; // For transfers
  note?: string;
  createdBy: string;
};

export type DebtTransaction = {
  id: string;
  date: string;
  amount: number;
  type: "borrowed" | "lent" | "i_paid" | "they_paid";
  note: string;
  updatedAt: string;
  updatedBy: string;
};

export type Debt = {
  id: string;
  personName: string;
  transactions: DebtTransaction[];
};

export type BudgetCategory = {
  id: string;
  name: string;
  limit: number;
  spent: number;
  icon?: string;
};

export type MonthlyPlan = {
  month: string; // ISO string for start of month
  salary: number;
  budgetOverrides: Record<string, number>; // categoryId -> limit
  oneTimeExpenses: { id: string; name: string; amount: number }[];
};

export type AppContextType = {
  accounts: Account[];
  transactions: Transaction[];
  debts: Debt[];
  budgetCategories: BudgetCategory[];
  monthlyPlans: MonthlyPlan[];
  currentUser: string;
  exchangeRates: { [key: string]: number };
  
  addAccount: (account: Account) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  removeAccount: (id: string, reassignToId: string) => void;
  updateAccountBalance: (id: string, newBalance: number) => void;
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  removeTransaction: (id: string) => void;
  
  // Debt Ledger
  addPerson: (name: string) => void;
  updatePerson: (id: string, name: string) => void;
  removePerson: (id: string) => void;
  addDebtTransaction: (personId: string, tx: Omit<DebtTransaction, "id" | "updatedAt" | "updatedBy">) => void;
  updateDebtTransaction: (personId: string, txId: string, updates: Partial<DebtTransaction>) => void;
  removeDebtTransaction: (personId: string, txId: string) => void;
  
  updateBudgetLimit: (id: string, limit: number) => void;
  addBudgetCategory: (name: string, limit: number) => void;
  removeBudgetCategory: (id: string) => void;
  setExchangeRate: (currency: string, rate: number) => void;
  updateMonthlyPlan: (month: string, updates: Partial<MonthlyPlan>) => void;
  
  // Computed
  totalNetWorthAED: number;
  getAccountBalanceInAED: (account: Account) => number;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_ACCOUNTS: Account[] = [
  { id: "1", name: "ADCB Savings", type: "Bank", currency: "AED", balance: 0 },
  { id: "2", name: "ADCB Salary", type: "Bank", currency: "AED", balance: 0 },
  { id: "3", name: "DIB Wife", type: "Bank", currency: "AED", balance: 0 },
  { id: "4", name: "Wallet (Cash)", type: "Wallet", currency: "AED", balance: 0 },
  { id: "5", name: "Gold Savings", type: "Asset", currency: "GOLD_GRAMS", balance: 0, manualRate: 285 },
  { id: "6", name: "HDFC India", type: "Bank", currency: "INR", balance: 0, manualRate: 0.044 },
];

const INITIAL_BUDGETS: BudgetCategory[] = [
  { id: "1", name: "Rent", limit: 0, spent: 0 },
  { id: "2", name: "Groceries/Food", limit: 0, spent: 0 },
  { id: "3", name: "Car Expense", limit: 0, spent: 0 },
  { id: "4", name: "FEWA/Utilities", limit: 0, spent: 0 },
  { id: "5", name: "Wifi/Phone", limit: 0, spent: 0 },
  { id: "6", name: "Entertainment", limit: 0, spent: 0 },
  { id: "7", name: "Savings Goal", limit: 0, spent: 0 },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>(INITIAL_BUDGETS);
  const [monthlyPlans, setMonthlyPlans] = useState<MonthlyPlan[]>(() => {
    const plans: MonthlyPlan[] = [];
    let d = startOfMonth(new Date());
    for (let i = 0; i < 12; i++) {
      plans.push({
        month: d.toISOString(),
        salary: 0,
        budgetOverrides: {},
        oneTimeExpenses: []
      });
      d = addMonths(d, 1);
    }
    return plans;
  });

  // Effect to update forecast when budget limits change
  useEffect(() => {
    // We could auto-sync salary here if we had a dedicated "Fixed Salary" state
  }, [budgetCategories]);
  const [exchangeRates, setExchangeRatesState] = useState({
    "INR": 0.044,
    "GOLD_GRAMS": 285,
    "USD": 3.67
  });
  
  const currentUser = "Husband";

  const setExchangeRate = (currency: string, rate: number) => {
    setExchangeRatesState(prev => ({ ...prev, [currency]: rate }));
    setAccounts(prev => prev.map(acc => 
      acc.currency === currency ? { ...acc, manualRate: rate } : acc
    ));
  };

  const getAccountBalanceInAED = (account: Account) => {
    if (account.currency === "AED") return account.balance;
    const rate = account.manualRate || exchangeRates[account.currency] || 1;
    return account.balance * rate;
  };

  const totalNetWorthAED = accounts.reduce((sum, acc) => sum + getAccountBalanceInAED(acc), 0);

  const addAccount = (account: Account) => {
    setAccounts([...accounts, account]);
  };

  const updateAccount = (id: string, updates: Partial<Account>) => {
    setAccounts(accounts.map(acc => acc.id === id ? { ...acc, ...updates } : acc));
  };

  const removeAccount = (id: string, reassignToId: string) => {
    setTransactions(transactions.map(tx => tx.accountId === id ? { ...tx, accountId: reassignToId } : tx));
    setAccounts(accounts.filter(acc => acc.id !== id));
  };

  const updateAccountBalance = (id: string, newBalance: number) => {
    setAccounts(accounts.map(acc => acc.id === id ? { ...acc, balance: newBalance } : acc));
  };

  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTx: Transaction = {
      ...transaction,
      id: Math.random().toString(36).substr(2, 9),
    };
    setTransactions([newTx, ...transactions]);

    if (transaction.type === "expense") {
      const acc = accounts.find(a => a.id === transaction.accountId);
      if (acc) updateAccountBalance(acc.id, acc.balance - transaction.amount);
      const budget = budgetCategories.find(b => b.name === transaction.category);
      if (budget) {
        setBudgetCategories(prev => prev.map(b => 
          b.id === budget.id ? { ...b, spent: b.spent + transaction.amount } : b
        ));
      }
    } else if (transaction.type === "income") {
      const acc = accounts.find(a => a.id === transaction.accountId);
      if (acc) updateAccountBalance(acc.id, acc.balance + transaction.amount);
    } else if (transaction.type === "transfer" && transaction.toAccountId) {
      const fromAcc = accounts.find(a => a.id === transaction.accountId);
      const toAcc = accounts.find(a => a.id === transaction.toAccountId);
      if (fromAcc && toAcc) {
        updateAccountBalance(fromAcc.id, fromAcc.balance - transaction.amount);
        updateAccountBalance(toAcc.id, toAcc.balance + transaction.amount);
      }
    }
  };

  const removeTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;

    if (tx.type === "expense") {
      const acc = accounts.find(a => a.id === tx.accountId);
      if (acc) updateAccountBalance(acc.id, acc.balance + tx.amount);
      const budget = budgetCategories.find(b => b.name === tx.category);
      if (budget) {
        setBudgetCategories(prev => prev.map(b => 
          b.id === budget.id ? { ...b, spent: b.spent - tx.amount } : b
        ));
      }
    } else if (tx.type === "income") {
      const acc = accounts.find(a => a.id === tx.accountId);
      if (acc) updateAccountBalance(acc.id, acc.balance - tx.amount);
    } else if (tx.type === "transfer" && tx.toAccountId) {
      const fromAcc = accounts.find(a => a.id === tx.accountId);
      const toAcc = accounts.find(a => a.id === tx.toAccountId);
      if (fromAcc && toAcc) {
        updateAccountBalance(fromAcc.id, fromAcc.balance + tx.amount);
        updateAccountBalance(toAcc.id, toAcc.balance - tx.amount);
      }
    }
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    // Simplest way to handle updates is to remove and re-add
    const oldTx = transactions.find(t => t.id === id);
    if (!oldTx) return;
    
    removeTransaction(id);
    addTransaction({ ...oldTx, ...updates } as any);
  };

  // Debt Management
  const addPerson = (name: string) => {
    setDebts([...debts, { id: Math.random().toString(36).substr(2, 9), personName: name, transactions: [] }]);
  };

  const updatePerson = (id: string, name: string) => {
    setDebts(debts.map(d => d.id === id ? { ...d, personName: name } : d));
  };

  const removePerson = (id: string) => {
    setDebts(debts.filter(d => d.id !== id));
  };

  const addDebtTransaction = (personId: string, tx: Omit<DebtTransaction, "id" | "updatedAt" | "updatedBy"> & { accountId?: string }) => {
    setDebts(debts.map(d => {
      if (d.id === personId) {
        const newDebtTx = {
          ...tx,
          id: Math.random().toString(36).substr(2, 9),
          updatedAt: new Date().toISOString(),
          updatedBy: currentUser
        };
        
        // Update linked account if provided
        if (tx.accountId) {
          const acc = accounts.find(a => a.id === tx.accountId);
          if (acc) {
            let amountDiff = 0;
            if (tx.type === "borrowed") amountDiff = tx.amount; // Borrowed money increases account balance
            if (tx.type === "lent") amountDiff = -tx.amount;    // Lent money decreases account balance
            if (tx.type === "i_paid") amountDiff = -tx.amount; // I paid them decreases my account
            if (tx.type === "they_paid") amountDiff = tx.amount; // They paid me increases my account
            
            updateAccountBalance(tx.accountId, acc.balance + amountDiff);
            
            // Log as a standard transaction too for tracking
            addTransaction({
              date: tx.date,
              amount: tx.amount,
              type: amountDiff > 0 ? "income" : "expense",
              category: "Ledger",
              accountId: tx.accountId,
              note: `${tx.type === 'lent' ? 'Lent to' : tx.type === 'borrowed' ? 'Borrowed from' : tx.type === 'i_paid' ? 'Paid to' : 'Payment from'} ${d.personName}: ${tx.note}`,
              createdBy: currentUser
            });
          }
        }

        return {
          ...d,
          transactions: [...d.transactions, newDebtTx]
        };
      }
      return d;
    }));
  };

  const updateDebtTransaction = (personId: string, txId: string, updates: Partial<DebtTransaction>) => {
    setDebts(debts.map(d => {
      if (d.id === personId) {
        return {
          ...d,
          transactions: d.transactions.map(t => t.id === txId ? { ...t, ...updates, updatedAt: new Date().toISOString(), updatedBy: currentUser } : t)
        };
      }
      return d;
    }));
  };

  const removeDebtTransaction = (personId: string, txId: string) => {
    setDebts(debts.map(d => {
      if (d.id === personId) {
        return {
          ...d,
          transactions: d.transactions.filter(t => t.id !== txId)
        };
      }
      return d;
    }));
  };

  const updateBudgetLimit = (id: string, limit: number) => {
    setBudgetCategories(budgetCategories.map(b => {
      if (b.id === id) {
        // If updating "Salary" category, sync to forecast
        if (b.name === "Salary") {
          setMonthlyPlans(prev => prev.map(p => ({ ...p, salary: limit })));
        }
        return { ...b, limit };
      }
      return b;
    }));
  };

  const addBudgetCategory = (name: string, limit: number) => {
    setBudgetCategories([...budgetCategories, { id: Math.random().toString(36).substr(2, 9), name, limit, spent: 0 }]);
    
    // If adding "Salary", we can use this to update forecast
    if (name === "Salary") {
      setMonthlyPlans(prev => prev.map(p => ({ ...p, salary: p.salary || limit })));
    }
  };

  const removeBudgetCategory = (id: string) => {
    setBudgetCategories(budgetCategories.filter(b => b.id !== id));
  };

  const updateMonthlyPlan = (month: string, updates: Partial<MonthlyPlan>) => {
    setMonthlyPlans(monthlyPlans.map(p => p.month === month ? { ...p, ...updates } : p));
  };

  return (
    <AppContext.Provider value={{
      accounts,
      transactions,
      debts,
      budgetCategories,
      monthlyPlans,
      currentUser,
      exchangeRates,
      totalNetWorthAED,
      getAccountBalanceInAED,
      addAccount,
      updateAccount,
      removeAccount,
      updateAccountBalance,
      addTransaction,
      addPerson,
      updatePerson,
      removePerson,
      addDebtTransaction,
      updateDebtTransaction,
      removeDebtTransaction,
      updateTransaction,
      removeTransaction,
      updateBudgetLimit,
      addBudgetCategory,
      removeBudgetCategory,
      setExchangeRate,
      updateMonthlyPlan
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useFinance must be used within AppProvider");
  return context;
}
