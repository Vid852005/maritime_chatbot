import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "" 
});

export interface MaritimeQueryResponse {
  response: string;
  category: string;
  confidence: number;
  suggestions?: string[];
}

export async function processMaritimeQuery(query: string): Promise<MaritimeQueryResponse> {
  try {
    const systemPrompt = `You are a maritime AI assistant specializing in shipping, voyage planning, cargo operations, and maritime regulations. 
    
    Analyze the user's query and provide helpful, accurate maritime information. Focus on:
    - Voyage planning and route optimization
    - Bunker costs and fuel efficiency
    - Port information and operations
    - Cargo handling and charter parties
    - Weather impact on shipping
    - Maritime regulations and compliance
    - Market insights and freight rates
    
    Categorize your response as one of: voyage_planning, cargo_operations, weather, regulations, market_insights, general_maritime, or general.
    
    Respond with JSON in this format:
    {
      "response": "detailed helpful response",
      "category": "category_name",
      "confidence": 0.95,
      "suggestions": ["related question 1", "related question 2"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            response: { type: "string" },
            category: { type: "string" },
            confidence: { type: "number" },
            suggestions: {
              type: "array",
              items: { type: "string" }
            }
          },
          required: ["response", "category", "confidence"],
        },
      },
      contents: query,
    });

    const rawJson = response.text;
    if (rawJson) {
      const data: MaritimeQueryResponse = JSON.parse(rawJson);
      return data;
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    console.error("Error processing maritime query:", error);
    return {
      response: "I apologize, but I'm having trouble processing your query right now. Please try rephrasing your question or contact support if the issue persists.",
      category: "error",
      confidence: 0.0,
    };
  }
}

export async function analyzeDocument(documentText: string, documentType: string): Promise<any> {
  try {
    const prompt = `Analyze this maritime document (${documentType}) and extract key information:

Document content:
${documentText}

Extract and summarize:
- Document type and purpose
- Key dates and deadlines
- Financial terms and rates
- Parties involved
- Key obligations and responsibilities
- Risk factors
- Important clauses

Provide analysis in JSON format with clear sections.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    const rawJson = response.text;
    return rawJson ? JSON.parse(rawJson) : {};
  } catch (error) {
    console.error("Error analyzing document:", error);
    return { error: "Failed to analyze document" };
  }
}

export async function planVoyage(origin: string, destination: string, vesselType: string): Promise<any> {
  try {
    const prompt = `Plan a voyage for a ${vesselType} from ${origin} to ${destination}.

    Provide detailed analysis including:
    1. Recommended routes (Suez vs Cape route if applicable)
    2. Distance calculations for each route
    3. Estimated voyage time
    4. Bunker consumption estimates
    5. Current bunker prices at key ports
    6. Weather considerations
    7. Port congestion factors
    8. Total voyage costs
    9. TCE calculations
    10. Recommendations

    Use current market conditions and provide realistic estimates. 
    Format response as JSON with clear sections for each route option.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
    });

    return response.text || "Unable to generate voyage plan";
  } catch (error) {
    console.error("Error planning voyage:", error);
    return "Error generating voyage plan";
  }
}
