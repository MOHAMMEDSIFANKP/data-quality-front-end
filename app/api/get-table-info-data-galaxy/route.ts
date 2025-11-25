import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, table_id } = body;

    if (!token || !table_id) {
      return NextResponse.json(
        { success: false, error: 'Token et table_id requis' },
        { status: 400 }
      );
    }

    const response = await fetch(`${BACKEND_URL}/api/get-table-info-data-galaxy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, table_id }),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.ok ? 200 : 500 });
  } catch (error: any) {
    console.error('Get Table Info Data Galaxy API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to get table info from Data Galaxy',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

