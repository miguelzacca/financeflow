'use client';
import { useEffect, useState } from 'react';
import * as store from '@/lib/store';
import { Transaction, TransactionType } from '@/lib/types';

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<'all' | TransactionType>('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ description: '', amount: '', type: 'expense' as TransactionType, category: '', date: new Date().toISOString().split('T')[0], notes: '', recurring: false, recurringPeriod: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly' });
  const categories = store.getCategories();

  const load = () => {
    let txs = store.getTransactions();
    if (filter !== 'all') txs = txs.filter(t => t.type === filter);
    if (search) txs = txs.filter(t => t.description.toLowerCase().includes(search.toLowerCase()));
    setTransactions(txs);
  };

  useEffect(() => { load(); }, [filter, search]);

  const openNew = () => {
    setEditId(null);
    setForm({ description: '', amount: '', type: 'expense', category: categories.filter(c => c.type === 'expense')[0]?.id || '', date: new Date().toISOString().split('T')[0], notes: '', recurring: false, recurringPeriod: 'monthly' });
    setShowModal(true);
  };

  const openEdit = (t: Transaction) => {
    setEditId(t.id);
    setForm({ description: t.description, amount: String(t.amount), type: t.type, category: t.category, date: t.date, notes: t.notes || '', recurring: t.recurring || false, recurringPeriod: t.recurringPeriod || 'monthly' });
    setShowModal(true);
  };

  const save = () => {
    if (!form.description || !form.amount || !form.category) return;
    const data = { description: form.description, amount: parseFloat(form.amount), type: form.type, category: form.category, date: form.date, notes: form.notes, recurring: form.recurring, recurringPeriod: form.recurringPeriod as any };
    if (editId) { store.updateTransaction(editId, data); }
    else { store.addTransaction(data); }
    setShowModal(false);
    load();
  };

  const remove = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
      store.deleteTransaction(id);
      load();
    }
  };

  const filteredCats = categories.filter(c => c.type === form.type);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">💳 Transações</h2>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">Gerencie todas as suas receitas e despesas</p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <span>＋</span> Nova Transação
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card !p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[rgba(16,185,129,0.15)] flex items-center justify-center">📈</div>
          <div><p className="text-xs text-[var(--color-text-muted)]">Receitas</p><p className="font-bold text-[var(--color-success)]">{store.formatCurrency(totalIncome)}</p></div>
        </div>
        <div className="card !p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[rgba(239,68,68,0.15)] flex items-center justify-center">📉</div>
          <div><p className="text-xs text-[var(--color-text-muted)]">Despesas</p><p className="font-bold text-[var(--color-danger)]">{store.formatCurrency(totalExpense)}</p></div>
        </div>
        <div className="card !p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[rgba(99,102,241,0.15)] flex items-center justify-center">📊</div>
          <div><p className="text-xs text-[var(--color-text-muted)]">Total</p><p className="font-bold text-white">{transactions.length} transações</p></div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input type="text" placeholder="🔍 Buscar transação..." value={search} onChange={e => setSearch(e.target.value)} className="input flex-1" />
        <div className="flex gap-2">
          {(['all', 'income', 'expense'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-3)] text-[var(--color-text-muted)] hover:text-white'}`}>
              {f === 'all' ? 'Todos' : f === 'income' ? 'Receitas' : 'Despesas'}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-2">
        {transactions.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-[var(--color-text-muted)]">Nenhuma transação encontrada</p>
          </div>
        ) : transactions.map(t => {
          const cat = categories.find(c => c.id === t.category || c.name === t.category);
          return (
            <div key={t.id} className="card !p-4 flex items-center justify-between group hover:!border-[var(--color-primary)]">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl" style={{ backgroundColor: `${cat?.color || '#6366f1'}20` }}>
                  {cat?.icon || '📦'}
                </div>
                <div>
                  <p className="font-medium text-white flex items-center gap-2">
                    {t.description}
                    {t.recurring && <span className="text-xs bg-[rgba(99,102,241,0.2)] text-[var(--color-primary-light)] px-2 py-0.5 rounded-md">🔄 Recorrente</span>}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{cat?.name || t.category} • {store.formatDate(t.date)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`font-bold ${t.type === 'income' ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
                  {t.type === 'income' ? '+' : '-'}{store.formatCurrency(t.amount)}
                </span>
                <div className="hidden group-hover:flex gap-1">
                  <button onClick={() => openEdit(t)} className="p-2 rounded-lg hover:bg-[var(--color-surface-3)] text-[var(--color-text-muted)] hover:text-white transition-all" title="Editar">✏️</button>
                  <button onClick={() => remove(t.id)} className="p-2 rounded-lg hover:bg-[rgba(239,68,68,0.15)] text-[var(--color-text-muted)] hover:text-[var(--color-danger)] transition-all" title="Excluir">🗑️</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowModal(false)}>
          <div className="card w-full max-w-lg !bg-[var(--color-surface-2)] border border-[var(--color-border)] fade-in" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white mb-6">{editId ? '✏️ Editar Transação' : '＋ Nova Transação'}</h3>

            <div className="space-y-4">
              {/* Type toggle */}
              <div className="flex gap-2 p-1 bg-[var(--color-surface)] rounded-xl">
                {(['expense', 'income'] as const).map(t => (
                  <button key={t} onClick={() => setForm({ ...form, type: t, category: categories.filter(c => c.type === t)[0]?.id || '' })}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${form.type === t ? (t === 'income' ? 'bg-[var(--color-success)] text-white' : 'bg-[var(--color-danger)] text-white') : 'text-[var(--color-text-muted)]'}`}>
                    {t === 'income' ? '📈 Receita' : '📉 Despesa'}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Descrição</label>
                <input type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input" placeholder="Ex: Supermercado" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Valor (R$)</label>
                  <input type="number" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="input" placeholder="0,00" />
                </div>
                <div>
                  <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Data</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="input" />
                </div>
              </div>

              <div>
                <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Categoria</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input">
                  {filteredCats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Notas (opcional)</label>
                <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="input" rows={2} placeholder="Observações..." />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.recurring} onChange={e => setForm({ ...form, recurring: e.target.checked })} className="w-4 h-4 rounded accent-[var(--color-primary)]" />
                <span className="text-sm text-[var(--color-text-muted)]">🔄 Transação recorrente</span>
              </label>

              {form.recurring && (
                <select value={form.recurringPeriod} onChange={e => setForm({ ...form, recurringPeriod: e.target.value as any })} className="input">
                  <option value="daily">Diário</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensal</option>
                  <option value="yearly">Anual</option>
                </select>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={save} className="btn-primary flex-1">💾 {editId ? 'Salvar' : 'Adicionar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
