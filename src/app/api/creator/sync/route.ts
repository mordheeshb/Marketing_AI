import { NextRequest, NextResponse } from 'next/server';
import { IntelligenceService } from '@/services/intelligence.service';

export async function POST(req: NextRequest) {
  try {
    const { handle } = await req.json();
    
    if (!handle) {
      return NextResponse.json({ error: 'Instagram handle is required' }, { status: 400 });
    }

    console.log(`[SIDAZ] Syncing Creator DNA for: ${handle}`);
    const dna = await IntelligenceService.syncCreatorDNA(handle);
    
    return NextResponse.json(dna);
  } catch (error: any) {
    console.error('[SIDAZ] Sync error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
