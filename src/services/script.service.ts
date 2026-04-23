import { CreatorDNA, Script } from '../lib/intelligence-store';

export class ScriptService {
  private static GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

  /**
   * Generates a personalized script based on user idea and Creator DNA.
   */
  static async generateScript(idea: string, tone: string, dna: CreatorDNA | null): Promise<Script> {
    if (!this.GOOGLE_API_KEY) throw new Error("API Key missing");

    const systemPrompt = `
      You are the SIDAZ Script Co-Pilot. You generate high-conversion video scripts for Reels/TikTok.
      
      ${dna ? `
      USE THIS CREATOR DNA TO ADAPT THE SCRIPT:
      - Tone: ${dna.toneVoice}
      - Top Patterns: ${dna.topPerformingPatterns.join(', ')}
      - Content Pillars: ${dna.contentPillars.join(', ')}
      ` : ''}

      Script Structure:
      1. HOOK: Must be an 11/10 intensity "Pattern Interrupt".
      2. BUILD: Bridge the hook to the value.
      3. VALUE: 2-3 punchy delivery lines.
      4. CTA: Desire-driven action.

      Output JSON format:
      {
        "title": "Short catchy title",
        "segments": [
          { "type": "hook", "content": "dialogue here", "visuals": "visual direction", "timing": "0-3s", "energy": 10 },
          ...
        ],
        "nailMoments": ["the hook surprise", "the visual transition"]
      }
    `;

    const userPrompt = `
      IDEA: ${idea}
      SELECTED TONE: ${tone}
      
      Generate a script that feels human and follows the "Storm" industrial aesthetic. No fluff. No corporate speak.
    `;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.GOOGLE_API_KEY}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: `[SYSTEM]: ${systemPrompt}\n\n[USER]: ${userPrompt}` }] }
          ],
          generationConfig: {
            temperature: 0.8,
            responseMimeType: "application/json"
          }
        })
      });

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!text) throw new Error("Failed to generate script.");
      
      const parsed = JSON.parse(text);
      
      return {
        id: Math.random().toString(36).substring(7),
        ...parsed,
        idea,
        tone,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error("Script generation failed:", error);
      throw error;
    }
  }
}
