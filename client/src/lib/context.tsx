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

export type Debt = {
  id: string;
  personName: string;
  transactions: {
    id: string;
    date: string;
    amount: number;
    type: "borrowed" | "lent";
    note: string;
    isSettled: boolean;
  }[];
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
  addDebtTransaction: (personId: string, amount: number, type: "borrowed" | "lent", note: string) => void;
  addPerson: (name: string) => void;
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
  { id: "1", name: "ADCB Savings", type: "Bank", currency: "AED", balance: 15420 },
  { id: "2", name: "ADCB Salary", type: "Bank", currency: "AED", balance: 2500 },
  { id: "3", name: "DIB Wife", type: "Bank", currency: "AED", balance: 8900 },
  { id: "4", name: "Wallet (Cash)", type: "Wallet", currency: "AED", balance: 450 },
  { id: "5", name: "Gold Savings", type: "Asset", currency: "GOLD_GRAMS", balance: 45, manualRate: 285 },
  { id: "6", name: "HDFC India", type: "Bank", currency: "INR", balance: 150000, manualRate: 0.044 },
];

const INITIAL_BUDGETS: BudgetCategory[] = [
  { id: "1", name: "Rent", limit: 3500, spent: 3500 },
  { id: "2", name: "Groceries/Food", limit: 1500, spent: 850 },
  { id: "3", name: "Car Expense", limit: 600, spent: 120 },
  { id: "4", name: "FEWA/Utilities", limit: 500, spent: 480 },
  { id: "5", name: "Wifi/Phone", limit: 400, spent: 399 },
  { id: "6", name: "Entertainment", limit: 500, spent: 150 },
  { id: "7", name: "Savings Goal", limit: 2000, spent: 0 },
];

const INITIAL_DEBTS: Debt[] = [
  { 
    id: "1", 
    personName: "Ahmed (Colleague)", 
    transactions: [
      { id: "t1", date: "2024-02-10", amount: 500, type: "lent", note: "Lunch money covered", isSettled: false }
    ] 
  },
  { 
    id: "2", 
    personName: "Cousin Raj", 
    transactions: [
      { id: "t2", date: "2024-01-15", amount: 2000, type: "borrowed", note: "Urgent transfer", isSettled: false }
    ] 
  }
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [debts, setDebts] = useState<Debt[]>(INITIAL_DEBTS);
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>(INITIAL_BUDGETS);
  const [monthlyPlans, setMonthlyPlans] = useState<MonthlyPlan[]>(() => {
    const plans: MonthlyPlan[] = [];
    let d = startOfMonth(new Date());
    for (let i = 0; i < 12; i++) {
      plans.push({
        month: d.toISOString(),
        salary: 25000,
        budgetOverrides: {},
        oneTimeExpenses: []
      });
      d = addMonths(d, 1);
    }
    return plans;
  });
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

  const addPerson = (name: string) => {
    setDebts([...debts, { id: Math.random().toString(36).substr(2, 9), personName: name, transactions: [] }]);
  };

  const addDebtTransaction = (personId: string, amount: number, type: "borrowed" | "lent", note: string) => {
    setDebts(debts.map(d => {
      if (d.id === personId) {
        return {
          ...d,
          transactions: [...d.transactions, {
            id: Math.random().toString(36).substr(2, 9),
            date: format(new Date(), "yyyy-MM-dd"),
            amount,
            type,
            note,
            isSettled: false
          }]
        };
      }
      return d;
    }));
  };

  const updateBudgetLimit = (id: string, limit: number) => {
    setBudgetCategories(budgetCategories.map(b => b.id === id ? { ...b, limit } : b));
  };

  const addBudgetCategory = (name: string, limit: number) => {
    setBudgetCategories([...budgetCategories, { id: Math.random().toString(36).substr(2, 9), name, limit, spent: 0 }]);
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
      addDebtTransaction,
      addPerson,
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
