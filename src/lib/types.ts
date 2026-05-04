export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // ISO string
  notes?: string;
  recurring?: boolean;
  recurringPeriod?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  budget?: number;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: string; // YYYY-MM
  spent: number;
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  icon: string;
  color: string;
  createdAt: string;
}

export interface MonthSummary {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
  transactionCount: number;
  topCategory: string;
  topCategoryAmount: number;
}

export interface DashboardData {
  totalBalance: number;
  monthIncome: number;
  monthExpenses: number;
  savingsRate: number;
  recentTransactions: Transaction[];
  monthlyTrend: { month: string; income: number; expenses: number }[];
  categoryBreakdown: { category: string; amount: number; color: string; percentage: number }[];
  budgetStatus: { category: string; budget: number; spent: number; color: string }[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
