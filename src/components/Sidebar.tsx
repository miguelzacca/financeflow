'use client';
import { useState } from 'react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'transactions', label: 'Transações', icon: '💳' },
  { id: 'budgets', label: 'Orçamentos', icon: '📋' },
  { id: 'goals', label: 'Metas', icon: '🎯' },
  { id: 'analytics', label: 'Análises', icon: '📈' },
  { id: 'categories', label: 'Categorias', icon: '🏷️' },
];

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 glass px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">💸</span>
          <span className="font-bold text-lg bg-gradient-to-r from-[#6366f1] to-[#06b6d4] bg-clip-text text-transparent">
            FinanceFlow
          </span>
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg bg-[var(--color-surface-3)] border border-[var(--color-border)]"
        >
          <span className="text-xl">{collapsed ? '✕' : '☰'}</span>
        </button>
      </div>

      {/* Mobile menu overlay */}
      {collapsed && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setCollapsed(false)}>
          <div
            className="absolute top-14 left-0 right-0 glass p-4 border-b border-[var(--color-border)]"
            onClick={e => e.stopPropagation()}
          >
            <nav className="flex flex-col gap-1">
              {menuItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => { onTabChange(item.id); setCollapsed(false); }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-gradient-to-r from-[rgba(99,102,241,0.2)] to-transparent text-white border-l-2 border-[var(--color-primary)]'
                      : 'text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-3)]'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen border-r border-[var(--color-border)] bg-[var(--color-surface)] fixed left-0 top-0 bottom-0 z-30">
        <div className="p-6 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#06b6d4] flex items-center justify-center text-xl shadow-lg shadow-[rgba(99,102,241,0.3)]">
              💸
            </div>
            <div>
              <h1 className="font-bold text-lg text-white">FinanceFlow</h1>
              <p className="text-xs text-[var(--color-text-muted)]">Gestão Financeira</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-1">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 w-full ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-[rgba(99,102,241,0.2)] to-transparent text-white border-l-2 border-[var(--color-primary)] shadow-lg shadow-[rgba(99,102,241,0.1)]'
                  : 'text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-2)]'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[var(--color-border)]">
          <div className="card !p-3 bg-gradient-to-br from-[rgba(99,102,241,0.1)] to-[rgba(6,182,212,0.1)]">
            <p className="text-xs text-[var(--color-text-muted)] mb-1">Finance Flow v1.0</p>
            <p className="text-xs text-[var(--color-primary-light)]">Seus dados ficam salvos localmente 🔒</p>
          </div>
        </div>
      </aside>
    </>
  );
}
