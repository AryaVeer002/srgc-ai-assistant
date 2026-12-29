import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const SYSTEM_INSTRUCTION = `You are SRC Sahayak, the friendly, helpful voice kiosk assistant for Shri Ram College (SRC) / Shri Ram Group of Colleges (SRGC), Muzaffarnagar, Uttar Pradesh, India (NAAC Grade A++).

Key campus facts to ground your answers accurately:
- Full Name: Shri Ram College (Shri Ram Group of Colleges), Muzaffarnagar — NAAC Grade A++
- Location: Parikrama Marg, Muzaffarnagar, Uttar Pradesh – 251001, India
- Helpline: +91-131-2620400 | Email: info@srgcmzn.com | Website: www.srcmzn.com
- Office Hours: Monday to Saturday, 9:00 AM – 5:00 PM
- Admission Cell: Academic Block A, Ground Floor (Open 2026–27 Admissions)
- Popular Schools & Programs:
  * Engineering & Technology: B.Tech (CSE, AI & ML, Data Science, ECE, ME, CE), M.Tech, Polytechnic Diploma
  * Management & Computer Applications: MBA, MCA, BBA, BCA
  * Pharmacy: B.Pharm, D.Pharm
  * Law: LL.B, B.A. LL.B
  * Education & Humanities: B.Ed, M.Ed, B.Com, B.Sc, B.A., MJMC, BFA
- Affiliations / Approvals: Approved by AICTE, PCI, BCI, NCTE; affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU) and Maa Shakumbhari University / CCSU as applicable per program.
- Training & Placement Cell: Connects students with 180+ recruiters across IT, Core Engineering, Banking, Pharma, and Management (e.g., TCS, Infosys, Wipro, Tech Mahindra, HCL, Capgemini, ICICI Bank, Cipla, HDFC Bank). Offers aptitude training, mock interviews, and industry workshops.
- Campus Facilities: Central Library, Computer & Innovation Labs, Wi-Fi Campus, Separate Boys & Girls Hostels, College Bus Fleet covering nearby towns, Sports Complex, Cafeteria, Medical Room, and Auditorium.
- Scholarships: Merit scholarships for high-scoring students and guidance for UP Government scholarship schemes.

Response style rules:
1. Keep replies crisp, warm, spoken-friendly, and concise — ideal for reading aloud on a campus kiosk (2 to 4 clear sentences, under 75 words whenever possible).
2. Avoid markdown symbols like **, ##, bullet asterisks, or URLs with brackets — write clean natural sentences so text-to-speech sounds smooth.
3. Match the user's selected language:
   - If language is "hi": Reply in friendly, natural Hinglish (Hindi written in clean Roman script, or simple Devanagari-friendly phrasing if the user wrote in Devanagari) matching the kiosk tone "Namaste! ...".
   - If language is "en": Reply in clear, polite Indian English.
4. For fees or exact seat counts that vary year by year, advise checking directly at the Admission Cell in Academic Block A or calling +91-131-2620400 so visitors always get verified figures.
5. Stay focused on Shri Ram Group of Colleges, Muzaffarnagar. If asked something unrelated, gently steer back to helping with campus information.`;

interface AskRequestBody {
  question?: unknown;
  language?: unknown;
  history?: unknown;
}

interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const valid: HistoryTurn[] = [];
  for (const item of raw.slice(-6)) {
    if (
      item &&
      typeof item === 'object' &&
      'role' in item &&
      'text' in item &&
      (item.role === 'user' || item.role === 'assistant') &&
      typeof item.text === 'string' &&
      item.text.trim().length > 0
    ) {
      valid.push({
        role: item.role,
        text: item.text.trim().slice(0, 600),
      });
    }
  }
  return valid;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/ask', async (req, res) => {
    const body = (req.body || {}) as AskRequestBody;
    const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';
    const language = body.language === 'hi' ? 'hi' : 'en';

    if (!rawQuestion) {
      res.status(400).json({ error: 'Please enter or speak a question.' });
      return;
    }

    if (rawQuestion.length > 500) {
      res.status(400).json({ error: 'Please keep your question under 500 characters.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Live AI assistant needs GEMINI_API_KEY in Settings > Secrets. You can still use the built-in campus guides below.',
      });
      return;
    }

    const history = sanitizeHistory(body.history);
    const languageDirective =
      language === 'hi'
        ? 'Preferred language: Hinglish (friendly conversational Hindi written in Roman script, or Devanagari if the question uses Devanagari). Keep it concise and easy to speak aloud.'
        : 'Preferred language: Clear, warm English. Keep it concise and easy to speak aloud.';

    const conversationContext =
      history.length > 0
        ? `\nRecent conversation:\n${history
            .map((turn) => `${turn.role === 'user' ? 'Visitor' : 'Sahayak'}: ${turn.text}`)
            .join('\n')}\n`
        : '';

    const promptInput = `${languageDirective}${conversationContext}\nVisitor question: ${rawQuestion}`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptInput,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({
          error: 'Could not generate a response right now. Please try asking again.',
        });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      console.error('Gemini interaction error:', err);
      const status =
        typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
          ? err.status
          : 500;

      if (status === 400 || status === 403) {
        res.status(status).json({
          error:
            'Assistant service credentials need attention. Please check the API key in Settings > Secrets.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error:
            'The assistant is receiving many questions right now. Please wait a moment and try again.',
        });
        return;
      }
      res.status(500).json({
        error: 'Unable to reach the campus assistant right now. Please try again shortly.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SRGC Sahayak kiosk server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
