import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, resource_id, table_id } = body;

    if (!token || !resource_id) {
      return NextResponse.json(
        { success: false, error: 'Token et resource_id requis' },
        { status: 400 }
      );
    }

    const response = await fetch(`${BACKEND_URL}/api/publish-to-coalesce-catalog`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, resource_id, table_id }),
    });

    if (!response.ok) {
      // Essayer de récupérer le JSON avec le détail de l'erreur
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        const errorText = await response.text();
        errorData = { detail: errorText };
      }
      
      console.error('Backend error:', response.status, errorData);
      
      // Retourner le message d'erreur du backend avec le bon code de statut
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to publish to Coalesce Catalog',
          message: errorData.detail || errorData.message || `Backend API error: ${response.status}`,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error('Coalesce Catalog API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to publish to Coalesce Catalog',
        message: error.message || 'Erreur inconnue',
      },
      { status: 500 }
    );
  }
}

