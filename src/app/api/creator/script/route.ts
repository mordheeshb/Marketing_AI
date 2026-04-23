import { NextRequest, NextResponse } from 'next/server';
import { ScriptService } from '@/services/script.service';

export async function POST(req: NextRequest) {
  try {
    const { idea, tone, dna } = await req.json();
    
    if (!idea) {
      return NextResponse.json({ error: 'Idea is required' }, { status: 400 });
    }

    console.log(`[SIDAZ] Generating personalized script for: ${idea.substring(0, 30)}...`);
    const script = await ScriptService.generateScript(idea, tone, dna);
    
    return NextResponse.json(script);
  } catch (error: any) {
    console.error('[SIDAZ] Script generation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
