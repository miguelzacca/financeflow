import { NextRequest, NextResponse } from 'next/server';

// Serverless function: export data as JSON
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactions, categories, goals, budgets } = body;

    const exportData = {
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
      data: { transactions, categories, goals, budgets },
      stats: {
        totalTransactions: transactions?.length || 0,
        totalCategories: categories?.length || 0,
        totalGoals: goals?.length || 0,
        totalBudgets: budgets?.length || 0,
      },
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="finance-flow-export-${new Date().toISOString().split('T')[0]}.json"`,
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Export failed' }, { status: 500 });
  }
}
