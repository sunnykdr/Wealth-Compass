import React, { createContext, useContext, useState, useEffect } from "react";
import { format, addMonths, startOfMonth } from "date-fns";
import * as XLSX from 'xlsx';

// Types
export type Account = {
  id: string;
  name: string;
  type: "Bank" | "Wallet" | "Investment" | "Asset";
  currency: "AED" | "INR" | "USD" | "GOLD_GRAMS";
  balance: number;
  manualRate?: number;
};

export type Transaction = {
  id: string;
  date: string;
  amount: number;
  type: "income" | "expense" | "transfer";
  category: string;
  accountId: string;
  toAccountId?: string;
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
  accountId: string;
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
  type: "income" | "expense";
  icon?: string;
};

export type MonthlyPlan = {
  month: string;
  salary: number;
  budgetOverrides: Record<string, number>;
  oneTimeExpenses: { id: string; name: string; amount: number }[];
};

export type AppContextType = {
  accounts: Account[];
  transactions: Transaction[];
  debts: Debt[];
  budgetCategories: BudgetCategory[];
  monthlyPlans: MonthlyPlan[];
  fixedMonthlyIncome: number;
  currentUser: "Ashique" | "Ridha";
  isLoggedIn: boolean;
  
  addAccount: (account: Account) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  removeAccount: (id: string, reassignToId: string) => void;
  updateAccountBalance: (id: string, newBalance: number) => void;
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  removeTransaction: (id: string) => void;
  
  addPerson: (name: string) => void;
  updatePerson: (id: string, name: string) => void;
  removePerson: (id: string) => void;
  addDebtTransaction: (personId: string, tx: Omit<DebtTransaction, "id" | "updatedAt" | "updatedBy"> & { accountId: string }) => void;
  updateDebtTransaction: (personId: string, txId: string, updates: Partial<DebtTransaction>) => void;
  removeDebtTransaction: (personId: string, txId: string) => void;
  
  updateBudgetLimit: (id: string, limit: number) => void;
  addBudgetCategory: (name: string, limit: number, type: "income" | "expense") => void;
  removeBudgetCategory: (id: string) => void;
  setFixedMonthlyIncome: (amount: number) => void;
  setExchangeRate: (currency: string, rate: number) => void;
  updateMonthlyPlan: (month: string, updates: Partial<MonthlyPlan>) => void;
  setCurrentUser: (user: "Ashique" | "Ridha") => void;
  login: (email: string, pass: string) => void;
  logout: () => void;
  exportToExcel: () => void;
  
  totalNetWorthAED: number;
  getAccountBalanceInAED: (account: Account) => number;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>([]);
  const [fixedMonthlyIncome, setFixedMonthlyIncome] = useState<number>(0);
  const [currentUser, setCurrentUser] = useState<"Ashique" | "Ridha">("Ashique");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const [monthlyPlans, setMonthlyPlans] = useState<MonthlyPlan[]>(() => {
    const plans: MonthlyPlan[] = [];
    let d = startOfMonth(new Date());
    for (let i = 0; i < 12; i++) {
      plans.push({ month: d.toISOString(), salary: 0, budgetOverrides: {}, oneTimeExpenses: [] });
      d = addMonths(d, 1);
    }
    return plans;
  });

  const [exchangeRates, setExchangeRatesState] = useState({ "INR": 0.044, "GOLD_GRAMS": 285, "USD": 3.67 });

  const login = (email: string, pass: string) => setIsLoggedIn(true);
  const logout = () => setIsLoggedIn(false);

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    const wsTx = XLSX.utils.json_to_sheet(transactions);
    XLSX.utils.book_append_sheet(wb, wsTx, "Transactions");
    const wsAcc = XLSX.utils.json_to_sheet(accounts);
    XLSX.utils.book_append_sheet(wb, wsAcc, "Accounts");
    XLSX.writeFile(wb, "Nazm_Financial_Data.xlsx");
  };

  const setExchangeRate = (currency: string, rate: number) => {
    setExchangeRatesState(prev => ({ ...prev, [currency]: rate }));
    setAccounts(prev => prev.map(acc => acc.currency === currency ? { ...acc, manualRate: rate } : acc));
  };

  const getAccountBalanceInAED = (account: Account) => {
    if (account.currency === "AED") return account.balance;
    const rate = account.manualRate || exchangeRates[account.currency as keyof typeof exchangeRates] || 1;
    return account.balance * rate;
  };

  const totalNetWorthAED = accounts.reduce((sum, acc) => sum + getAccountBalanceInAED(acc), 0);

  const addAccount = (account: Account) => setAccounts([...accounts, account]);
  const updateAccount = (id: string, updates: Partial<Account>) => setAccounts(accounts.map(acc => acc.id === id ? { ...acc, ...updates } : acc));
  const removeAccount = (id: string, reassignToId: string) => {
    setTransactions(transactions.map(tx => tx.accountId === id ? { ...tx, accountId: reassignToId } : tx));
    setAccounts(accounts.filter(acc => acc.id !== id));
  };
  const updateAccountBalance = (id: string, newBalance: number) => setAccounts(accounts.map(acc => acc.id === id ? { ...acc, balance: newBalance } : acc));

  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTx: Transaction = { ...transaction, id: Math.random().toString(36).substr(2, 9), createdBy: currentUser };
    setTransactions([newTx, ...transactions]);

    if (transaction.type === "expense") {
      const acc = accounts.find(a => a.id === transaction.accountId);
      if (acc) updateAccountBalance(acc.id, acc.balance - transaction.amount);
      const budget = budgetCategories.find(b => b.name === transaction.category);
      if (budget) setBudgetCategories(prev => prev.map(b => b.id === budget.id ? { ...b, spent: b.spent + transaction.amount } : b));
    } else if (transaction.type === "income") {
      const acc = accounts.find(a => a.id === transaction.accountId);
      if (acc) updateAccountBalance(acc.id, acc.balance + transaction.amount);
      const budget = budgetCategories.find(b => b.name === transaction.category);
      if (budget) setBudgetCategories(prev => prev.map(b => b.id === budget.id ? { ...b, spent: b.spent + transaction.amount } : b));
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
      if (budget) setBudgetCategories(prev => prev.map(b => b.id === budget.id ? { ...b, spent: b.spent - tx.amount } : b));
    } else if (tx.type === "income") {
      const acc = accounts.find(a => a.id === tx.accountId);
      if (acc) updateAccountBalance(acc.id, acc.balance - tx.amount);
      const budget = budgetCategories.find(b => b.name === tx.category);
      if (budget) setBudgetCategories(prev => prev.map(b => b.id === budget.id ? { ...b, spent: b.spent - tx.amount } : b));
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
    const oldTx = transactions.find(t => t.id === id);
    if (!oldTx) return;
    removeTransaction(id);
    addTransaction({ ...oldTx, ...updates } as any);
  };

  const addPerson = (name: string) => setDebts([...debts, { id: Math.random().toString(36).substr(2, 9), personName: name, transactions: [] }]);
  const updatePerson = (id: string, name: string) => setDebts(debts.map(d => d.id === id ? { ...d, personName: name } : d));
  const removePerson = (id: string) => setDebts(debts.filter(d => d.id !== id));

  const addDebtTransaction = (personId: string, tx: Omit<DebtTransaction, "id" | "updatedAt" | "updatedBy"> & { accountId: string }) => {
    setDebts(debts.map(d => {
      if (d.id === personId) {
        const newDebtTx = { ...tx, id: Math.random().toString(36).substr(2, 9), updatedAt: new Date().toISOString(), updatedBy: currentUser };
        const acc = accounts.find(a => a.id === tx.accountId);
        if (acc) {
          let diff = (tx.type === "borrowed" || tx.type === "they_paid") ? tx.amount : -tx.amount;
          updateAccountBalance(tx.accountId, acc.balance + diff);
          addTransaction({
            date: tx.date, amount: tx.amount, type: diff > 0 ? "income" : "expense",
            category: "Ledger", accountId: tx.accountId,
            note: `${tx.type} - ${d.personName}: ${tx.note}`, createdBy: currentUser
          });
        }
        return { ...d, transactions: [...d.transactions, newDebtTx] };
      }
      return d;
    }));
  };

  const updateDebtTransaction = (personId: string, txId: string, updates: Partial<DebtTransaction>) => {
    setDebts(debts.map(d => d.id === personId ? { ...d, transactions: d.transactions.map(t => t.id === txId ? { ...t, ...updates, updatedAt: new Date().toISOString(), updatedBy: currentUser } : t) } : d));
  };

  const removeDebtTransaction = (personId: string, txId: string) => setDebts(debts.map(d => d.id === personId ? { ...d, transactions: d.transactions.filter(t => t.id !== txId) } : d));

  const updateBudgetLimit = (id: string, limit: number) => setBudgetCategories(budgetCategories.map(b => b.id === id ? { ...b, limit } : b));
  const addBudgetCategory = (name: string, limit: number, type: "income" | "expense") => setBudgetCategories([...budgetCategories, { id: Math.random().toString(36).substr(2, 9), name, limit, spent: 0, type }]);
  const removeBudgetCategory = (id: string) => setBudgetCategories(budgetCategories.filter(b => b.id !== id));
  const updateMonthlyPlan = (month: string, updates: Partial<MonthlyPlan>) => setMonthlyPlans(monthlyPlans.map(p => p.month === month ? { ...p, ...updates } : p));

  return (
    <AppContext.Provider value={{
      accounts, transactions, debts, budgetCategories, monthlyPlans, fixedMonthlyIncome, currentUser, isLoggedIn, exchangeRates, totalNetWorthAED,
      getAccountBalanceInAED, addAccount, updateAccount, removeAccount, updateAccountBalance, addTransaction, updateTransaction, removeTransaction,
      addPerson, updatePerson, removePerson, addDebtTransaction, updateDebtTransaction, removeDebtTransaction,
      updateBudgetLimit, addBudgetCategory, removeBudgetCategory, setFixedMonthlyIncome, setExchangeRate, updateMonthlyPlan,
      setCurrentUser, login, logout, exportToExcel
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
