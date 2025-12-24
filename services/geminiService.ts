
import { GoogleGenAI } from "@google/genai";

export const geminiService = {
  // Helper to create a fresh AI instance as recommended for models that may require user-selected keys
  getAi() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  },

  // Polish post content for better engagement
  async polishPost(content: string) {
    if (!content) return "Please provide content to polish.";
    try {
      const ai = this.getAi();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Act as a social media strategist for Facebook. Rewrite the following post content to be more engaging and concise. Use a few relevant emojis. Content: "${content}"`,
      });
      return response.text || content;
    } catch (error) {
      console.error("Gemini Error:", error);
      return content;
    }
  },

  // Fix: Added missing suggestBio method for ProfilePage bio brainstorming
  async suggestBio(currentBio: string): Promise<string> {
    try {
      const ai = this.getAi();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Act as a personal branding expert. Write a compelling and short social media bio (under 150 characters) based on this: "${currentBio}". Include relevant emojis.`,
      });
      return response.text || currentBio;
    } catch (error) {
      console.error("Bio Suggestion Error:", error);
      return currentBio;
    }
  },

  // Generate an image based on text prompt
  async generateImage(prompt: string): Promise<string | null> {
    try {
      const ai = this.getAi();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `High quality cinematic social media photo: ${prompt}` }]
        },
        config: {
          imageConfig: { aspectRatio: "1:1" }
        }
      });
      // Iterate parts to find the image part as per guidelines
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
      console.error("Image Gen Error:", error);
      return null;
    }
  },

  // Generate a short video clip using Veo
  async generateVideo(prompt: string): Promise<string | null> {
    try {
      // Mandatory API key selection check for Veo models
      if (typeof window !== 'undefined' && window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await window.aistudio.openSelectKey();
          // Assume success after triggering the dialog to avoid race conditions
        }
      }

      const ai = this.getAi();
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `Cinematic 4k social media clip: ${prompt}`,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });
      
      // Polling for video completion with 10s interval as recommended
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }
      
      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) return null;
      
      // Append API key to download link for authorized access
      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    } catch (error: any) {
      console.error("Video Gen Error:", error);
      // Reset key selection state if the request fails due to missing configuration
      if (error?.message?.includes("Requested entity was not found.") && typeof window !== 'undefined' && window.aistudio) {
        await window.aistudio.openSelectKey();
      }
      return null;
    }
  },

  // Fetch real-time trending topics using search grounding
  async getRealTimeTrends(): Promise<{ tag: string; context: string }[]> {
    try {
      const ai = this.getAi();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "List 5 current trending topics in technology, science, and world culture right now. Provide them as a JSON array of objects with 'tag' (hashtag) and 'context' (short description).",
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        },
      });
      // Extract text output using property access as per guidelines
      const data = JSON.parse(response.text || "[]");
      return data;
    } catch (error) {
      console.error("Trends Error:", error);
      return [
        { tag: "#FacebookAI", context: "The future of social media is here." },
        { tag: "#GenerativeWeb", context: "AI is reshaping how we build apps." }
      ];
    }
  },

  // Basic chat interaction for the assistant feature
  async chatWithNexus(message: string): Promise<string> {
    try {
      const ai = this.getAi();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are Facebook AI, the friendly and futuristic companion for the Facebook platform. Keep your response brief, cool, and helpful. User says: "${message}"`,
      });
      return response.text || "I'm processing that signal... try again shortly!";
    } catch (error) {
      return "Facebook systems are slightly overloaded. Check back soon!";
    }
  }
};
