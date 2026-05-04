'use client';
import { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import * as store from '@/lib/store';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Analytics() {
  const [month, setMonth] = useState(store.getCurrentMonth());
  const [expenseCats, setExpenseCats] = useState<any[]>([]);
  const [incomeCats, setIncomeCats] = useState<any[]>([]);
  const [trend, setTrend] = useState<any[]>([]);
  const [summary, setSummary] = useState({ income: 0, expenses: 0, balance: 0, savingsRate: 0, count: 0 });

  useEffect(() => {
    setExpenseCats(store.getCategoryBreakdown(month, 'expense'));
    setIncomeCats(store.getCategoryBreakdown(month, 'income'));
    setTrend(store.getLast6MonthsTrend());
    setSummary(store.getMonthSummary(month));
  }, [month]);

  const barData = {
    labels: trend.map(t => { const m = parseInt(t.month.split('-')[1]); const n = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']; return n[m-1]; }),
    datasets: [
      { label: 'Receitas', data: trend.map(t => t.income), backgroundColor: 'rgba(16,185,129,0.7)', borderRadius: 6 },
      { label: 'Despesas', data: trend.map(t => t.expenses), backgroundColor: 'rgba(239,68,68,0.7)', borderRadius: 6 },
    ],
  };

  const expDoughnut = {
    labels: expenseCats.map(c => c.category),
    datasets: [{ data: expenseCats.map(c => c.amount), backgroundColor: expenseCats.map(c => c.color), borderWidth: 0 }],
  };

  const incDoughnut = {
    labels: incomeCats.map(c => c.category),
    datasets: [{ data: incomeCats.map(c => c.amount), backgroundColor: incomeCats.map(c => c.color), borderWidth: 0 }],
  };

  const chartOpts: any = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a1d2e', borderColor: '#2e3150', borderWidth: 1, callbacks: { label: (ctx: any) => ` ${store.formatCurrency(ctx.raw)}` } } },
    scales: { x: { grid: { color: 'rgba(46,49,80,0.5)' }, ticks: { color: '#94a3b8' } }, y: { grid: { color: 'rgba(46,49,80,0.5)' }, ticks: { color: '#94a3b8' } } },
  };

  const doughOpts: any = {
    responsive: true, maintainAspectRatio: false, cutout: '60%',
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a1d2e', callbacks: { label: (ctx: any) => ` ${ctx.label}: ${store.formatCurrency(ctx.raw)}` } } },
  };

  const dailyAvg = summary.count > 0 ? summary.expenses / new Date(parseInt(month.split('-')[0]), parseInt(month.split('-')[1]), 0).getDate() : 0;

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">📈 Análises</h2>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">{store.getMonthLabel(month)} — Insights das suas finanças</p>
        </div>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="input w-auto" />
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Receita Mensal', value: store.formatCurrency(summary.income), icon: '💰', color: '#10b981' },
          { label: 'Despesa Mensal', value: store.formatCurrency(summary.expenses), icon: '💸', color: '#ef4444' },
          { label: 'Média Diária', value: store.formatCurrency(dailyAvg), icon: '📅', color: '#f59e0b' },
          { label: 'Taxa Poupança', value: `${summary.savingsRate.toFixed(1)}%`, icon: '🏦', color: '#6366f1' },
        ].map((m, i) => (
          <div key={i} className="card !p-4">
            <div className="flex items-center gap-2 mb-2">
              <span>{m.icon}</span>
              <span className="text-xs text-[var(--color-text-muted)]">{m.label}</span>
            </div>
            <p className="text-lg font-bold" style={{ color: m.color }}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Comparative Bar Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">📊 Comparativo Mensal (6 meses)</h3>
        <div className="h-72">
          <Bar data={barData} options={chartOpts} />
        </div>
        <div className="flex justify-center gap-6 mt-4">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-[rgba(16,185,129,0.7)]" /><span className="text-sm text-[var(--color-text-muted)]">Receitas</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-[rgba(239,68,68,0.7)]" /><span className="text-sm text-[var(--color-text-muted)]">Despesas</span></div>
        </div>
      </div>

      {/* Category Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expenses */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">📉 Despesas por Categoria</h3>
          <div className="h-48 mb-4"><Doughnut data={expDoughnut} options={doughOpts} /></div>
          <div className="space-y-2">
            {expenseCats.map((c, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-[var(--color-text-muted)]">{c.icon} {c.category}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-white font-medium">{store.formatCurrency(c.amount)}</span>
                  <span className="text-xs text-[var(--color-text-muted)]">{c.percentage.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Income */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">📈 Receitas por Categoria</h3>
          <div className="h-48 mb-4"><Doughnut data={incDoughnut} options={doughOpts} /></div>
          <div className="space-y-2">
            {incomeCats.map((c, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-[var(--color-text-muted)]">{c.icon} {c.category}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-white font-medium">{store.formatCurrency(c.amount)}</span>
                  <span className="text-xs text-[var(--color-text-muted)]">{c.percentage.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
