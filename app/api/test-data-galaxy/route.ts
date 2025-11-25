import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Token requis' },
        { status: 400 }
      );
    }

    const response = await fetch(`${BACKEND_URL}/api/test-data-galaxy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.ok ? 200 : 500 });
  } catch (error: any) {
    console.error('Test Data Galaxy API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to test Data Galaxy connection',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

