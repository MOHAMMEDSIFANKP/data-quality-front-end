import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, resource_id } = body;

    if (!token || !resource_id) {
      return NextResponse.json(
        { success: false, error: 'Token et resource_id requis' },
        { status: 400 }
      );
    }

    const response = await fetch(`${BACKEND_URL}/api/publish-to-data-galaxy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, resource_id }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', response.status, errorText);
      throw new Error(`Backend API error: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error('Data Galaxy API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to publish to Data Galaxy',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

