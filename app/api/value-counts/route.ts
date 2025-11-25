import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const table = searchParams.get('table');
    const column = searchParams.get('column');
    const top = searchParams.get('top') || '50';

    if (!table || !column) {
      return NextResponse.json(
        { success: false, error: 'Paramètres requis: table, column' },
        { status: 400 }
      );
    }

    const url = `${BACKEND_URL}/api/value-counts?table=${encodeURIComponent(table)}&column=${encodeURIComponent(column)}&top=${encodeURIComponent(top)}`;
    const resp = await fetch(url, { method: 'GET' });
    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json({ success: false, error: text }, { status: resp.status });
    }
    const data = await resp.json();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch value counts', message: error.message },
      { status: 500 }
    );
  }
}


