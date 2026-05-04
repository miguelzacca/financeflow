'use client';
import { useEffect, useState } from 'react';
import * as store from '@/lib/store';
import { Category } from '@/lib/types';

export default function Budgets() {
  const [month, setMonth] = useState(store.getCurrentMonth());
  const [budgets, setBudgets] = useState<{ cat: Category; budget: number; spent: number }[]>([]);
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');

  const load = () => {
    const cats = store.getCategories().filter(c => c.type === 'expense');
    const txs = store.getMonthTransactions(month).filter(t => t.type === 'expense');
    const allBudgets = store.getBudgets();
    const data = cats.map(cat => {
      const b = allBudgets.find(b => b.categoryId === cat.id && b.month === month);
      const spent = txs.filter(t => t.category === cat.id).reduce((s, t) => s + t.amount, 0);
      return { cat, budget: b?.amount || 0, spent };
    }).filter(b => b.budget > 0 || b.spent > 0);
    setBudgets(data);
  };

  useEffect(load, [month]);

  const totalBudget = budgets.reduce((s, b) => s + b.budget, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);

  const saveBudget = (catId: string) => {
    const amount = parseFloat(editAmount);
    if (isNaN(amount) || amount < 0) return;
    store.setBudget(catId, month, amount);
    setEditingCat(null);
    load();
  };

  const allCats = store.getCategories().filter(c => c.type === 'expense');

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">📋 Orçamentos</h2>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">{store.getMonthLabel(month)} — Controle seus limites de gastos</p>
        </div>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="input w-auto" />
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card !p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Orçamento Total</p>
          <p className="text-xl font-bold text-white mt-1">{store.formatCurrency(totalBudget)}</p>
        </div>
        <div className="card !p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Total Gasto</p>
          <p className="text-xl font-bold text-[var(--color-danger)] mt-1">{store.formatCurrency(totalSpent)}</p>
        </div>
        <div className="card !p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Disponível</p>
          <p className={`text-xl font-bold mt-1 ${totalBudget - totalSpent >= 0 ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
            {store.formatCurrency(totalBudget - totalSpent)}
          </p>
        </div>
      </div>

      {/* Budget Cards */}
      <div className="space-y-3">
        {budgets.map(({ cat, budget, spent }) => {
          const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
          const over = spent > budget && budget > 0;
          return (
            <div key={cat.id} className="card !p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{cat.icon}</span>
                  <div>
                    <p className="font-semibold text-white">{cat.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {store.formatCurrency(spent)} de {store.formatCurrency(budget)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {over && <span className="badge badge-expense">⚠️ Excedido</span>}
                  <span className={`text-sm font-bold ${over ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'}`}>
                    {pct.toFixed(0)}%
                  </span>
                  <button onClick={() => { setEditingCat(cat.id); setEditAmount(String(budget)); }}
                    className="p-1.5 rounded-lg hover:bg-[var(--color-surface-3)] text-[var(--color-text-muted)] transition-all">✏️</button>
                </div>
              </div>
              <div className="w-full h-2.5 bg-[var(--color-surface)] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: over ? '#ef4444' : cat.color }} />
              </div>
              {editingCat === cat.id && (
                <div className="flex gap-2 mt-3">
                  <input type="number" value={editAmount} onChange={e => setEditAmount(e.target.value)} className="input flex-1" placeholder="Valor do orçamento" />
                  <button onClick={() => saveBudget(cat.id)} className="btn-primary">Salvar</button>
                  <button onClick={() => setEditingCat(null)} className="btn-secondary">✕</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Budget */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">➕ Definir Orçamento por Categoria</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {allCats.map(cat => {
            const hasB = budgets.some(b => b.cat.id === cat.id);
            return (
              <button key={cat.id} onClick={() => { setEditingCat(cat.id); setEditAmount(''); }}
                className={`p-3 rounded-xl text-center transition-all border ${hasB ? 'border-[var(--color-success)] bg-[rgba(16,185,129,0.1)]' : 'border-[var(--color-border)] hover:border-[var(--color-primary)] bg-[var(--color-surface)]'}`}>
                <span className="text-xl">{cat.icon}</span>
                <p className="text-xs mt-1 text-[var(--color-text-muted)]">{cat.name}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
