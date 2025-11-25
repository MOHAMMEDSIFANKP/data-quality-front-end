import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ table: string }> }
) {
  try {
    const { table } = await params;
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10000';
    const export_html = searchParams.get('export_html') || 'false';

    const response = await fetch(
      `${BACKEND_URL}/api/profiling/${table}?limit=${limit}&export_html=${export_html}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', response.status, errorText);
      throw new Error(`Backend API error: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error('Profiling API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch profiling data',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

// Proxy anomalies export
export async function POST(
  request: Request,
  { params }: { params: Promise<{ table: string }> }
) {
  try {
    const { table } = await params;
    const body = await request.json();
    const focus = body?.focus || 'nulls';
    const limit = body?.limit || 500;
    const res = await fetch(`${BACKEND_URL}/api/anomalies/${table}?focus=${focus}&limit=${limit}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      const tx = await res.text();
      throw new Error(tx || 'Backend anomalies error');
    }
    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error('Anomalies API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch anomalies', message: error.message },
      { status: 500 }
    );
  }
}
