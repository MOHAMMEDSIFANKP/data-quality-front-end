import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, table_id } = body;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Token requis' },
        { status: 400 }
      );
    }

    const response = await fetch(`${BACKEND_URL}/api/explore-coalesce-schema`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, table_id: table_id || '' }),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.ok ? 200 : 500 });
  } catch (error: any) {
    console.error('Explore Coalesce Schema Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to explore Coalesce schema',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

