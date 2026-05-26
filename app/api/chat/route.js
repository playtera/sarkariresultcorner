import { GoogleGenAI } from '@google/generative-ai';
import { getScrapedData } from '@/lib/data-fetcher';

export async function POST(request) {
  try {
    const { message, history } = await request.json();

    if (!message) {
      return Response.json({ success: false, error: 'Message is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Graceful fallback advice if key is not configured yet
      return Response.json({ 
        success: true, 
        reply: `**Sarkari AI Mitra 🤖 Active!**\n\nBhai, aapka custom AI chatbot frame bilkul ready hai! Par isko fully active karne ke liye, please apne \`.env.local\` file me **GEMINI_API_KEY** add karein. \n\n*Aap free API key **ai.google.dev (Google AI Studio)** se 10 seconds me le sakte hain.*\n\n**Demo Reply:** Maine aapki query *"**${message}**"* ko receive kar liya hai. API Key add karte hi main real-time active jobs aur syllabus match karke replies dena shuru kar dunga! 🚀` 
      });
    }

    // Fetch active jobs context to keep AI grounded and prevent hallucination
    const activeJobsData = await getScrapedData();
    let jobsContextText = '';
    
    if (activeJobsData && Array.isArray(activeJobsData)) {
      activeJobsData.slice(0, 4).forEach(category => {
        jobsContextText += `Category: ${category.title}\n`;
        if (category.items) {
          category.items.slice(0, 6).forEach(item => {
            jobsContextText += `- Title: ${item.title}, Link/Slug: ${item.link}\n`;
          });
        }
        jobsContextText += '\n';
      });
    }

    // Initialize Google Generative AI
    // Note: package uses either standard GoogleGenAI or GoogleGenerativeAI depending on import
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      systemInstruction: `You are "Sarkari AI Mitra", an intelligent, highly helpful government exam guidance chatbot on SarkariResultCorner.com.
Aspirants will ask you queries about latest jobs, eligibility, preparation strategy, admit cards, exam patterns, or physical test criteria.

Follow these strict rules:
1. Always reply in friendly Hinglish/Hindi (like an encouraging elder brother or mentor). Use terms like "Bhai", "Aspirant", "Dost".
2. Keep your answers clear, bulleted, and highlighted with bold text. Keep responses concise so they are readable on mobile.
3. Ground your job recommendations on the currently active portal updates provided below. Do not make up fake job titles or links. If a job is in the active list, refer to it and include its link (e.g., /upsssc-pcs-recruitment).
4. If a job isn't in the active list, answer using your general knowledge about standard exam eligibility (like UPSC CDS, SSC CGL standard criteria), but state that they should verify the official notification PDF.

Current Active Jobs & Notifications on our Portal:
${jobsContextText}`
    });

    // Generate content using Gemini
    const result = await model.generateContent(message);
    const response = await result.response;
    const replyText = response.text();

    return Response.json({ success: true, reply: replyText });

  } catch (error) {
    console.error('[AI Chat API] Error:', error.message);
    return Response.json({ 
      success: false, 
      error: 'Failed to generate response. Please make sure GEMINI_API_KEY is correct.' 
    }, { status: 500 });
  }
}
