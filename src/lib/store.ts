import { Transaction, Category, FinancialGoal, Budget } from './types';

const STORAGE_KEYS = {
  TRANSACTIONS: 'ff_transactions',
  CATEGORIES: 'ff_categories',
  GOALS: 'ff_goals',
  BUDGETS: 'ff_budgets',
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'sal', name: 'Salário', icon: '💰', color: '#10b981', type: 'income' },
  { id: 'free', name: 'Freelance', icon: '💻', color: '#06b6d4', type: 'income' },
  { id: 'inv', name: 'Investimentos', icon: '📈', color: '#8b5cf6', type: 'income' },
  { id: 'other-in', name: 'Outros', icon: '📥', color: '#6366f1', type: 'income' },
  { id: 'food', name: 'Alimentação', icon: '🍔', color: '#f59e0b', type: 'expense' },
  { id: 'transport', name: 'Transporte', icon: '🚗', color: '#ef4444', type: 'expense' },
  { id: 'housing', name: 'Moradia', icon: '🏠', color: '#8b5cf6', type: 'expense' },
  { id: 'health', name: 'Saúde', icon: '🏥', color: '#ec4899', type: 'expense' },
  { id: 'education', name: 'Educação', icon: '📚', color: '#06b6d4', type: 'expense' },
  { id: 'entertainment', name: 'Lazer', icon: '🎬', color: '#f97316', type: 'expense' },
  { id: 'shopping', name: 'Compras', icon: '🛍️', color: '#e879f9', type: 'expense' },
  { id: 'bills', name: 'Contas', icon: '📄', color: '#64748b', type: 'expense' },
  { id: 'subscriptions', name: 'Assinaturas', icon: '📺', color: '#a78bfa', type: 'expense' },
  { id: 'other-ex', name: 'Outros', icon: '📤', color: '#94a3b8', type: 'expense' },
];

function getStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch { return fallback; }
}

function setStorage<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

// Transactions
export function getTransactions(): Transaction[] {
  return getStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
}

export function addTransaction(t: Omit<Transaction, 'id' | 'createdAt'>): Transaction {
  const transactions = getTransactions();
  const newT: Transaction = { ...t, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  transactions.unshift(newT);
  setStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  return newT;
}

export function updateTransaction(id: string, updates: Partial<Transaction>): Transaction | null {
  const transactions = getTransactions();
  const idx = transactions.findIndex(t => t.id === id);
  if (idx === -1) return null;
  transactions[idx] = { ...transactions[idx], ...updates };
  setStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  return transactions[idx];
}

export function deleteTransaction(id: string): boolean {
  const transactions = getTransactions();
  const filtered = transactions.filter(t => t.id !== id);
  if (filtered.length === transactions.length) return false;
  setStorage(STORAGE_KEYS.TRANSACTIONS, filtered);
  return true;
}

// Categories
export function getCategories(): Category[] {
  const cats = getStorage<Category[]>(STORAGE_KEYS.CATEGORIES, []);
  return cats.length ? cats : DEFAULT_CATEGORIES;
}

export function addCategory(c: Omit<Category, 'id'>): Category {
  const cats = getCategories();
  const newC: Category = { ...c, id: crypto.randomUUID() };
  cats.push(newC);
  setStorage(STORAGE_KEYS.CATEGORIES, cats);
  return newC;
}

export function deleteCategory(id: string): boolean {
  const cats = getCategories();
  const filtered = cats.filter(c => c.id !== id);
  setStorage(STORAGE_KEYS.CATEGORIES, filtered);
  return filtered.length < cats.length;
}

// Goals
export function getGoals(): FinancialGoal[] {
  return getStorage<FinancialGoal[]>(STORAGE_KEYS.GOALS, []);
}

export function addGoal(g: Omit<FinancialGoal, 'id' | 'createdAt'>): FinancialGoal {
  const goals = getGoals();
  const newG: FinancialGoal = { ...g, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  goals.push(newG);
  setStorage(STORAGE_KEYS.GOALS, goals);
  return newG;
}

export function updateGoal(id: string, updates: Partial<FinancialGoal>): FinancialGoal | null {
  const goals = getGoals();
  const idx = goals.findIndex(g => g.id === id);
  if (idx === -1) return null;
  goals[idx] = { ...goals[idx], ...updates };
  setStorage(STORAGE_KEYS.GOALS, goals);
  return goals[idx];
}

export function deleteGoal(id: string): boolean {
  const goals = getGoals();
  const filtered = goals.filter(g => g.id !== id);
  setStorage(STORAGE_KEYS.GOALS, filtered);
  return filtered.length < goals.length;
}

// Budgets
export function getBudgets(): Budget[] {
  return getStorage<Budget[]>(STORAGE_KEYS.BUDGETS, []);
}

export function setBudget(categoryId: string, month: string, amount: number): Budget {
  const budgets = getBudgets();
  const existing = budgets.findIndex(b => b.categoryId === categoryId && b.month === month);
  if (existing !== -1) {
    budgets[existing].amount = amount;
    setStorage(STORAGE_KEYS.BUDGETS, budgets);
    return budgets[existing];
  }
  const newB: Budget = { id: crypto.randomUUID(), categoryId, amount, month, spent: 0 };
  budgets.push(newB);
  setStorage(STORAGE_KEYS.BUDGETS, budgets);
  return newB;
}

// Analytics helpers
export function getMonthTransactions(month: string): Transaction[] {
  return getTransactions().filter(t => t.date.startsWith(month));
}

export function getMonthSummary(month: string) {
  const txs = getMonthTransactions(month);
  const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  return {
    income,
    expenses,
    balance: income - expenses,
    savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0,
    count: txs.length,
  };
}

export function getCategoryBreakdown(month: string, type: 'income' | 'expense') {
  const txs = getMonthTransactions(month).filter(t => t.type === type);
  const cats = getCategories();
  const map: Record<string, number> = {};
  txs.forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
  const total = Object.values(map).reduce((s, v) => s + v, 0);
  return Object.entries(map)
    .map(([catId, amount]) => {
      const cat = cats.find(c => c.id === catId || c.name === catId);
      return {
        category: cat?.name || catId,
        icon: cat?.icon || '📦',
        color: cat?.color || '#6366f1',
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function getLast6MonthsTrend() {
  const months: { month: string; income: number; expenses: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const summary = getMonthSummary(key);
    months.push({ month: key, income: summary.income, expenses: summary.expenses });
  }
  return months;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(dateStr));
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthLabel(month: string): string {
  const [y, m] = month.split('-');
  const date = new Date(parseInt(y), parseInt(m) - 1);
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date);
}


