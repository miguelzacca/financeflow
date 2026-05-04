import { NextResponse } from 'next/server';

// Serverless function: returns current month summary
// In production, this would connect to a database
export async function GET() {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  return NextResponse.json({
    success: true,
    data: {
      currentMonth: month,
      serverTime: now.toISOString(),
      version: '1.0.0',
      features: [
        'transactions',
        'budgets',
        'goals',
        'analytics',
        'categories',
      ],
    },
  });
}
