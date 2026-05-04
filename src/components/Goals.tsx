'use client';
import { useEffect, useState } from 'react';
import * as store from '@/lib/store';
import { FinancialGoal } from '@/lib/types';

export default function Goals() {
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', targetAmount: '', currentAmount: '', deadline: '', icon: '🎯', color: '#6366f1' });

  const load = () => setGoals(store.getGoals());
  useEffect(load, []);

  const icons = ['🎯', '🏠', '🚗', '✈️', '💻', '📱', '🎓', '💍', '🏖️', '🎸', '💪', '🏥', '📚', '🛡️'];
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];

  const save = () => {
    if (!form.name || !form.targetAmount) return;
    store.addGoal({
      name: form.name,
      targetAmount: parseFloat(form.targetAmount),
      currentAmount: parseFloat(form.currentAmount) || 0,
      deadline: form.deadline,
      icon: form.icon,
      color: form.color,
    });
    setShowModal(false);
    setForm({ name: '', targetAmount: '', currentAmount: '', deadline: '', icon: '🎯', color: '#6366f1' });
    load();
  };

  const addDeposit = (id: string) => {
    const val = prompt('Quanto deseja depositar? (R$)');
    if (!val) return;
    const goal = goals.find(g => g.id === id);
    if (goal) {
      store.updateGoal(id, { currentAmount: goal.currentAmount + parseFloat(val) });
      load();
    }
  };

  const remove = (id: string) => {
    if (confirm('Excluir esta meta?')) { store.deleteGoal(id); load(); }
  };

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0);

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">🎯 Metas Financeiras</h2>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">Acompanhe seus objetivos e sonhos</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">＋ Nova Meta</button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card !p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Total das Metas</p>
          <p className="text-xl font-bold text-white mt-1">{store.formatCurrency(totalTarget)}</p>
        </div>
        <div className="card !p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Total Poupado</p>
          <p className="text-xl font-bold text-[var(--color-success)] mt-1">{store.formatCurrency(totalSaved)}</p>
        </div>
        <div className="card !p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Progresso Geral</p>
          <p className="text-xl font-bold text-[var(--color-primary-light)] mt-1">
            {totalTarget > 0 ? ((totalSaved / totalTarget) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-4">🎯</p>
          <p className="text-lg font-medium text-white mb-2">Nenhuma meta definida</p>
          <p className="text-[var(--color-text-muted)] text-sm mb-4">Crie sua primeira meta financeira e comece a poupar!</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mx-auto">＋ Criar Meta</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map(g => {
            const pct = Math.min((g.currentAmount / g.targetAmount) * 100, 100);
            const remaining = g.targetAmount - g.currentAmount;
            const daysLeft = g.deadline ? Math.max(0, Math.ceil((new Date(g.deadline).getTime() - Date.now()) / 86400000)) : null;
            return (
              <div key={g.id} className="card group" style={{ borderColor: `${g.color}30` }}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ backgroundColor: `${g.color}20` }}>
                      {g.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-white">{g.name}</h3>
                      {daysLeft !== null && (
                        <p className="text-xs text-[var(--color-text-muted)]">
                          {daysLeft > 0 ? `⏱️ ${daysLeft} dias restantes` : '⏰ Prazo encerrado'}
                        </p>
                      )}
                    </div>
                  </div>
                  <button onClick={() => remove(g.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-[rgba(239,68,68,0.15)] text-[var(--color-text-muted)] hover:text-[var(--color-danger)] transition-all">🗑️</button>
                </div>

                <div className="flex justify-between text-sm mb-2">
                  <span className="text-[var(--color-text-muted)]">{store.formatCurrency(g.currentAmount)}</span>
                  <span className="font-bold" style={{ color: g.color }}>{pct.toFixed(1)}%</span>
                  <span className="text-[var(--color-text-muted)]">{store.formatCurrency(g.targetAmount)}</span>
                </div>
                <div className="w-full h-3 bg-[var(--color-surface)] rounded-full overflow-hidden mb-3">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: g.color, boxShadow: `0 0 10px ${g.color}60` }} />
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-xs text-[var(--color-text-muted)]">Faltam {store.formatCurrency(Math.max(0, remaining))}</p>
                  <button onClick={() => addDeposit(g.id)} className="btn-secondary !py-1.5 !px-3 !text-xs" style={{ borderColor: `${g.color}50`, color: g.color }}>
                    💰 Depositar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowModal(false)}>
          <div className="card w-full max-w-lg !bg-[var(--color-surface-2)] fade-in" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white mb-6">🎯 Nova Meta Financeira</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Nome da Meta</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input" placeholder="Ex: Viagem para Europa" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Valor Alvo (R$)</label>
                  <input type="number" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} className="input" placeholder="10000" />
                </div>
                <div>
                  <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Já poupado (R$)</label>
                  <input type="number" value={form.currentAmount} onChange={e => setForm({ ...form, currentAmount: e.target.value })} className="input" placeholder="0" />
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Prazo (opcional)</label>
                <input type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} className="input" />
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-muted)] mb-2 block">Ícone</label>
                <div className="flex flex-wrap gap-2">
                  {icons.map(ic => (
                    <button key={ic} onClick={() => setForm({ ...form, icon: ic })}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg transition-all ${form.icon === ic ? 'bg-[var(--color-primary)] scale-110' : 'bg-[var(--color-surface)] hover:bg-[var(--color-surface-3)]'}`}>
                      {ic}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-muted)] mb-2 block">Cor</label>
                <div className="flex gap-2">
                  {colors.map(c => (
                    <button key={c} onClick={() => setForm({ ...form, color: c })}
                      className={`w-8 h-8 rounded-full transition-all ${form.color === c ? 'ring-2 ring-white scale-110' : ''}`} style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={save} className="btn-primary flex-1">💾 Criar Meta</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
