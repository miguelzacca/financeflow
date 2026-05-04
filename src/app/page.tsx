'use client';
import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Dashboard from '@/components/Dashboard';
import Transactions from '@/components/Transactions';
import Budgets from '@/components/Budgets';
import Goals from '@/components/Goals';
import Analytics from '@/components/Analytics';
import Categories from '@/components/Categories';

const tabs: Record<string, React.ComponentType> = {
  dashboard: Dashboard,
  transactions: Transactions,
  budgets: Budgets,
  goals: Goals,
  analytics: Analytics,
  categories: Categories,
};

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const ActiveComponent = tabs[activeTab] || Dashboard;

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="lg:ml-64 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8 max-w-7xl mx-auto">
          <ActiveComponent />
        </div>
      </main>
    </div>
  );
}
