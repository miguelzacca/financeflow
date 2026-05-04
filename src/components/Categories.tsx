'use client';
import { useEffect, useState } from 'react';
import * as store from '@/lib/store';
import { Category, TransactionType } from '@/lib/types';

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', icon: '📦', color: '#6366f1', type: 'expense' as TransactionType, budget: '' });

  const load = () => setCategories(store.getCategories());
  useEffect(load, []);

  const icons = ['📦', '🍔', '🚗', '🏠', '🏥', '📚', '🎬', '🛍️', '📄', '📺', '💰', '💻', '📈', '📥', '📤', '🎸', '✈️', '🏋️', '💊', '🐕', '👶', '🎁', '🔧', '📱'];
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316', '#64748b', '#a78bfa', '#22d3ee', '#fbbf24'];

  const save = () => {
    if (!form.name) return;
    store.addCategory({ name: form.name, icon: form.icon, color: form.color, type: form.type, budget: form.budget ? parseFloat(form.budget) : undefined });
    setShowModal(false);
    setForm({ name: '', icon: '📦', color: '#6366f1', type: 'expense', budget: '' });
    load();
  };

  const remove = (id: string) => {
    if (confirm('Excluir esta categoria?')) { store.deleteCategory(id); load(); }
  };

  const expenseCats = categories.filter(c => c.type === 'expense');
  const incomeCats = categories.filter(c => c.type === 'income');

  const renderGroup = (title: string, icon: string, cats: Category[]) => (
    <div className="card">
      <h3 className="text-lg font-semibold text-white mb-4">{icon} {title}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {cats.map(c => (
          <div key={c.id} className="p-4 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-all group relative">
            <button onClick={() => remove(c.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-xs p-1 rounded hover:bg-[rgba(239,68,68,0.15)] text-[var(--color-text-muted)] hover:text-[var(--color-danger)] transition-all">✕</button>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-2" style={{ backgroundColor: `${c.color}20` }}>
              {c.icon}
            </div>
            <p className="font-medium text-white text-sm">{c.name}</p>
            <div className="w-full h-1 rounded mt-2" style={{ backgroundColor: c.color }} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">🏷️ Categorias</h2>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">Organize suas transações por categorias</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">＋ Nova Categoria</button>
      </div>

      {renderGroup('Despesas', '📉', expenseCats)}
      {renderGroup('Receitas', '📈', incomeCats)}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowModal(false)}>
          <div className="card w-full max-w-lg !bg-[var(--color-surface-2)] fade-in" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white mb-6">🏷️ Nova Categoria</h3>
            <div className="space-y-4">
              <div className="flex gap-2 p-1 bg-[var(--color-surface)] rounded-xl">
                {(['expense', 'income'] as const).map(t => (
                  <button key={t} onClick={() => setForm({ ...form, type: t })}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${form.type === t ? (t === 'income' ? 'bg-[var(--color-success)] text-white' : 'bg-[var(--color-danger)] text-white') : 'text-[var(--color-text-muted)]'}`}>
                    {t === 'income' ? '📈 Receita' : '📉 Despesa'}
                  </button>
                ))}
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-muted)] mb-1 block">Nome</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input" placeholder="Ex: Pets" />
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
                <div className="flex flex-wrap gap-2">
                  {colors.map(c => (
                    <button key={c} onClick={() => setForm({ ...form, color: c })}
                      className={`w-8 h-8 rounded-full transition-all ${form.color === c ? 'ring-2 ring-white scale-110' : ''}`} style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={save} className="btn-primary flex-1">💾 Criar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
