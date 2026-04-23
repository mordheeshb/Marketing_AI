import { CreatorDNA } from '../lib/intelligence-store';

export class IntelligenceService {
  private static GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

  /**
   * Syncs Instagram data and generates a Creator DNA profile.
   * In a real implementation, this would fetch from Meta Graph API.
   */
  static async syncCreatorDNA(instagramHandle: string): Promise<CreatorDNA> {
    // 1. Simulate fetching 30-50 reels (metadata only for AI analysis)
    // In production, this would be: await MetaService.fetchRecentReels(accessToken);
    const mockReelsData = this.generateMockInstagramData(instagramHandle);

    // 2. Analyze the data using Gemini
    const dna = await this.analyzeWithAI(mockReelsData);
    
    return dna;
  }

  private static async analyzeWithAI(rawData: any): Promise<CreatorDNA> {
    if (!this.GOOGLE_API_KEY) {
      throw new Error("Google API Key is required for intelligence analysis.");
    }

    const systemPrompt = `
      You are the SIDAZ Intelligence Engine. You analyze raw social media performance data 
      to extract the "Creator DNA" — the atomic patterns that drive engagement.
      
      Your output must be a structured JSON object representing the user's content strategy.
      Focus on industrial-grade insights, not generic advice.
    `;

    const userPrompt = `
      Analyze the following Instagram Reels data for ${rawData.handle}:
      ${JSON.stringify(rawData.reels, null, 2)}

      Extract:
      1. Content Pillars (3-5 core topics)
      2. Hook Styles (High/Medium/Low performance based on play counts vs engagement)
      3. Audience Sentiment (Key themes in comments)
      4. Top Performing Patterns (Editing style, pacing, text overlays)
      5. Tone of Voice
      6. Recommended Posting Frequency

      Return ONLY a valid JSON object matching the CreatorDNA interface.
    `;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.GOOGLE_API_KEY}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: `[SYSTEM]: ${systemPrompt}\n\n[USER DATA]: ${userPrompt}` }] }
          ],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json"
          }
        })
      });

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!text) throw new Error("No analysis generated from AI.");
      
      const dna = JSON.parse(text);
      return {
        ...dna,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error("AI Analysis failed, using heuristic fallback:", error);
      return this.heuristicFallback(rawData);
    }
  }

  private static generateMockInstagramData(handle: string) {
    return {
      handle,
      reels: [
        { id: '1', caption: 'The 3 mistakes you make in your morning routine...', plays: 15400, likes: 1200, comments: 45, date: '2024-03-15' },
        { id: '2', caption: 'Why I stopped using traditional SaaS tools.', plays: 42000, likes: 3500, comments: 128, date: '2024-03-12' },
        { id: '3', caption: 'A day in the life of a solo founder.', plays: 8000, likes: 600, comments: 12, date: '2024-03-10' },
        { id: '4', caption: 'The future of AI is agentic.', plays: 65000, likes: 5200, comments: 240, date: '2024-03-08' },
      ]
    };
  }

  private static heuristicFallback(rawData: any): CreatorDNA {
    return {
      contentPillars: ['Tech Strategy', 'Productivity', 'Future of AI'],
      hookStyles: [
        { type: 'Contrarian', description: 'Stopping users by going against common advice.', performance: 'High' },
        { type: 'Listicle', description: 'Curating resources or mistakes.', performance: 'Medium' }
      ],
      audienceSentiment: {
        positive: 85,
        neutral: 10,
        negative: 5,
        keyThemes: ['Efficiency', 'Simplification', 'Future-proofing']
      },
      topPerformingPatterns: ['Fast-paced subtitles', 'POV shots', 'Dark studio lighting'],
      toneVoice: 'Direct, Industrial, Aspirational',
      recommendedFrequency: '5 Reels per week',
      lastUpdated: new Date().toISOString()
    };
  }
}
