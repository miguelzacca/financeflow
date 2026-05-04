'use client';
import { useEffect, useState, useRef } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import * as store from '@/lib/store';
import { Transaction } from '@/lib/types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function Dashboard() {
  const [month] = useState(store.getCurrentMonth());
  const [summary, setSummary] = useState({ income: 0, expenses: 0, balance: 0, savingsRate: 0, count: 0 });
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [trend, setTrend] = useState<{ month: string; income: number; expenses: number }[]>([]);
  const [catBreakdown, setCatBreakdown] = useState<{ category: string; icon: string; color: string; amount: number; percentage: number }[]>([]);

  useEffect(() => {
    store.seedDemoData();
    setSummary(store.getMonthSummary(month));
    setRecent(store.getMonthTransactions(month).slice(0, 8));
    setTrend(store.getLast6MonthsTrend());
    setCatBreakdown(store.getCategoryBreakdown(month, 'expense'));
  }, [month]);

  const cards = [
    { label: 'Saldo do Mês', value: summary.balance, icon: '💰', color: summary.balance >= 0 ? '#10b981' : '#ef4444', gradient: 'from-[rgba(16,185,129,0.15)] to-[rgba(16,185,129,0.02)]' },
    { label: 'Receitas', value: summary.income, icon: '📈', color: '#10b981', gradient: 'from-[rgba(16,185,129,0.15)] to-[rgba(16,185,129,0.02)]' },
    { label: 'Despesas', value: summary.expenses, icon: '📉', color: '#ef4444', gradient: 'from-[rgba(239,68,68,0.15)] to-[rgba(239,68,68,0.02)]' },
    { label: 'Taxa de Poupança', value: summary.savingsRate, icon: '🏦', color: '#6366f1', gradient: 'from-[rgba(99,102,241,0.15)] to-[rgba(99,102,241,0.02)]', isPercent: true },
  ];

  const trendData = {
    labels: trend.map(t => { const [, m] = t.month.split('-'); const names = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']; return names[parseInt(m)-1]; }),
    datasets: [
      {
        label: 'Receitas',
        data: trend.map(t => t.income),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#10b981',
      },
      {
        label: 'Despesas',
        data: trend.map(t => t.expenses),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239,68,68,0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#ef4444',
      },
    ],
  };

  const doughnutData = {
    labels: catBreakdown.map(c => c.category),
    datasets: [{
      data: catBreakdown.map(c => c.amount),
      backgroundColor: catBreakdown.map(c => c.color),
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1d2e',
        borderColor: '#2e3150',
        borderWidth: 1,
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx: any) => ` ${store.formatCurrency(ctx.raw)}`,
        },
      },
    },
    scales: {
      x: { grid: { color: 'rgba(46,49,80,0.5)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(46,49,80,0.5)' }, ticks: { color: '#94a3b8', callback: (v: any) => store.formatCurrency(v) } },
    },
  };

  const categories = store.getCategories();

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Dashboard</h2>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">
            {store.getMonthLabel(month)} — Visão geral das suas finanças
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <div key={i} className={`card bg-gradient-to-br ${card.gradient} group`} style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
              <span className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">{card.label}</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: card.color }}>
              {card.isPercent ? `${card.value.toFixed(1)}%` : store.formatCurrency(card.value)}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <div className="card lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-4">📊 Evolução (6 meses)</h3>
          <div className="h-72">
            <Line data={trendData} options={chartOptions as any} />
          </div>
        </div>

        {/* Category Doughnut */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">🍩 Despesas por Categoria</h3>
          <div className="h-52 flex items-center justify-center">
            <Doughnut
              data={doughnutData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: '#1a1d2e',
                    borderColor: '#2e3150',
                    borderWidth: 1,
                    callbacks: { label: (ctx: any) => ` ${ctx.label}: ${store.formatCurrency(ctx.raw)}` },
                  },
                },
              }}
            />
          </div>
          <div className="mt-4 space-y-2 max-h-32 overflow-y-auto">
            {catBreakdown.slice(0, 5).map((c, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-[var(--color-text-muted)]">{c.icon} {c.category}</span>
                </div>
                <span className="font-medium text-white">{c.percentage.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">🕐 Transações Recentes</h3>
        {recent.length === 0 ? (
          <p className="text-center text-[var(--color-text-muted)] py-8">Nenhuma transação ainda.</p>
        ) : (
          <div className="space-y-2">
            {recent.map((t, i) => {
              const cat = categories.find(c => c.id === t.category || c.name === t.category);
              return (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-surface)] hover:bg-[var(--color-surface-3)] transition-all duration-200 group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ backgroundColor: `${cat?.color || '#6366f1'}20` }}>
                      {cat?.icon || '📦'}
                    </div>
                    <div>
                      <p className="font-medium text-white text-sm">{t.description}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">{cat?.name || t.category} • {store.formatDate(t.date)}</p>
                    </div>
                  </div>
                  <span className={`font-bold text-sm ${t.type === 'income' ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
                    {t.type === 'income' ? '+' : '-'}{store.formatCurrency(t.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
